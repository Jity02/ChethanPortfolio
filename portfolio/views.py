import hashlib
import json
from pathlib import Path

from django.conf import settings
from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_POST

from .models import ContactMessage


def _compute_asset_version():
    """Return a short hash of portfolio CSS/JS so mobile/CDN caches bust on deploy."""
    h = hashlib.sha1()
    static_dir = Path(settings.BASE_DIR) / "portfolio" / "static" / "portfolio"
    for rel in ("css/style.css", "js/main.js"):
        p = static_dir / rel
        if p.is_file():
            h.update(p.read_bytes())
    digest = h.hexdigest()[:8]
    return digest or "20261213"


ASSET_VERSION = _compute_asset_version()

PROFILE = {
    "name": "Chethan G T",
    "role": "Python Developer · Django Developer · Full Stack Developer",
    "tagline": "I build full-stack Python & Django web applications, real-time IoT dashboards, and AI-ready data pipelines.",
    "location": "Chitradurga, Karnataka, India",
    "email": "chethangt04@gmail.com",
    "phone": "+91 8660522959",
    "linkedin": "https://www.linkedin.com/in/chethan-g-t-b94b132a8",
    "github": "https://github.com/Jity02",
    "portfolio": "https://chethangt.pythonanywhere.com",
    "resume_url": "/media/resume/Chethan_GT_Resume.pdf",
    "summary": (
        "Computer Science and Engineering graduate (2026) with hands-on experience in Python, Django and "
        "full-stack web development, alongside professional experience in AI data quality and annotation. "
        "Skilled in building web applications, database integration and testing, with strong problem-solving abilities."
    ),
}

EXPERIENCE = [
    {
        "role": "Data Quality Analyst",
        "org": "Human Archive Technologies Private Limited",
        "location": "Bengaluru, Karnataka",
        "start": "03 Aug 2026",
        "end": "01 Dec 2026",
        "points": [
            "Performed quality checks on datasets, annotations and metadata used as AI training data.",
            "Validated annotated data for accuracy and consistency against project-specific requirements.",
        ],
    },
    {
        "role": "Software Development Intern",
        "org": "Apsis Solutions",
        "location": "Bengaluru, Karnataka",
        "start": "01 Feb 2026",
        "end": "06 May 2026",
        "points": [
            "Built features for real-world projects using Python, Django and MySQL, with HTML, CSS and JavaScript frontends.",
            "Performed manual testing to verify application functionality and report defects.",
            "Gained hands-on exposure to Raspberry Pi hardware and Unreal Engine development under industry professionals.",
        ],
    },
]

PROJECTS = [
    {
        "id": "parking",
        "name": "Smart Parking System",
        "category": "Web Application · Embedded Systems",
        "summary": "Real-time parking availability powered by an embedded sensor network and low-latency web telemetry.",
        "details": [
            "Integrated a web app with a real-time embedded system, using MQTT and WebSockets for low-latency data transfer.",
            "Designed dynamic dashboards that display live parking-slot status without page refresh.",
        ],
        "stack": ["Web Application", "Embedded Systems", "MQTT", "WebSockets"],
    },
    {
        "id": "jobportal",
        "name": "Job Portal Web Application",
        "category": "Full-Stack · Python & Django",
        "summary": "End-to-end portal for job listings, user registration, and application management.",
        "details": [
            "Developed a full-stack portal for job listings, user registration and application management.",
            "Participated in requirements gathering, testing and documentation for smooth development and deployment.",
        ],
        "stack": ["Python", "Django", "HTML", "CSS", "JavaScript"],
    },
    {
        "id": "foodshare",
        "name": "Food Donation and Redistribution Platform",
        "category": "Full-Stack · React + Python (ML)",
        "summary": "Connects food donors with recipients for efficient food distribution.",
        "details": [
            "Developed a web application connecting food donors with recipients for efficient food distribution.",
            "Built responsive React interfaces and integrated Python-based ML models for data processing.",
        ],
        "stack": ["React", "HTML", "CSS", "JavaScript", "Python (ML)"],
    },
    {
        "id": "carrace",
        "name": "Car Race Game",
        "category": "Unreal Engine · 3D Physics",
        "summary": "Interactive 3D racing experience with realistic vehicle physics and multi-biome tracks.",
        "details": [
            "Built realistic vehicle physics: acceleration, braking, steering dynamics and multiple camera perspectives.",
            "Designed forest, snow, desert and city environments for varied gameplay scenarios.",
        ],
        "stack": ["Unreal Engine"],
    },
]

SKILLS = [
    {
        "group": "Programming Languages",
        "items": ["Python", "JavaScript", "C", "SQL"],
    },
    {
        "group": "Frameworks & Libraries",
        "items": ["Django", "React"],
    },
    {
        "group": "Frontend Technologies",
        "items": ["HTML", "CSS", "Responsive Web Design"],
    },
    {
        "group": "Databases",
        "items": ["MySQL"],
    },
    {
        "group": "Tools & Technologies",
        "items": ["Git", "Unreal Engine", "Raspberry Pi", "MQTT", "WebSockets"],
    },
    {
        "group": "Other Technical Skills",
        "items": ["Manual Testing", "Data Annotation", "Data Quality Assurance", "Requirement Gathering"],
    },
]

EDUCATION = [
    {
        "level": "Bachelor of Engineering – Computer Science and Engineering",
        "school": "SDM Institute of Technology, Ujire",
        "detail": "CGPA: 8.8/10",
        "year": "2022 – 2026",
    },
    {
        "level": "12th Grade – PUC",
        "school": "SRS PU College, Bel-Bang Road, Challakere, Chitradurga",
        "detail": "90.8%",
        "year": "2022",
    },
    {
        "level": "10th Grade – SSLC",
        "school": "J.M. Choudary English Medium High School",
        "detail": "93.8%",
        "year": "2020",
    },
]

CERTIFICATIONS = [
    {"name": "Web Development using Django", "org": "Apsis Solutions", "date": "May 2026"},
    {"name": "Blockchain", "org": "Infosys", "date": "Apr 2025"},
    {"name": "Database and SQL", "org": "Infosys", "date": "Jun 2024"},
    {"name": "Connect and Protect: Networks and Network Security", "org": "Google", "date": "Mar 2024"},
]

STATS = [
    {"value": "4", "label": "Featured projects"},
    {"value": "4", "label": "Certifications"},
    {"value": "8.8", "label": "B.E. CGPA (out of 10)"},
    {"value": "7+", "label": "Months industry experience"},
]


def home(request):
    context = {
        "profile": PROFILE,
        "experience": EXPERIENCE,
        "projects": PROJECTS,
        "skills": SKILLS,
        "education": EDUCATION,
        "certifications": CERTIFICATIONS,
        "stats": STATS,
        "asset_v": ASSET_VERSION,
    }
    return render(request, "portfolio/index.html", context)


@require_POST
def contact_submit(request):
    try:
        if request.content_type == "application/json":
            data = json.loads(request.body or "{}")
        else:
            data = request.POST

        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip()
        project_type = (data.get("project_type") or "").strip()
        message = (data.get("message") or "").strip()

        if not name or not email or not message:
            return JsonResponse(
                {"ok": False, "error": "Name, email and message are required."}, status=400
            )

        ContactMessage.objects.create(
            name=name, email=email, project_type=project_type, message=message
        )
        return JsonResponse({"ok": True, "detail": "Message received. I'll reply within a day."})
    except Exception:
        return JsonResponse({"ok": False, "error": "Something went wrong. Please try again."}, status=500)
