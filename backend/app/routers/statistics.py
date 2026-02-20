from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from ..database import get_db
from ..models import Diagnosis, Patient
from ..dependencies import get_current_user

router = APIRouter(
    prefix="/statistics",
    tags=["Statistics"]
)

@router.get("/")
def get_dashboard_statistics(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    # 1️⃣ Total Patients
    total_patients = db.query(func.count(Patient.id)).scalar()

    # 2️⃣ Total Diagnoses
    total_diagnoses = db.query(func.count(Diagnosis.id)).scalar()

    # 3️⃣ Validated Diagnoses
    validated_count = db.query(
        func.count(Diagnosis.id)
    ).filter(Diagnosis.validation == True).scalar()

    # 4️⃣ Validation Rate
    validation_rate = (
        (validated_count / total_diagnoses) * 100
        if total_diagnoses > 0 else 0
    )

    # 5️⃣ AI Accuracy
    # Since validation=True means prediction was correct,
    # AI accuracy = validated / total_diagnoses
    ai_accuracy = validation_rate

    # 6️⃣ Disease Distribution (using diagnosis_text)
    disease_distribution = db.query(
        Diagnosis.diagnosis_text,
        func.count(Diagnosis.id)
    ).group_by(Diagnosis.diagnosis_text).all()

    disease_distribution = [
        {"disease": d[0], "count": d[1]}
        for d in disease_distribution
    ]

    # 7️⃣ Age Distribution
    age_distribution = db.query(
        case(
            (Patient.age < 30, "Under 30"),
            (Patient.age.between(30, 50), "30-50"),
            else_="Above 50"
        ).label("age_group"),
        func.count(Patient.id)
    ).group_by("age_group").all()

    age_distribution = [
        {"age_group": a[0], "count": a[1]}
        for a in age_distribution
    ]

    # 8️⃣ Gender Distribution
    gender_distribution = db.query(
        Patient.sex,
        func.count(Patient.id)
    ).group_by(Patient.sex).all()

    gender_distribution = [
        {"gender": g[0], "count": g[1]}
        for g in gender_distribution
    ]

    # 9️⃣ Average Confidence
    avg_confidence = db.query(
        func.avg(Diagnosis.confidence_score)
    ).scalar() or 0

    return {
        "overview": {
            "total_patients": total_patients,
            "total_diagnoses": total_diagnoses,
            "validated_diagnoses": validated_count,
            "validation_rate": round(validation_rate, 2),
            "ai_accuracy": round(ai_accuracy, 2),
            "average_confidence": round(avg_confidence, 3)
        },
        "disease_distribution": disease_distribution,
        "age_distribution": age_distribution,
        "gender_distribution": gender_distribution
    }