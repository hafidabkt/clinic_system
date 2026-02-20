# routers/patient_diagnosis.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Patient, Diagnosis, User
from ..schemas import PatientOutFull, PatientOutRestricted, DiagnosisOut
from ..dependencies import get_current_user, require_roles

router = APIRouter(
    prefix="/patient-diagnoses",
    tags=["Patient Diagnoses"]
)

# ---------------------------
# Get all patients with their diagnoses (role-based + search)
# ---------------------------
@router.get("/")
def get_all_patients_with_diagnoses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    # Optional patient search filters
    name: str | None = Query(None),
    age: int | None = Query(None),
    sex: str | None = Query(None),
    id_number: str | None = Query(None),
    # Optional diagnosis search filters
    diagnosis_text: str | None = Query(None),
    oct_path: str | None = Query(None),
    validation: bool | None = Query(None)
):
    # Start patient query
    patient_query = db.query(Patient)

    # Apply patient search filters
    if name:
        patient_query = patient_query.filter(Patient.name.ilike(f"%{name}%"))
    if age:
        patient_query = patient_query.filter(Patient.age == age)
    if sex:
        patient_query = patient_query.filter(Patient.sex.ilike(f"%{sex}%"))
    if id_number:
        patient_query = patient_query.filter(Patient.id_number.ilike(f"%{id_number}%"))

    patients = patient_query.all()
    result = []

    for patient in patients:
        # Start diagnosis query for each patient
        diag_query = db.query(Diagnosis).filter(Diagnosis.patient_id == patient.id)

        # Apply diagnosis search filters
        if diagnosis_text:
            diag_query = diag_query.filter(Diagnosis.diagnosis_text.ilike(f"%{diagnosis_text}%"))
        if oct_path:
            diag_query = diag_query.filter(Diagnosis.oct_path.ilike(f"%{oct_path}%"))
        if validation is not None:
            diag_query = diag_query.filter(Diagnosis.validation == validation)

        diagnoses = diag_query.all()

        # Role-based patient info
        if current_user.role == "researcher":
            patient_info = PatientOutRestricted.model_validate(patient)
        else:
            patient_info = PatientOutFull.model_validate(patient)

        # Combine patient info with their diagnoses
        result.append({
            "patient": patient_info,
            "diagnoses": [DiagnosisOut.model_validate(d) for d in diagnoses]
        })

    return result
