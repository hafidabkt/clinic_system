import os
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from ..database import get_db
from ..models import Diagnosis, Patient, User
from ..schemas import DiagnosisCreate, DiagnosisOut, DiagnosisOutWithPatient, DiagnosisUpdate
from ..dependencies import get_current_user, require_roles

router = APIRouter(
    prefix="/diagnoses",
    tags=["Diagnoses"]
)

UPLOAD_DIR = "data/oct_dataset"


# ---------------------------
# CREATE diagnosis
# ---------------------------
@router.post(
    "/",
    response_model=DiagnosisOut,
    dependencies=[Depends(require_roles("admin", "clinician"))]
)
def create_diagnosis(
    diagnosis: DiagnosisCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    patient = db.query(Patient).filter(Patient.id == diagnosis.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    study_path = os.path.join(
        UPLOAD_DIR,
        str(diagnosis.patient_id),
        str(diagnosis.study_id)
    )

    if not os.path.exists(study_path):
        raise HTTPException(status_code=404, detail="Study not uploaded yet")

    new_diag = Diagnosis(
        patient_id=diagnosis.patient_id,
        user_id=current_user.id,
        diagnosis_text=diagnosis.diagnosis_text,
        oct_path=f"{diagnosis.patient_id}/{diagnosis.study_id}/",
        validation=diagnosis.validation,
        created_at=datetime.utcnow(),
        confidence_score=diagnosis.confidence_score
    )

    db.add(new_diag)
    db.commit()
    db.refresh(new_diag)
    return new_diag


# ---------------------------
# READ (SEARCH + FILTER)
# ---------------------------
@router.get("/", response_model=List[DiagnosisOutWithPatient])
def get_all_diagnoses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    patient_id: int | None = Query(None),
    user_id: int | None = Query(None),
    diagnosis_text: str | None = Query(None),
    validation: bool | None = Query(None)
):
    query = db.query(Diagnosis)

    # filters
    if patient_id is not None:
        query = query.filter(Diagnosis.patient_id == patient_id)

    if user_id is not None:
        query = query.filter(Diagnosis.user_id == user_id)

    if diagnosis_text:
        query = query.filter(
            Diagnosis.diagnosis_text.ilike(f"%{diagnosis_text}%")
        )

    if validation is not None:
        query = query.filter(Diagnosis.validation == validation)

    # role restriction
    if current_user.role == "researcher":
        query = query.filter(Diagnosis.validation.is_(True))

    # newest first (IMPORTANT)
    query = query.order_by(Diagnosis.created_at.desc())

    return query.all()


# ---------------------------
# UPDATE
# ---------------------------
@router.put("/{diagnosis_id}", response_model=DiagnosisOut)
def update_diagnosis(
    diagnosis_id: int,
    updated_data: DiagnosisUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id).first()

    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis not found")

    for field, value in updated_data.dict(exclude_unset=True).items():
        setattr(diag, field, value)

    db.commit()
    db.refresh(diag)
    return diag


# ---------------------------
# DELETE
# ---------------------------
@router.delete("/{diagnosis_id}", status_code=204)
def delete_diagnosis(
    diagnosis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id).first()

    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis not found")

    db.delete(diag)
    db.commit()
    return


# ---------------------------
# BY PATIENT
# ---------------------------
@router.get("/by-patient/{patient_id}", response_model=list[DiagnosisOutWithPatient])
def get_by_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    q = db.query(Diagnosis).filter(Diagnosis.patient_id == patient_id)

    if current_user.role == "researcher":
        q = q.filter(Diagnosis.validation.is_(True))

    return q.order_by(Diagnosis.created_at.desc()).all()


# ---------------------------
# VALIDATE (ADMIN + CLINICIAN ONLY)
# ---------------------------
@router.patch("/{diagnosis_id}/validate")
def toggle_validation(
    diagnosis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # only admin + clinician
    if current_user.role not in ["admin", "clinician"]:
        raise HTTPException(status_code=403, detail="Not allowed")

    diag = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id).first()

    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis not found")

    # TOGGLE instead of forcing True
    diag.validation = not diag.validation

    db.commit()
    db.refresh(diag)

    return diag