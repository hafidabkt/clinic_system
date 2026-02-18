from passlib.context import CryptContext
from fastapi import HTTPException, status
from jose import JWTError, jwt

# -----------------------------
# Password hashing
# -----------------------------
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def hash_password(password: str) -> str:
    # Hash password using Argon2
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    # Verify password
    return pwd_context.verify(plain_password, hashed_password)


# -----------------------------
# JWT token verification
# -----------------------------
# Make sure SECRET_KEY & ALGORITHM are same as in auth.py
SECRET_KEY = "YOUR_SECRET_KEY"
ALGORITHM = "HS256"

def verify_token(token: str):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        role: str = payload.get("role")
        if username is None or role is None:
            raise credentials_exception
        return {"sub": username, "role": role}
    except JWTError:
        raise credentials_exception
