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

# ---------------------------
# Base schema for Diagnosis
# ---------------------------
class DiagnosisBase(BaseModel):
    patient_id: int
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: Optional[bool] = False
    confidence_score: Optional[float] = None  # <-- ADD THIS

# ---------------------------
# Create schema
# ---------------------------
class DiagnosisCreate(DiagnosisBase):
    pass

# ---------------------------
# Update schema
# ---------------------------
class DiagnosisUpdate(BaseModel):
    patient_id: Optional[int] = None
    diagnosis_text: Optional[str] = None
    oct_path: Optional[str] = None
    validation: Optional[bool] = None
    confidence_score: Optional[float] = None  # <-- ADD THIS

# ---------------------------
# Output schemas
# ---------------------------
class DiagnosisOut(BaseModel):
    id: int
    patient_id: int
    user_id: int
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: bool
    confidence_score: Optional[float] = None

    class Config:
        orm_mode = True

class PatientOutRestricted(BaseModel):
    id: int
    age: int
    sex: str

    class Config:
        orm_mode = True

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
        orm_mode = True

class DiagnosisOutForResearcher(BaseModel):
    id: int
    patient: dict  # only id, age, sex
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: bool
    created_at: datetime
    confidence_score: Optional[float] = None

    class Config:
        orm_mode = True

# ---------------------------
# User update schema
# ---------------------------
class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None