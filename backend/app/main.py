from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine
from . import models

from .routers import (
    users,
    patient,
    diagnosis,
    patient_diagnosis,
    statistics
)

from .routers.upload import router as upload_router

app = FastAPI()

# -------------------------
# CORS
# -------------------------
origins = ["http://localhost:5173"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------
# DB init
# -------------------------
models.Base.metadata.create_all(bind=engine)

# -------------------------
# ROUTES
# -------------------------
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(patient.router)
app.include_router(diagnosis.router)
app.include_router(patient_diagnosis.router)
app.include_router(statistics.router)

# ✅ Upload router (IMPORTANT: no duplicate prefixes)
app.include_router(upload_router)

# -------------------------
# TEST ROUTE
# -------------------------
@app.get("/test")
def test_connection():
    return {"message": "React <-> FastAPI connection is working!"}