# Portfolio 2: CV Generator

A Python-based tool for generating professional, optimized PDF Curricula Vitae (CVs) using ReportLab.

## Features

- **Programmatic Layout**: Generates PDFs using Python code, ensuring pixel-perfect control over layout and styling.
- **Customizable Content**: All CV data is separated into a `cv-data.json` file, making it easy to update information without touching the rendering logic.
- **Modern Design**: Includes a clean, professional design with skill tags, structured sections, and a header with a profile picture.
- **Automated Assets**: Automatically handles placeholder image downloading if a profile picture is missing.

## Installation

This project requires Python 3.12 or higher.

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd Portfolio2
    ```

2.  **Install dependencies:**
    It is recommended to use a virtual environment.

    ```bash
    # Using pip
    pip install reportlab>=4.4.9
    
    # Or using uv
    uv sync
    ```

## Usage

1.  **Prepare your data:**
    Ensure `cv-data.json` is present in the directory and contains your CV information.

2.  **Run the script:**
    ```bash
    python cvmaker.py
    ```

3.  **View the Output:**
    The script will generate a PDF file named `<Name>CV.pdf` (e.g., `MateuszIdziejczakCV.pdf`) in the current directory.

## Customization

To personalize the CV, edit the `cv-data.json` file:

```json
{
    "name": "Your Name",
    "title": "Your Job Title",
    "contact": { ... },
    "summary": "...",
    "experience": [ ... ],
    # ... and so on
}
```

You can also adjust the `PRIMARY_COLOR` and `SECONDARY_COLOR` constants at the top of `cvmaker.py` to match your personal brand.

## Verification (ATS Friendliness)

To verify that the generated PDF is readable by Applicant Tracking Systems (ATS) and other machine readers, you can run the included verification script:

```bash
uv run --with pypdf python inspect_pdf.py
```

This will extract and print the text content of the PDF to the console, showing you exactly what a computer sees.
