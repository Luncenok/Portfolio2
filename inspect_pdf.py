from pypdf import PdfReader
import sys

filename = "MateuszIdziejczakCV.pdf"

try:
    reader = PdfReader(filename)
    print(f"--- Extracting text from {filename} ---\n")
    for i, page in enumerate(reader.pages):
        print(f"--- Page {i+1} ---")
        print(page.extract_text())
        print("\n")
except FileNotFoundError:
    print(f"Error: {filename} not found. Make sure you have generated the CV first.")
except Exception as e:
    print(f"An error occurred: {e}")
