# routers/diagnosis.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Diagnosis, Patient, User
from ..schemas import DiagnosisCreate, DiagnosisOut, DiagnosisOutWithPatient, PatientOutRestricted, DiagnosisUpdate
from ..dependencies import get_current_user, require_roles

router = APIRouter(
    prefix="/diagnoses",
    tags=["Diagnoses"]
)

# ---------------------------
# Create a new diagnosis (admin/clinician only)
# ---------------------------
@router.post("/", response_model=DiagnosisOut, dependencies=[Depends(require_roles("admin","clinician"))])
def create_diagnosis(
    diagnosis: DiagnosisCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check if patient exists
    patient = db.query(Patient).filter(Patient.id == diagnosis.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    new_diag = Diagnosis(
        patient_id=diagnosis.patient_id,
        user_id=current_user.id,
        diagnosis_text=diagnosis.diagnosis_text,
        oct_path=diagnosis.oct_path,
        validation=diagnosis.validation
    )
    db.add(new_diag)
    db.commit()
    db.refresh(new_diag)
    return new_diag


# ---------------------------
# Get all diagnoses (with optional search)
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

    # Apply search filters
    if patient_id:
        query = query.filter(Diagnosis.patient_id == patient_id)
    if user_id:
        query = query.filter(Diagnosis.user_id == user_id)
    if diagnosis_text:
        query = query.filter(Diagnosis.diagnosis_text.ilike(f"%{diagnosis_text}%"))
    if validation is not None:
        query = query.filter(Diagnosis.validation == validation)

    # Role-based restriction for researchers
    if current_user.role == "researcher":
        query = query.filter(Diagnosis.validation == True)

    # Load all results
    diagnoses = query.all()
    if not diagnoses:
        return []

    return diagnoses

# ---------------------------
# Update a diagnosis (admin/clinician only)
# ---------------------------
@router.put("/{diagnosis_id}", response_model=DiagnosisOut, dependencies=[Depends(require_roles("admin","clinician"))])
def update_diagnosis(
    diagnosis_id: int,
    updated_data: DiagnosisUpdate,  # <- use the new schema
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id).first()
    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis not found")

    # Update only provided fields
    for field, value in updated_data.dict(exclude_unset=True).items():
        setattr(diag, field, value)

    db.commit()
    db.refresh(diag)
    return diag


# ---------------------------
# Delete a diagnosis (admin/clinician only)
# ---------------------------
@router.delete("/{diagnosis_id}", status_code=204, dependencies=[Depends(require_roles("admin","clinician"))])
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

@router.get("/by-patient/{patient_id}", response_model=list[DiagnosisOutWithPatient])
def get_diagnoses_by_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diagnoses = db.query(Diagnosis).filter(Diagnosis.patient_id == patient_id)

    # Researchers only see validated diagnoses
    if current_user.role == "researcher":
        diagnoses = diagnoses.filter(Diagnosis.validation == True)

    diagnoses = diagnoses.all()
    if not diagnoses:
        raise HTTPException(status_code=404, detail="No diagnoses found for this patient")

    return diagnoses