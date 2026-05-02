import os
import zipfile
from uuid import uuid4
from datetime import datetime

from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..dependencies import get_current_user

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

UPLOAD_DIR = "data/oct_dataset"


@router.post("/study")
def upload_study(
    patient_id: str = Form(...),
    study_id: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # -------------------------
    # 1. Create timestamp (safe for filenames)
    # -------------------------
    created_at = datetime.utcnow().strftime("%Y%m%dT%H%M%S")

    # -------------------------
    # 2. Create folder
    # -------------------------
    study_path = os.path.join(UPLOAD_DIR, patient_id, study_id)
    os.makedirs(study_path, exist_ok=True)

    # -------------------------
    # 3. Save ZIP
    # -------------------------
    zip_path = os.path.join(study_path, f"{uuid4()}.zip")

    with open(zip_path, "wb") as buffer:
        buffer.write(file.file.read())

    # -------------------------
    # 4. Extract ZIP
    # -------------------------
    try:
        with zipfile.ZipFile(zip_path, "r") as zip_ref:
            zip_ref.extractall(study_path)
    except zipfile.BadZipFile:
        raise HTTPException(status_code=400, detail="Invalid ZIP file")

    os.remove(zip_path)

    # -------------------------
    # 5. Collect images
    # -------------------------
    images = []

    for root, _, files in os.walk(study_path):
        for f in files:
            if f.lower().endswith((".png", ".jpg", ".jpeg")):
                images.append(os.path.join(root, f))

    if not images:
        raise HTTPException(status_code=400, detail="No images found")

    images = sorted(images)

    # -------------------------
    # 6. Rename slices
    # -------------------------
    renamed = []

    for idx, old_path in enumerate(images):
        new_name = f"{patient_id}_{study_id}_{created_at}_{idx:03d}.png"
        new_path = os.path.join(study_path, new_name)

        os.rename(old_path, new_path)
        renamed.append(new_name)

    return {
        "patient_id": patient_id,
        "study_id": study_id,
        "created_at": created_at,
        "slices": len(renamed),
        "path": f"{patient_id}/{study_id}/",
        "format_example": renamed[0] if renamed else None
    }