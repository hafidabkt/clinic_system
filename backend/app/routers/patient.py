from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Patient, User
from ..schemas import PatientCreate, PatientOutFull, PatientOutRestricted
from ..dependencies import require_roles, get_current_user

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)

# ---------------------------
# Create patient (admin/clinician only)
# ---------------------------
@router.post(
    "/",
    response_model=PatientOutFull,
    dependencies=[Depends(require_roles("admin", "clinician"))]
)
def create_patient(
    patient: PatientCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Prevent duplicate ID numbers
    existing = db.query(Patient).filter(Patient.id_number == patient.id_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Patient already exists")

    new_patient = Patient(**patient.model_dump())
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)

    return PatientOutFull.model_validate(new_patient)

# ---------------------------
# Get all patients (role-based output & search)
# ---------------------------
@router.get("/", response_model=List[PatientOutFull])
def get_all_patients(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    name: str | None = Query(None),
    age: int | None = Query(None),
    sex: str | None = Query(None),
    diagnosis: str | None = Query(None),
    id_number: str | None = Query(None)
):
    query = db.query(Patient)

    # Apply search filters only if values are provided
    if name:
        query = query.filter(Patient.name.ilike(f"%{name}%"))
    if age:
        query = query.filter(Patient.age == age)
    if sex:
        query = query.filter(Patient.sex.ilike(f"%{sex}%"))
    if diagnosis:
        query = query.filter(Patient.diagnosis.ilike(f"%{diagnosis}%"))
    if id_number:
        query = query.filter(Patient.id_number.ilike(f"%{id_number}%"))

    patients = query.all()

    # Role-based output
    if current_user.role == "researcher":
        # Restricted fields only
        return [PatientOutRestricted.model_validate(p) for p in patients]

    # Admin / Clinician → full access
    return [PatientOutFull.model_validate(p) for p in patients]

# ---------------------------
# Get single patient by ID (role-based)
# ---------------------------
@router.get("/{patient_id}")
def get_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    if current_user.role == "researcher":
        return PatientOutRestricted.model_validate(patient)
    return PatientOutFull.model_validate(patient)
