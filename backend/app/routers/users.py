from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import UserCreate, UserOut, UserLogin
from ..utils import hash_password, verify_password
from ..auth import create_access_token
from ..dependencies import require_roles

router = APIRouter()

# Create first admin (no auth required)
@router.post("/create-first-admin", response_model=UserOut)
def create_first_admin(user: UserCreate, db: Session = Depends(get_db)):
    existing_admin = db.query(User).filter(User.role=="admin").first()
    if existing_admin:
        raise HTTPException(status_code=400, detail="Admin already exists")
    new_admin = User(
        username=user.username,
        email=user.email,
        hashed_password=hash_password(user.password),
        role="admin"
    )
    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)
    return new_admin

# Login
@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.username==user.username).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid username or password")
    access_token = create_access_token({"sub": str(db_user.id)})
    return {"access_token": access_token, "token_type": "bearer", "user": {"username": db_user.username, "role": db_user.role}}

# Get current user info
@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(require_roles("admin","clinician","researcher"))):
    return current_user

# Create a new user (admin only)
@router.post("/", response_model=UserOut, dependencies=[Depends(require_roles("admin"))])
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    # Check if username or email already exists
    existing_user = db.query(User).filter(
        (User.username == user.username) | (User.email == user.email)
    ).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or email already exists")

    # Hash password
    hashed = hash_password(user.password)

    # Create new user
    new_user = User(
        username=user.username,
        email=user.email,
        hashed_password=hashed,
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

# ---------------------------
# Admin-only: Get all users
# ---------------------------
@router.get("/", response_model=list[UserOut], dependencies=[Depends(require_roles("admin"))])
def get_all_users(db: Session = Depends(get_db)):
    return db.query(User).all()

# ---------------------------
# Admin-only: Get user by username or email
# ---------------------------
@router.get("/search", response_model=list[UserOut], dependencies=[Depends(require_roles("admin"))])
def search_users(
    username: str | None = Query(None),
    email: str | None = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if username:
        query = query.filter(User.username.ilike(f"%{username}%"))
    if email:
        query = query.filter(User.email.ilike(f"%{email}%"))
    users = query.all()
    if not users:
        raise HTTPException(status_code=404, detail="No users found")
    return users
