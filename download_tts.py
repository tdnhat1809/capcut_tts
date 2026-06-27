import json
import requests

data = json.load(open("tts_result.json", encoding="utf-8"))
payload = json.loads(data["data"]["tasks"][0]["payload"])

for item in payload.get("audio_subtitles", []):
    text = item["text"]
    duration = item["duration"]
    speaker = item["speaker_id"]
    url = item["speech_url"]
    print(f"Text: {text}")
    print(f"Duration: {duration}ms")
    print(f"Speaker: {speaker}")
    print(f"Audio URL: {url[:120]}...")
    
    resp = requests.get(url, timeout=30)
    with open("test_tts_output.mp3", "wb") as f:
        f.write(resp.content)
    print(f"Downloaded: test_tts_output.mp3 ({len(resp.content)} bytes)")
