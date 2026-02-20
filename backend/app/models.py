# models.py
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Float
from sqlalchemy.orm import relationship
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String)  # admin, clinician, researcher
    is_active = Column(Boolean, default=True)

    diagnoses = relationship("Diagnosis", back_populates="creator")


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    sex = Column(String, nullable=False)
    id_number = Column(String, unique=True, nullable=False)

    diagnoses = relationship("Diagnosis", back_populates="patient")


class Diagnosis(Base):
    __tablename__ = "diagnoses"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    diagnosis_text = Column(String, nullable=False)
    oct_path = Column(String, nullable=True)  # path to OCT image
    validation = Column(Boolean, default=False)  # whether validated

    # 🔹 New fields
    created_at = Column(DateTime, default=datetime.utcnow)  # when diagnosis was created
    confidence_score = Column(Float, nullable=True)        # AI confidence for the prediction

    patient = relationship("Patient", back_populates="diagnoses")
    creator = relationship("User", back_populates="diagnoses")