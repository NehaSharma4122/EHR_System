# backend/crud.py

from passlib.context import CryptContext
from .database import patient_collection, doctor_collection
from .models import PatientModel, DoctorModel
from fastapi import HTTPException

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# --- User Retrieval ---
async def get_user(username: str):
    """
    Finds a user by username in either the patient or doctor collection.
    """
    patient = await patient_collection.find_one({"username": username})
    if patient:
        return PatientModel(**patient)

    doctor = await doctor_collection.find_one({"username": username})
    if doctor:
        return DoctorModel(**doctor)

    return None

# In a real app, you would have separate registration functions.
# For simplicity, we can have a placeholder function to add users
# for testing purposes.
async def create_patient(patient_data: dict):
    patient_data["hashed_password"] = pwd_context.hash(patient_data.pop("password"))
    patient = await patient_collection.insert_one(patient_data)
    new_patient = await patient_collection.find_one({"_id": patient.inserted_id})
    return new_patient

async def create_doctor(doctor_data: dict):
    doctor_data["hashed_password"] = pwd_context.hash(doctor_data.pop("password"))
    doctor = await doctor_collection.insert_one(doctor_data)
    new_doctor = await doctor_collection.find_one({"_id": doctor.inserted_id})
    return new_doctor

async def create_user(user_data, role: str):
    """
    Checks if a user exists, then creates a new patient or doctor.
    """
    # Check if username already exists in either collection
    existing_user = await get_user(user_data.username)
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Username already registered"
        )

    # Hash the password before storing
    hashed_password = pwd_context.hash(user_data.password)
    
    user_object = {
        "username": user_data.username,
        "hashed_password": hashed_password
    }

    if role == "patient":
        # You can add default empty fields here if you want
        user_object.update({
            "full_name": "", "age": 0, "address": "", "blood_group": "", 
            "allergies": "", "family_health_conditions": ""
        })
        new_user = await patient_collection.insert_one(user_object)
        created_user = await patient_collection.find_one({"_id": new_user.inserted_id})
        return created_user

    elif role == "doctor":
        # Add default empty fields for doctor
        user_object.update({
            "full_name": "", "qualifications": "", "work_history": "", "expertise": "",
            "current_hospital_id": "", "hospital_name": "", "designation": ""
        })
        new_user = await doctor_collection.insert_one(user_object)
        created_user = await doctor_collection.find_one({"_id": new_user.inserted_id})
        return created_user
    
    return None

async def update_patient_profile(username: str, data: dict):
    await patient_collection.update_one({"username": username}, {"$set": data})
    updated_patient = await patient_collection.find_one({"username": username})
    return updated_patient

# ADD THIS FUNCTION
async def update_doctor_profile(username: str, data: dict):
    await doctor_collection.update_one({"username": username}, {"$set": data})
    updated_doctor = await doctor_collection.find_one({"username": username})
    return updated_doctor