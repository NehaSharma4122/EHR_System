# backend/schemas.py

from pydantic import BaseModel
from typing import Optional

# --- Schemas for User Authentication ---
class UserCreate(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# --- Patient Schema for API Responses ---
class Patient(BaseModel):
    id: str  # We will return the ID as a string
    username: str
    full_name: Optional[str] = None
    age: Optional[int] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    family_health_conditions: Optional[str] = None

    class Config:
        orm_mode = True

# --- Doctor Schema for API Responses ---
class Doctor(BaseModel):
    id: str # We will return the ID as a string
    username: str
    full_name: Optional[str] = None
    qualifications: Optional[str] = None
    work_history: Optional[str] = None
    expertise: Optional[str] = None
    current_hospital_id: Optional[str] = None
    hospital_name: Optional[str] = None
    designation: Optional[str] = None

    class Config:
        orm_mode = True

class PatientUpdate(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    family_health_conditions: Optional[str] = None

# ADD THIS CLASS FOR DOCTOR PROFILE UPDATES
class DoctorUpdate(BaseModel):
    full_name: Optional[str] = None
    qualifications: Optional[str] = None
    work_history: Optional[str] = None
    expertise: Optional[str] = None
    current_hospital_id: Optional[str] = None
    hospital_name: Optional[str] = None
    designation: Optional[str] = None

class ChatQuery(BaseModel):
    question: str