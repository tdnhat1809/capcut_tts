from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
import datetime

DATABASE_URL = "sqlite:///./tts_app.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(String, default="user") # "admin" or "user"
    quota_limit = Column(Integer, default=1000000) # chars
    quota_used = Column(Integer, default=0) # chars

class TTSJob(Base):
    __tablename__ = "tts_jobs"

    id = Column(String, primary_key=True, index=True) # UUID
    user_id = Column(Integer)
    text = Column(String)
    voice = Column(String)
    rate = Column(Float)
    status = Column(String, default="pending") # pending, processing, completed, failed
    audio_url = Column(String, nullable=True)
    duration = Column(Float, nullable=True)
    error_msg = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
