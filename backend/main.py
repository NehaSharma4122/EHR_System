# backend/main.py

from fastapi import Depends, FastAPI, HTTPException, status, UploadFile,File
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from jose import JWTError, jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta
from bson import ObjectId

from . import crud, schemas,rag_service
from .database import patient_collection, doctor_collection, patient_helper, doctor_helper,document_collection

import pytesseract
from PIL import Image
import os
import io



app = FastAPI()


# --- CORS Middleware ---
# Allows your React frontend to communicate with your backend.
origins = [
    "http://localhost:5173",  # Default Vite port
    "http://localhost:3000",  # Default Create React App port
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Security and Authentication ---
SECRET_KEY = "YOUR_SECRET_KEY_CHANGE_ME"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# --- Dependency to get current user from token ---
async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = schemas.TokenData(username=username)
    except JWTError:
        raise credentials_exception

    user = await crud.get_user(username=token_data.username)
    if user is None:
        raise credentials_exception
    return user

# --- Endpoints ---
@app.post("/signup/{role}", status_code=status.HTTP_201_CREATED)
async def signup_user(role: str, user: schemas.UserCreate):
    if role not in ["patient", "doctor"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid role specified. Must be 'patient' or 'doctor'."
        )
    
    created_user = await crud.create_user(user_data=user, role=role)
    
    if not created_user:
        raise HTTPException(
            status_code=500,
            detail="Could not create user."
        )

    return {"message": f"{role.capitalize()} '{user.username}' created successfully."}

@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await crud.get_user(username=form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.put("/patients/me", response_model=schemas.Patient)
async def update_patient_data(
    patient_update: schemas.PatientUpdate, 
    current_user: schemas.Patient = Depends(get_current_user)
):
    # .dict(exclude_unset=True) ensures we only update fields the user provided
    updated_patient = await crud.update_patient_profile(
        current_user.username, patient_update.dict(exclude_unset=True)
    )
    return patient_helper(updated_patient)

# ADD THIS ENDPOINT
@app.put("/doctors/me", response_model=schemas.Doctor)
async def update_doctor_data(
    doctor_update: schemas.DoctorUpdate,
    current_user: schemas.Doctor = Depends(get_current_user)
):
    updated_doctor = await crud.update_doctor_profile(
        current_user.username, doctor_update.dict(exclude_unset=True)
    )
    return doctor_helper(updated_doctor)


@app.get("/patients/me", response_model=schemas.Patient)
async def read_patients_me(current_user: schemas.Patient = Depends(get_current_user)):
    patient = await patient_collection.find_one({"username": current_user.username})
    return patient_helper(patient)


@app.get("/doctors/me", response_model=schemas.Doctor)
async def read_doctors_me(current_user: schemas.Doctor = Depends(get_current_user)):
    doctor = await doctor_collection.find_one({"username": current_user.username})
    return doctor_helper(doctor)


@app.get("/doctor/patient/{patient_id}", response_model=schemas.Patient)
async def get_patient_history(patient_id: str, otp: str, current_doctor: schemas.Doctor = Depends(get_current_user)):
    if not otp:
        raise HTTPException(status_code=400, detail="OTP is required")

    if not ObjectId.is_valid(patient_id):
        # CORRECTED: Using f-string for formatting
        raise HTTPException(status_code=404, detail=f"Patient with id {patient_id} not found")

    patient = await patient_collection.find_one({"_id": ObjectId(patient_id)})

    if not patient:
        # CORRECTED: Using f-string for formatting
        raise HTTPException(status_code=404, detail=f"Patient with id {patient_id} not found")

    return patient_helper(patient)


@app.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    current_user: schemas.Patient = Depends(get_current_user)
):
    SUPPORTED_FILE_TYPES = [
        "image/jpeg", "image/png", 
        "application/pdf", 
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ]
    if file.content_type not in SUPPORTED_FILE_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported file type. Please upload an image, PDF, or DOCX file.")

    file_content = await file.read()
    
    # Use the new multi-format extractor function from our service file
    extracted_text = await rag_service.extract_text_from_file(file_content, file.content_type)
    
    if not extracted_text:
        raise HTTPException(status_code=500, detail="Could not extract text from the document. The file might be empty or corrupted.")

    # This part is for the RAG feature, but it's good to save it now
    chunks_with_vectors = rag_service.chunk_and_embed_text(extracted_text)

    document_data = {
        "patient_username": current_user.username,
        "filename": file.filename,
        "extracted_text": extracted_text, # We can still save the full text
        "text_chunks_with_vectors": chunks_with_vectors,
    }
    await document_collection.insert_one(document_data)
    return {"filename": file.filename, "message": "Document processed and saved successfully."}

# Make sure your other /documents endpoint is also using the correct fields
@app.get("/documents")
async def get_user_documents(current_user: schemas.Patient = Depends(get_current_user)):
    documents_cursor = document_collection.find(
        {"patient_username": current_user.username},
        {"filename": 1, "extracted_text": 1, "_id": 1}
    )
    documents = []
    async for doc in documents_cursor:
        doc['id'] = str(doc['_id'])
        del doc['_id']
        documents.append(doc)
    return documents

@app.post("/chat")
async def chat_with_documents(
    query: schemas.ChatQuery, # Use the new schema
    current_user: schemas.Patient = Depends(get_current_user)
):
    """Handles a user's question for the RAG chatbot."""
    answer = await rag_service.answer_question(query.question, current_user.username)
    return {"answer": answer}