import os
import pytesseract
from PIL import Image
import io
import cohere
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from dotenv import load_dotenv
import fitz
import docx

# --- FIX #1: EXPLICITLY LOAD THE .ENV FILE ---
# This finds the directory where this file is, goes up one level, and finds the .env file.
# This is much more reliable than hoping the server finds it automatically.
dotenv_path = os.path.join(os.path.dirname(__file__), '..', '.env')
if os.path.exists(dotenv_path):
    load_dotenv(dotenv_path=dotenv_path)
else:
    print("Warning: .env file not found at the expected location.")
# --- END OF FIX #1 ---


# --- FIX #2: BETTER ERROR LOGGING ---
try:
    # This line reads the COHERE_API_KEY we just loaded
    api_key = os.getenv("COHERE_API_KEY")
    if not api_key:
        print("--- COHERE ERROR: COHERE_API_KEY not found in environment variables. ---")
        co = None
    else:
        co = cohere.Client(api_key)
        print("--- Cohere client initialized successfully. ---")
except Exception as e:
    # This will now print the REAL error message from the Cohere library
    print(f"--- FAILED to initialize Cohere client. REAL ERROR: {e} ---")
    co = None
# --- END OF FIX #2 ---

# (The rest of the file is unchanged)
from .database import document_collection

async def extract_text_from_file(file_content: bytes, file_type: str) -> str:
    # ... (this function is unchanged)
    text = ""
    try:
        if file_type.startswith("image/"):
            image = Image.open(io.BytesIO(file_content))
            text = pytesseract.image_to_string(image)
        elif file_type == "application/pdf":
            with fitz.open(stream=file_content, filetype="pdf") as doc:
                for page in doc:
                    text += page.get_text()
        elif file_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
            doc = docx.Document(io.BytesIO(file_content))
            for para in doc.paragraphs:
                text += para.text + "\n"
        return text
    except Exception as e:
        print(f"Text extraction error for type {file_type}: {e}")
        return ""

def chunk_and_embed_text(text: str, chunk_size=250, overlap=30):
    if not co: raise ConnectionError("Cohere client not initialized.")
    words = text.split(); text_chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk_text = " ".join(words[i:i + chunk_size])
        if chunk_text.strip(): text_chunks.append(chunk_text)
    if not text_chunks: return []
    response = co.embed(texts=text_chunks, model='embed-english-v3.0', input_type='search_document')
    return [{"text": chunk, "vector": response.embeddings[i]} for i, chunk in enumerate(text_chunks)]

async def answer_question(question: str, username: str):
    if not co: return "AI service is unavailable."
    cursor = document_collection.find({"patient_username": username}); all_chunks = []
    async for doc in cursor: all_chunks.extend(doc.get("text_chunks_with_vectors", []))
    if not all_chunks: return "No documents found."
    response = co.embed(texts=[question], model='embed-english-v3.0', input_type='search_query')
    question_vector = response.embeddings[0]
    chunk_vectors = np.array([chunk['vector'] for chunk in all_chunks])
    similarities = cosine_similarity([question_vector], chunk_vectors)[0]
    top_k_indices = similarities.argsort()[-5:][::-1]
    relevant_documents = [{"text": all_chunks[i]['text']} for i in top_k_indices]
    response = co.chat(model="command-r", message=question, documents=relevant_documents, preamble="You are a helpful medical assistant...")
    return response.text