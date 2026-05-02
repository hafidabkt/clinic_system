from pydantic import BaseModel, EmailStr
from datetime import date
from typing import Optional
from datetime import datetime
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# -----------------------
# User Schemas
# -----------------------
class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: str  # admin, clinician, researcher

class UserLogin(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str
    email: str
    role: str

    class Config:
        orm_mode = True

# -----------------------
# Patient Schemas
# -----------------------
class PatientBase(BaseModel):
    name: str
    age: int
    sex: str
    id_number: str

class PatientCreate(PatientBase):
    pass

class PatientOutFull(PatientBase):
    id: int

    class Config:
        from_attributes = True

class PatientOutRestricted(BaseModel):
    id: int
    age: int
    sex: str

    class Config:
        from_attributes = True

# =========================
# DIAGNOSIS SCHEMAS
# =========================
class DiagnosisBase(BaseModel):
    patient_id: int
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: bool = False
    confidence_score: Optional[float] = None


# ✅ IMPORTANT FIX: study_id MUST exist here
class DiagnosisCreate(DiagnosisBase):
    study_id: str   # 🔥 THIS WAS MISSING (CAUSE OF YOUR ERROR)


class DiagnosisUpdate(BaseModel):
    patient_id: Optional[int] = None
    diagnosis_text: Optional[str] = None
    oct_path: Optional[str] = None
    validation: Optional[bool] = None
    confidence_score: Optional[float] = None


class DiagnosisOut(BaseModel):
    id: int
    patient_id: int
    user_id: int
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: bool
    confidence_score: Optional[float] = None

    class Config:
        from_attributes = True


class DiagnosisOutWithPatient(BaseModel):
    id: int
    patient: PatientOutRestricted
    user_id: int
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: bool
    created_at: datetime
    confidence_score: Optional[float] = None

    class Config:
        from_attributes = True


class DiagnosisOutForResearcher(BaseModel):
    id: int
    patient: dict
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: bool
    created_at: datetime
    confidence_score: Optional[float] = None

    class Config:
        from_attributes = True

# ---------------------------
# User update schema
# ---------------------------
class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None