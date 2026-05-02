from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models import Diagnosis, Patient
from ..dependencies import get_current_user

router = APIRouter(
    prefix="/statistics",
    tags=["Statistics"]
)

# =========================================================
# 1️⃣ KEEP YOUR ORIGINAL ANALYTICS ENDPOINT (UNCHANGED)
# =========================================================
@router.get("/")
def get_dashboard_statistics(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    total_patients = db.query(func.count(Patient.id)).scalar()
    total_diagnoses = db.query(func.count(Diagnosis.id)).scalar()

    validated_count = db.query(func.count(Diagnosis.id)).filter(
        Diagnosis.validation == True
    ).scalar()

    validation_rate = (
        (validated_count / total_diagnoses) * 100
        if total_diagnoses > 0 else 0
    )

    avg_confidence = db.query(
        func.avg(Diagnosis.confidence_score)
    ).scalar() or 0

    return {
        "overview": {
            "total_patients": total_patients,
            "total_diagnoses": total_diagnoses,
            "validated_diagnoses": validated_count,
            "validation_rate": round(validation_rate, 2),
            "average_confidence": round(avg_confidence, 3)
        }
    }


# =========================================================
# 2️⃣ DASHBOARD KPI (FOR CARDS)
# =========================================================
@router.get("/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    return {
        "total_patients": db.query(func.count(Patient.id)).scalar(),
        "total_diagnoses": db.query(func.count(Diagnosis.id)).scalar(),
        "validated_diagnoses": db.query(
            func.count(Diagnosis.id)
        ).filter(Diagnosis.validation == True).scalar()
    }


# =========================================================
# 3️⃣ RECENT ACTIVITY FEED
# (simple version using latest diagnoses)
# =========================================================
@router.get("/dashboard/activity")
def get_dashboard_activity(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    latest = (
        db.query(Diagnosis)
        .order_by(Diagnosis.id.desc())
        .limit(10)
        .all()
    )

    return [
        {
            "message": f"New diagnosis created: {d.diagnosis_text}",
            "time": "recent"
        }
        for d in latest
    ]


# =========================================================
# 4️⃣ ALERTS (AI + CLINICAL SIGNALS)
# =========================================================
@router.get("/dashboard/alerts")
def get_dashboard_alerts(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    alerts = []

    # 🔴 Low confidence cases
    low_confidence = db.query(Diagnosis).filter(
        Diagnosis.confidence_score < 0.6
    ).limit(5).all()

    for d in low_confidence:
        alerts.append({
            "type": "warning",
            "message": f"Low confidence detected ({round(d.confidence_score, 2)})"
        })

    # 🟡 Unvalidated diagnoses
    unvalidated_count = db.query(
        func.count(Diagnosis.id)
    ).filter(Diagnosis.validation == False).scalar()

    if unvalidated_count > 0:
        alerts.append({
            "type": "info",
            "message": f"{unvalidated_count} diagnoses pending validation"
        })

    # 🟢 System health (basic example)
    total = db.query(func.count(Diagnosis.id)).scalar()
    if total > 0 and len(low_confidence) / total > 0.3:
        alerts.append({
            "type": "critical",
            "message": "High number of low-confidence predictions detected"
        })

    return alerts