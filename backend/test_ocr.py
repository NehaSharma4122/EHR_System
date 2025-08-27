import os
from dotenv import load_dotenv
import pytesseract

print("--- Starting Tesseract Diagnostic Test ---")

# 1. Load the .env file
print("Step 1: Loading the .env file...")
load_dotenv()
print(".env file loaded.")

# 2. Read the Tesseract path from the environment variables
print("\nStep 2: Reading the TESSERACT_CMD path...")
tesseract_path = os.getenv("TESSERACT_CMD")

if tesseract_path:
    print(f"  - Found path in .env file: '{tesseract_path}'")
else:
    print("  - WARNING: Could not find TESSERACT_CMD in your .env file.")
    tesseract_path = None

# 3. Attempt to set the path for pytesseract
print("\nStep 3: Telling pytesseract where to find Tesseract...")
if tesseract_path:
    pytesseract.pytesseract.tesseract_cmd = tesseract_path
    print(f"  - Successfully set command path to: '{pytesseract.pytesseract.tesseract_cmd}'")
else:
    print("  - Skipping, because no path was found.")


# 4. The Final Test: Ask pytesseract to find the version
print("\nStep 4: Asking pytesseract for the Tesseract version...")
try:
    version = pytesseract.get_tesseract_version()
    print("\n-------------------------------------------")
    print(f"--- ✅ SUCCESS! ---")
    print(f"Tesseract was found successfully!")
    print(f"Version: {version}")
    print("-------------------------------------------")
    print("\nThis means your Tesseract installation and path are correct.")
    print("The problem might be how the Uvicorn server is loading the environment.")

except Exception as e:
    print("\n-------------------------------------------")
    print(f"--- ❌ FAILED! ---")
    print("Pytesseract could not run Tesseract.")
    print("\nError Details:")
    print(e)
    print("-------------------------------------------")
    print("\nThis means either:")
    print("  1. The path in your .env file is still incorrect (even a small typo).")
    print("  2. Tesseract was not installed correctly.")
    print("  3. There is a permissions issue preventing Python from running the .exe file.")