from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import users
from .database import engine
from . import models
from .routers import patient, diagnosis, patient_diagnosis
from app.routers import statistics


app = FastAPI()

# CORS for React dev server
origins = ["http://localhost:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models.Base.metadata.create_all(bind=engine)

# Test route
@app.get("/test")
def test_connection():
    return {"message": "React <-> FastAPI connection is working!"}

# Include users router with prefix /users
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(patient.router)
app.include_router(diagnosis.router)
app.include_router(patient_diagnosis.router)
app.include_router(statistics.router)