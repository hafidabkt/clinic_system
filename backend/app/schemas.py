from pydantic import BaseModel, EmailStr
from datetime import date
from typing import Optional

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

class DiagnosisBase(BaseModel):
    patient_id: int
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: Optional[bool] = False

class DiagnosisCreate(DiagnosisBase):
    pass

class DiagnosisOut(BaseModel):
    id: int
    patient_id: int
    user_id: int
    diagnosis_text: str
    oct_path: str | None
    validation: bool

    class Config:
        orm_mode = True
        
class DiagnosisUpdate(BaseModel):
    patient_id: Optional[int] = None
    diagnosis_text: Optional[str] = None
    oct_path: Optional[str] = None
    validation: Optional[bool] = None
    
class PatientOutRestricted(BaseModel):
    id: int
    age: int
    sex: str

    class Config:
        orm_mode = True

class DiagnosisOutWithPatient(BaseModel):
    id: int
    patient: PatientOutRestricted  # include patient info
    user_id: int
    diagnosis_text: str
    oct_path: Optional[str] = None
    validation: bool

    class Config:
        orm_mode = True

          
class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None

from pydantic import BaseModel

class DiagnosisOutForResearcher(BaseModel):
    id: int
    patient: dict  # only id, age, sex
    diagnosis_text: str
    oct_path: str | None
    validation: bool

    class Config:
        orm_mode = True
