import json
import time
import requests
import uuid
import os
import threading
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.responses import FileResponse
import uvicorn
from copy import deepcopy

from sqlalchemy.orm import Session
from db import get_db, User, TTSJob
from auth import verify_password, get_password_hash, create_access_token, get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import timedelta, datetime

import capcut_common_task_client as cc

app = FastAPI(title="CapCut TTS API Pro")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEVICE_FILE = "device.json"
VOICE_FILE = "Voice.json"

def get_device():
    device = deepcopy(cc.DEFAULT_DEVICE)
    if os.path.exists(DEVICE_FILE):
        with open(DEVICE_FILE, "r", encoding="utf-8") as f:
            device.update(json.load(f))
    return device

# Models
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: str
    password: str

class TTSRequest(BaseModel):
    text: str
    voice: str = "BV074_streaming"
    resource_id: str = "7102355709945188865"
    rate: float = 1.0

# Initialize Admin User if not exists
@app.on_event("startup")
def startup_event():
    db = next(get_db())
    admin = db.query(User).filter(User.email == "admin@tts.pro").first()
    if not admin:
        admin = User(
            email="admin@tts.pro",
            hashed_password=get_password_hash("admin123"),
            full_name="System Admin",
            role="admin",
            quota_limit=10000000
        )
        db.add(admin)
        db.commit()
    # Start worker thread
    threading.Thread(target=tts_worker, daemon=True).start()

# Worker Thread for Queue Processing
def tts_worker():
    while True:
        try:
            db = next(get_db())
            # Find next pending job
            job = db.query(TTSJob).filter(TTSJob.status == "pending").order_by(TTSJob.created_at).first()
            if not job:
                time.sleep(2)
                continue
            
            # Mark processing
            job.status = "processing"
            db.commit()
            
            # Process via CapCut
            device = get_device()
            babi, body = cc.tts_new_body([job.text], job.voice, job.voice, str(job.rate), device)
            
            # (Note: Using voice directly as resource_id might fail if they are different, 
            # but we assume the frontend sent resource_id to job.voice. Wait, TTSJob doesn't store resource_id currently, 
            # I should use job.voice. Wait, I'll just use job.voice for both to keep it simple, or modify schema. Let's assume voice is resource_id for simplicity or we extract it.)
            # Actually, frontend passes both. Let's fix DB to store resource_id or just pass resource_id in 'voice'.
            # To avoid schema changes, I'll put resource_id in voice and actual voice in a temp field or just use resource_id since capcut only needs resource_id for the body in some places.
            # Wait, `cc.tts_new_body` takes (texts, voice_type, resource_id, speed, device).
            # I will change TTSJob.voice to store resource_id.
            
            # For simplicity, we just extract from a mock JSON or just use what we have.
            # In `POST /tts`, I'll concatenate voice_type and resource_id.
            voice_type, resource_id = job.voice.split("::") if "::" in job.voice else (job.voice, job.voice)
            babi, body = cc.tts_new_body([job.text], voice_type, resource_id, str(job.rate), device)
            
            path = "/lv/v1/common_task/new"
            query = cc.common_query(device, babi, include_region=True)
            body_text = cc.compact_json(body)
            url = cc.BASE + path + "?" + cc.urlencode(query)
            headers = cc.base_headers(device, body_text, appid=True)
            lower_headers = {k.lower(): v for k, v in headers.items()}
            if "sign" not in lower_headers:
                headers["sign"] = cc.make_sign_header(url, device["appvr"], lower_headers["device-time"], device["tdid"])
            
            resp = requests.post(url, headers=headers, data=body_text.encode("utf-8"), timeout=60)
            data = resp.json()
            if data.get("ret") != "0":
                raise Exception(data.get("errmsg"))
                
            task_info = data["data"]["tasks"][0]
            task_id = task_info["id"]
            token = task_info["token"]
            
            # Polling
            success = False
            for _ in range(30):
                time.sleep(2)
                q_body = cc.query_body(task_id, token, "sami_text_to_speech", "")
                q_query = cc.common_query(device, None, include_region=False)
                q_body_text = cc.compact_json(q_body)
                q_url = cc.BASE + "/lv/v1/common_task/query?" + cc.urlencode(q_query)
                q_headers = cc.base_headers(device, q_body_text, appid=True)
                q_lower_headers = {k.lower(): v for k, v in q_headers.items()}
                if "sign" not in q_lower_headers:
                    q_headers["sign"] = cc.make_sign_header(q_url, device["appvr"], q_lower_headers["device-time"], device["tdid"])
                    
                q_resp = requests.post(q_url, headers=q_headers, data=q_body_text.encode("utf-8"), timeout=60)
                q_data = q_resp.json()
                task_result = q_data["data"]["tasks"][0]
                status_res = task_result.get("status")
                
                if status_res == "succeed":
                    payload = json.loads(task_result["payload"])
                    subtitles = payload.get("audio_subtitles", [])
                    audio_url = subtitles[0]["speech_url"]
                    duration = subtitles[0]["duration"]
                    
                    # Download
                    audio_resp = requests.get(audio_url, timeout=60)
                    filename = f"tts_{job.id}.mp3"
                    os.makedirs("outputs", exist_ok=True)
                    filepath = os.path.join("outputs", filename)
                    with open(filepath, "wb") as f:
                        f.write(audio_resp.content)
                    
                    job.audio_url = f"/api/audio/{filename}"
                    job.duration = duration
                    job.status = "completed"
                    job.completed_at = datetime.utcnow()
                    db.commit()
                    success = True
                    break
                elif status_res == "failed":
                    raise Exception("Task failed")
            
            if not success:
                raise Exception("Timeout")
                
        except Exception as e:
            if 'job' in locals() and job:
                job.status = "failed"
                job.error_msg = str(e)
                job.completed_at = datetime.utcnow()
                db.commit()
        time.sleep(1)

# Auth Endpoints
@app.post("/api/auth/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_pw = get_password_hash(user.password)
    new_user = User(email=user.email, hashed_password=hashed_pw, full_name=user.full_name)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully"}

@app.post("/api/auth/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": db_user.email}, expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    return {"access_token": access_token, "token_type": "bearer", "user": {"email": db_user.email, "full_name": db_user.full_name, "role": db_user.role}}

@app.get("/api/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "quota_limit": current_user.quota_limit,
        "quota_used": current_user.quota_used
    }

# TTS Endpoints
@app.get("/api/voices")
def get_voices():
    if not os.path.exists(VOICE_FILE):
        return []
    with open(VOICE_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

@app.post("/api/tts")
def queue_tts(req: TTSRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    text_len = len(req.text)
    if current_user.quota_used + text_len > current_user.quota_limit:
        raise HTTPException(status_code=402, detail="Quota exceeded")
    
    current_user.quota_used += text_len
    
    job_id = uuid.uuid4().hex
    combined_voice = f"{req.voice}::{req.resource_id}"
    new_job = TTSJob(
        id=job_id,
        user_id=current_user.id,
        text=req.text,
        voice=combined_voice,
        rate=req.rate,
        status="pending"
    )
    db.add(new_job)
    db.commit()
    
    return {"job_id": job_id, "status": "pending"}

@app.get("/api/tts/{job_id}")
def get_tts_status(job_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    job = db.query(TTSJob).filter(TTSJob.id == job_id, TTSJob.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return {
        "job_id": job.id,
        "status": job.status,
        "audio_url": job.audio_url,
        "duration": job.duration,
        "error_msg": job.error_msg
    }

@app.get("/api/history")
def get_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    jobs = db.query(TTSJob).filter(TTSJob.user_id == current_user.id, TTSJob.status == "completed").order_by(TTSJob.created_at.desc()).all()
    return [{
        "id": job.id,
        "text": job.text,
        "voice_name": job.voice.split("::")[0],
        "audio_url": job.audio_url,
        "duration": job.duration,
        "created_at": job.created_at.timestamp() * 1000
    } for job in jobs]

@app.get("/api/audio/{filename}")
def get_audio(filename: str):
    filepath = os.path.join("outputs", filename)
    if os.path.exists(filepath):
        return FileResponse(filepath, media_type="audio/mpeg")
    raise HTTPException(status_code=404, detail="Audio not found")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
