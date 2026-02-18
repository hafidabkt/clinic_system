# app/routers/anon.py
from fastapi import APIRouter, Depends, UploadFile, File
from app.dependencies import require_roles

router = APIRouter(tags=["anonymous"])

@router.post("/anon-patients/", dependencies=[Depends(require_roles("researcher"))])
async def upload_anon(file: UploadFile = File(...)):
    # Save file, extract CSV/ZIP, process data
    return {"filename": file.filename, "status": "uploaded"}
