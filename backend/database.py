# backend/database.py

import motor.motor_asyncio
from pydantic import BaseModel
from typing import Optional

# --- 1. MongoDB Connection Details ---
# The connection string you provided.
MONGO_DETAILS = "mongodb://localhost:27017/"

# --- 2. Create a Client ---
# We create a client to connect to your running MongoDB instance.
# motor.motor_asyncio makes sure our database operations don't block
# the server, which is crucial for a high-performance app.
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_DETAILS)

# --- 3. Access the Database ---
# We connect to a specific database. If the database doesn't exist,
# MongoDB will create it automatically once you add data to it.
# Let's name our database "EHR_System".
database = client.EHR_System

# --- 4. Get Collections ---
# A "collection" in MongoDB is like a "table" in a SQL database.
# We get a reference to the collections where we will store our data.
# Again, these will be created automatically if they don't exist.
patient_collection = database.get_collection("patients")
doctor_collection = database.get_collection("doctors")

# --- Helper Functions (Optional but Recommended) ---
# We can create helper functions to parse the BSON documents
# that MongoDB returns into our Pydantic schemas.

def patient_helper(patient) -> dict:
    return {
        "id": str(patient["_id"]),
        "username": patient["username"],
        "full_name": patient.get("full_name"),
        "age": patient.get("age"),
        "address": patient.get("address"),
        "blood_group": patient.get("blood_group"),
        "allergies": patient.get("allergies"),
        "family_health_conditions": patient.get("family_health_conditions"),
    }

def doctor_helper(doctor) -> dict:
    return {
        "id": str(doctor["_id"]),
        "username": doctor["username"],
        "full_name": doctor.get("full_name"),
        "qualifications": doctor.get("qualifications"),
        "work_history": doctor.get("work_history"),
        "expertise": doctor.get("expertise"),
        "current_hospital_id": doctor.get("current_hospital_id"),
        "hospital_name": doctor.get("hospital_name"),
        "designation": doctor.get("designation"),
    }

patient_collection = database.get_collection("patients")
doctor_collection = database.get_collection("doctors")

# ADD THIS LINE
document_collection = database.get_collection("documents")