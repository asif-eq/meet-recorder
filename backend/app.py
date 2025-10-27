from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks
import os, uuid, asyncio
from transcription import process_recording

app = FastAPI()
UPLOAD_DIR = "recordings"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/upload_chunk")
async def upload_chunk(background_tasks: BackgroundTasks,
                       chunk: UploadFile = File(...),
                       event_id: str = Form(...)):
    fid = str(uuid.uuid4())
    out_path = os.path.join(UPLOAD_DIR, f"{event_id}-{fid}.webm")

    with open(out_path, "wb") as f:
        while True:
            data = await chunk.read(1024*1024)
            if not data:
                break
            f.write(data)

    background_tasks.add_task(process_recording, out_path, event_id)
    return {"status": "ok", "file": out_path}