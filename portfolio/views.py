import json

from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_POST

from .models import ContactMessage

PROFILE = {
    "name": "Chethan G T",
    "role": "Full-Stack Developer & Unreal Engine Game Developer",
    "tagline": "I build fast, real-time web systems and playable game worlds — from Django backends to 3D driving physics.",
    "location": "Chitradurga, Karnataka, India",
    "email": "chethangt04@gmail.com",
    "phone": "+91 86605 22959",
    "linkedin": "#",
    "github": "#",
    "resume_url": "/media/resume/Chethan_GT_Resume.pdf",
    "summary": (
        "Software developer with hands-on experience across Python, Django, HTML, CSS, "
        "JavaScript, SQL and C. I ship scalable full-stack web applications and "
        "interactive Unreal Engine experiences, with a particular interest in "
        "real-time systems — from live IoT dashboards to responsive game physics. "
        "I learn new stacks quickly and work equally well solo or embedded in a team."
    ),
}

EXPERIENCE = [
    {
        "role": "Software Development Intern",
        "org": "Apsis Solutions",
        "location": "Bengaluru, Karnataka, India",
        "start": "Feb 2026",
        "end": "May 2026",
        "points": [
            "Worked across Django/Python, MySQL, frontend technologies, manual testing, "
            "Raspberry Pi and Unreal Engine on live production tasks.",
            "Paired directly with industry engineers to ship real-world features, "
            "trading feedback fast and iterating under deadline.",
        ],
    },
]

PROJECTS = [
    {
        "id": "weather",
        "name": "Weather Prediction Web App",
        "category": "Web · Python",
        "summary": "Real-time weather updates behind a clean, responsive interface.",
        "details": [
            "Built with Python to serve live weather data through a user-friendly UI.",
            "Responsive front end in HTML, CSS and JavaScript, tuned across devices.",
            "Version-controlled with Git for clean, collaborative iteration.",
        ],
        "stack": ["Python", "HTML", "CSS", "JavaScript", "Git"],
    },
    {
        "id": "foodshare",
        "name": "Food Donation & Redistribution Platform",
        "category": "Full-Stack · MERN + ML",
        "summary": "Connects donors with recipients for efficient, low-waste food distribution.",
        "details": [
            "Full MERN stack app paired with Python-based ML models for matching.",
            "Responsive React front end for donors, recipients and coordinators.",
            "Node.js + Express backend handling data processing and API integration.",
        ],
        "stack": ["React", "Node.js", "Express", "Python", "MongoDB"],
    },
    {
        "id": "jobportal",
        "name": "Job Portal Web Application",
        "category": "Full-Stack · Django",
        "summary": "Connects job seekers with employers through dynamic listings and applications.",
        "details": [
            "Full-stack build in Python and Django end to end.",
            "Dynamic job listings, registration and application management flows.",
            "Owned requirements gathering, testing and documentation.",
        ],
        "stack": ["Python", "Django", "SQL", "HTML/CSS"],
    },
    {
        "id": "ecommerce",
        "name": "E-Commerce Web Application",
        "category": "Full-Stack · Django",
        "summary": "Product browsing and order management with an admin control center.",
        "details": [
            "User authentication, cart, dynamic pricing and order tracking.",
            "Admin dashboard for inventory management and user administration.",
            "Built for clarity — every order status visible at a glance.",
        ],
        "stack": ["Python", "Django", "SQL", "JavaScript"],
    },
    {
        "id": "parking",
        "name": "Smart Parking System",
        "category": "IoT · Real-Time",
        "summary": "Live parking availability powered by an embedded sensor network.",
        "details": [
            "Real-time comms over MQTT and WebSockets between hardware and the web app.",
            "Dashboard reflects live slot status with zero page refresh.",
            "Bridges embedded hardware (Raspberry Pi) with a responsive web layer.",
        ],
        "stack": ["Raspberry Pi", "MQTT", "WebSockets", "JavaScript"],
    },
    {
        "id": "carrace",
        "name": "Car Race Game",
        "category": "Unreal Engine · Game Dev",
        "summary": "An interactive racer built around realistic vehicle physics.",
        "details": [
            "Acceleration, braking and steering dynamics tuned for feel, not just function.",
            "Multiple camera perspectives for a more cinematic driving experience.",
            "Forest, snow, desert and city environments for varied gameplay.",
        ],
        "stack": ["Unreal Engine", "C++/Blueprints", "3D Physics"],
    },
]

SKILLS = [
    {
        "group": "Languages & Frameworks",
        "items": ["Python", "Django", "JavaScript", "HTML", "CSS", "C", "React", "Node.js"],
    },
    {
        "group": "Systems & Tools",
        "items": ["MySQL", "Git", "Raspberry Pi", "MQTT", "WebSockets", "Unreal Engine"],
    },
    {
        "group": "Practice",
        "items": ["Problem Solving", "Requirement Gathering", "Manual Testing", "Deadline Adherence"],
    },
]

EDUCATION = [
    {
        "level": "Bachelor of Engineering — Computer Science & Engineering",
        "school": "SDM Institute of Technology, Ujire",
        "detail": "CGPA 8.8",
        "year": "2026",
    },
    {
        "level": "12th Grade (PCMC)",
        "school": "SRS PU College, Bel-Bang Road, Challakere, Chitradurga",
        "detail": "90.8%",
        "year": "2022",
    },
    {
        "level": "10th Grade",
        "school": "J.M. Choudary English Medium High School",
        "detail": "93.8%",
        "year": "2020",
    },
]

CERTIFICATIONS = [
    {"name": "Web Development using Django", "org": "Apsis Solutions", "date": "May 2026"},
    {"name": "Blockchain", "org": "Infosys", "date": "Apr 2025"},
    {"name": "Full Stack Development Using React JS", "org": "Codelab Systems", "date": "Oct 2024"},
    {"name": "The Complete Web Development Training Course", "org": "Infosys", "date": "Nov 2024"},
    {"name": "Database and SQL", "org": "Infosys", "date": "Jun 2024"},
    {"name": "Connect and Protect: Networks and Network Security", "org": "Google", "date": "Mar 2024"},
    {"name": "Play It Safe: Manage Security Risks", "org": "Google", "date": "Mar 2024"},
    {"name": "Foundations of Cybersecurity", "org": "Tata Consultancy Services", "date": "Jan 2024"},
]

STATS = [
    {"value": "6+", "label": "Shipped projects"},
    {"value": "8", "label": "Certifications"},
    {"value": "8.8", "label": "CGPA"},
    {"value": "3", "label": "Months live at Apsis Solutions"},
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
