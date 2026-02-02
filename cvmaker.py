import os
from urllib import request
import textwrap
import json

from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor, black, gray, royalblue
from reportlab.platypus import Paragraph, Spacer, Frame, PageTemplate, BaseDocTemplate, Flowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# --- Configuration ---

PDF_FILE_NAME = "MateuszIdziejczakOptimizedCV.pdf"
PLACEHOLDER_IMAGE_FILE = "placeholder_image.jpg"

# --- Colors & Fonts ---
# A slightly more modern and professional color palette
PRIMARY_COLOR = HexColor("#1E3A8A") # Dark Blue
SECONDARY_COLOR = HexColor("#374151") # Cool Gray
TEXT_COLOR = HexColor("#111827")    # Almost Black
SKILL_BG_COLOR = HexColor("#E5E7EB") # Light Gray for skill tags

# Using built-in fonts for portability
FONT_NAME = 'Helvetica'
FONT_NAME_BOLD = 'Helvetica-Bold'
FONT_NAME_ITALIC = 'Helvetica-Oblique'


# --- Optimized CV Data ---
# This dictionary contains the updated content based on resume best practices.
# Areas marked with [ ] are placeholders for you to fill in with specific data.

    # // REASON: Rewritten to be a direct, high-impact pitch. It starts with the target role,
    # // highlights key specializations (LLMs, AI Safety), and immediately showcases a major
    # // achievement (publication) to grab the recruiter's attention.
                # // REASON: Rephrased using the STAR method (Situation, Task, Action, Result).
                # // Focuses on impact and quantifies achievements where possible.
                # // REASON: Removed vague phrasing and focused on concrete technical contributions.
                # // REASON: Connects the project directly to the publication, creating a strong narrative.
                # // REASON: Translated from Polish and structured into clear, impactful bullet points.
                # // Highlights specific technologies and the quantifiable outcome.
                 # // REASON: Clarifies the project's goal and highlights the cutting-edge technology used.
        # // REASON: Added standardized CEFR levels for clarity.
        # // REASON: Grouped skills into categories. This helps recruiters quickly scan for relevant expertise.
        # // Added new keywords relevant to AI/ML Engineer roles.

# --- Custom Flowable for Skills ---

class SkillsFlowable(Flowable):
    """A custom flowable to draw categorized skills."""
    def __init__(self, skills_data):
        Flowable.__init__(self)
        self.skills = skills_data
        self.width = 0
        self.height = 0

    def wrap(self, availWidth, availHeight):
        self.width = availWidth
        x_cursor = 0
        y_cursor = 0
        line_height = 0.8 * cm

        for category, skills in self.skills.items():
            y_cursor += line_height
            for skill in skills:
                # Simple estimation for wrapping
                if x_cursor + len(skill) * 4 > self.width:
                    x_cursor = 0
                    y_cursor += line_height * 0.75
            y_cursor += line_height * 0.25 # Space after category
        self.height = y_cursor
        return self.width, self.height

    def draw(self):
        c = self.canv
        x_padding = 6
        y_padding = 4
        radius = 3
        h_spacing = 8
        v_spacing = 8

        x_cursor = 0
        y_cursor = self.height - (0.6 * cm) # Start from top
        line_height = 0.7 * cm

        for category, skills in self.skills.items():
            c.setFont(FONT_NAME_BOLD, 10)
            c.setFillColor(TEXT_COLOR)
            c.drawString(0, y_cursor + y_padding, category)
            y_cursor -= line_height

            c.setFont(FONT_NAME, 9)
            x_cursor = 0

            for skill in skills:
                text_width = c.stringWidth(skill, FONT_NAME, 9)
                item_width = text_width + 2 * x_padding

                if x_cursor + item_width > self.width:
                    x_cursor = 0
                    y_cursor -= line_height

                # Draw the skill tag
                c.setFillColor(SKILL_BG_COLOR)
                c.roundRect(x_cursor, y_cursor, item_width, line_height * 0.8, radius, stroke=0, fill=1)
                c.setFillColor(TEXT_COLOR)
                c.drawString(x_cursor + x_padding, y_cursor + y_padding, skill)
                x_cursor += item_width + h_spacing
            
            y_cursor -= (line_height * 1.25) # Space after category's skills are drawn
            
# --- Helper Functions & PDF Generation ---

def load_cv_data(filename="cv-data.json"):
    """Loads CV data from a JSON file."""
    if not os.path.exists(filename):
        print(f"Error: {filename} not found.")
        return None
    try:
        with open(filename, 'r', encoding='utf-8') as f:
            return json.load(f)
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON: {e}")
        return None

def download_placeholder_image(url="https://i.ibb.co/7z6bX4g/placeholder.jpg", filename=PLACEHOLDER_IMAGE_FILE):
    if not os.path.exists(filename):
        print(f"Downloading placeholder image to {filename}...")
        try:
            request.urlretrieve(url, filename)
        except Exception as e:
            print(f"Error downloading image: {e}, using a blank space instead.")
            return None
    return filename



def draw_section_title(story, title):
    """Adds a formatted section title to the story."""
    style = ParagraphStyle(
        name='SectionTitle', fontName=FONT_NAME_BOLD, fontSize=12,
        textColor=PRIMARY_COLOR, spaceBefore=0.4*cm, spaceAfter=0.2*cm,
        borderBottomWidth=1.5, borderBottomColor=PRIMARY_COLOR, borderBottomPadding=2,
    )
    story.append(Paragraph(title.upper(), style))

def create_cv_story(data):
    """Creates the main 'story' list of flowables for the document."""
    story = []
    
    # Add header content directly to the story
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import Image, Table, TableStyle
    from reportlab.lib import colors
    
    # Create a table for the header with two columns
    img_path = download_placeholder_image()
    img = Image(img_path, width=2.5*cm, height=2.5*cm) if img_path else None
    
    # Create name and title section
    name_style = ParagraphStyle('NameStyle', fontName=FONT_NAME_BOLD, fontSize=24, textColor=PRIMARY_COLOR, leading=28)
    title_style = ParagraphStyle('TitleStyle', fontName=FONT_NAME, fontSize=14, textColor=SECONDARY_COLOR, leading=18)
    
    name_title = [
        [Paragraph(data["name"], name_style)],
        [Paragraph(data["title"], title_style)],
    ]
    
    # Add contact information
    # Calculate available width for contact info
    # Page width - margins - image width - formatting buffer
    # 21cm - 4cm (margins) - 3cm (image) - 0.5cm (buffer) = 13.5cm
    available_width = (21 * cm) - (4 * cm) - (3 * cm) - (0.5 * cm) 
    
    contact_lines = []
    current_line = []
    current_line_width = 0
    separator = " • "
    separator_width = pdfmetrics.stringWidth(separator, FONT_NAME, 8)
    
    for key, value in data["contact"].items():
        # Use simple string for width calc, removing HTML tags
        text_content = f"{key}: {value}"
        item_width = pdfmetrics.stringWidth(text_content, FONT_NAME, 8)
        
        # Build the actual HTML item with non-breaking space
        html_item = f"<b>{key}:</b>&nbsp;{value}"
        
        # Check if item fits on current line
        if current_line and (current_line_width + separator_width + item_width > available_width):
             # Push current line and start new one
             contact_lines.append(separator.join(current_line))
             current_line = [html_item]
             current_line_width = item_width
        else:
             if current_line:
                 current_line_width += separator_width
             current_line.append(html_item)
             current_line_width += item_width
             
    # Append any remaining items
    if current_line:
        contact_lines.append(separator.join(current_line))
        
    contact_info = "<br/>".join(contact_lines)
    contact_style = ParagraphStyle('contact', fontName=FONT_NAME, fontSize=8, textColor=SECONDARY_COLOR, leading=10)
    
    name_title.append([Paragraph(contact_info, contact_style)])
    
    # Create header table with no padding
    header_table = Table([
        [
            Table(name_title, colWidths=['*'], style=[
                ('LEFTPADDING', (0, 0), (-1, -1), 0),
                ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
                ('TOPPADDING', (0, 0), (-1, -1), 0),
            ]),
            img
        ]
    ], colWidths=['*', 3*cm])
    
    header_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
    ]))
    
    story.append(header_table)
    
    # Add a line separator with minimal spacing
    story.append(Spacer(1, 0.2 * cm))
    story.append(Paragraph("<hr/>", getSampleStyleSheet()['Normal']))
    story.append(Spacer(1, 0.1 * cm))
    
    # --- STYLES ---
    body_style = ParagraphStyle('Body', fontName=FONT_NAME, fontSize=10, textColor=TEXT_COLOR, leading=14, spaceAfter=6)
    job_title_style = ParagraphStyle('JobTitle', fontName=FONT_NAME_BOLD, fontSize=11, textColor=TEXT_COLOR, spaceAfter=0)
    company_style = ParagraphStyle('Company', fontName=FONT_NAME, fontSize=10, textColor=SECONDARY_COLOR, spaceAfter=2)
    date_style = ParagraphStyle('Date', fontName=FONT_NAME_ITALIC, fontSize=9, textColor=SECONDARY_COLOR, spaceAfter=4)
    bullet_style = ParagraphStyle('Bullet', parent=body_style, leftIndent=0.5*cm, firstLineIndent=-0.2*cm, spaceAfter=2)
    lang_style = ParagraphStyle('Lang', fontName=FONT_NAME, fontSize=10, textColor=TEXT_COLOR, spaceAfter=2)

    # --- SUMMARY ---
    draw_section_title(story, "Summary")
    story.append(Paragraph(textwrap.dedent(data["summary"]), body_style))
    story.append(Spacer(1, 0.2 * cm))  # Add some space after summary

    # --- PUBLICATIONS ---
    draw_section_title(story, "Publications & Research")
    for pub in data["publications"]:
        story.append(Paragraph(f"<b>{pub['title']}</b>", body_style))
        story.append(Paragraph(f"<i>{pub['journal']}</i>", body_style))
        story.append(Paragraph(f"DOI: <link href='{pub['doi']}' color='blue'>{pub['doi']}</link>", body_style))
        story.append(Spacer(1, 0.2 * cm))  # Reduced space between publications

    # --- EXPERIENCE ---
    draw_section_title(story, "Experience")
    for job in data["experience"]:
        story.append(Paragraph(job["title"], job_title_style))
        story.append(Paragraph(job["company"], company_style))
        story.append(Paragraph(job["date"], date_style))
        for point in job["description"]:
            story.append(Paragraph(f"• {point}", bullet_style))
        story.append(Spacer(1, 0.2 * cm))  # Reduced space between jobs

    # --- PROJECTS ---
    draw_section_title(story, "Projects")
    for proj in data["projects"]:
        story.append(Paragraph(proj["name"], job_title_style))
        story.append(Paragraph(proj["date"], date_style))
        for point in proj["description"]:
            story.append(Paragraph(f"• {point}", bullet_style))
        story.append(Spacer(1, 0.2 * cm))  # Reduced space between projects

    # --- SKILLS ---
    draw_section_title(story, "Technical Skills")
    story.append(SkillsFlowable(data["skills"]))
    story.append(Spacer(1, 4 * cm))  # Reduced space after skills

    # --- EDUCATION, AWARDS, LANGUAGES ---
    draw_section_title(story, "Education & Qualifications")
    for edu in data["education"]:
        story.append(Paragraph(f"<b>{edu['degree']}</b>, <i>{edu['institution']}</i> - {edu['date']}", body_style))

    story.append(Spacer(1, 0.2 * cm))  # Reduced space before awards
    story.append(Paragraph("<b>Awards</b>", company_style))
    for award in data["awards"]:
         story.append(Paragraph(" • " + award, body_style))
    
    story.append(Spacer(1, 0.2 * cm))  # Reduced space before languages
    story.append(Paragraph("<b>Languages</b>", company_style))
    for lang in data["languages"]:
         story.append(Paragraph(f"• <b>{lang['name']}:</b> {lang['label']}", lang_style))
    
    return story

def build_pdf(filename, cv_data):
    """Builds the final PDF document."""
    doc = BaseDocTemplate(
        filename, 
        pagesize=A4, 
        leftMargin=2*cm, 
        rightMargin=2*cm, 
        topMargin=2*cm,  # Reduced since header is now part of the story
        bottomMargin=2*cm
    )
    
    # Create a simple frame that uses the full page
    main_frame = Frame(
        doc.leftMargin,
        doc.bottomMargin,
        doc.width,
        doc.height,
        leftPadding=0,
        bottomPadding=0,
        rightPadding=0,
        topPadding=0,
        id='main_frame'
    )
    
    template = PageTemplate(id='main_template', frames=[main_frame])
    doc.addPageTemplates([template])

    # Create the story (which now includes the header)
    story = create_cv_story(cv_data)
    
    print(f"Generating optimized CV: {filename}...")
    doc.build(story)
    print("✅ CV successfully generated!")

# --- Main Execution ---
if __name__ == "__main__":
    cv_data = load_cv_data()
    if cv_data:
        # Generate filename from name provided in json
        safe_name = cv_data["name"].replace(" ", "")
        pdf_filename = f"{safe_name}CV.pdf"
        
        build_pdf(pdf_filename, cv_data)