# Chethan G T — Portfolio (Django)

A single-page portfolio site built with Django, vanilla JS and three.js.
Theme: a "live HUD" / race-telemetry dashboard — corner-bracket targeting
frames, mono coordinate readouts, and a mouse-reactive 3D node network in
the hero — mirroring the real-time systems (Unreal Engine racer, IoT
dashboards) in the projects section.

## What's inside

```
chethan_portfolio/
├── manage.py
├── portfolio_project/        # Django project (settings, urls)
├── portfolio/                 # the app
│   ├── views.py                # all page content (name, projects, skills…) lives here
│   ├── models.py                # ContactMessage (stores form submissions)
│   ├── admin.py                  # view submissions at /admin/
│   ├── templates/portfolio/index.html
│   └── static/portfolio/
│       ├── css/style.css
│       ├── js/main.js            # three.js hero, tilt, scroll reveal, contact form
│       └── images/profile.jpg
└── media/resume/Chethan_GT_Resume.pdf   # the "Download resume" button links here
```

## Run it locally

```bash
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install django

cd chethan_portfolio
python manage.py migrate
python manage.py createsuperuser  # optional, to view contact form messages at /admin/
python manage.py runserver
```

Open **http://127.0.0.1:8000/**.

## Where to edit content

Everything text-based (name, tagline, projects, skills, education,
certifications, stats) lives in **`portfolio/views.py`** as plain Python
dictionaries — no template digging required. Update a value there and
refresh the page.

Things to fill in before you publish:
- **LinkedIn / GitHub URLs** — currently `"#"` placeholders in the
  `PROFILE` dict in `views.py`.
- **Profile photo** — swap `portfolio/static/portfolio/images/profile.jpg`.
- **Resume PDF** — swap `media/resume/Chethan_GT_Resume.pdf` (keep the
  filename, or update `PROFILE["resume_url"]` in `views.py`).

## Contact form

The form on the page POSTs to `/contact/` via `fetch()` and saves each
message as a `ContactMessage` row (see `portfolio/models.py`). No email
is sent automatically — read submissions in the Django admin
(`/admin/`) after creating a superuser, or wire up `django.core.mail`
in `portfolio/views.py::contact_submit` if you want email notifications.

## Deploying (e.g. to Fiverr as a live link)

1. Set `DEBUG = False` and a real `ALLOWED_HOSTS` in
   `portfolio_project/settings.py`.
2. Set a fresh `SECRET_KEY` (use an environment variable, don't commit it).
3. Run `python manage.py collectstatic` and serve `staticfiles/` +
   `media/` from your host (e.g. via WhiteNoise, Nginx, or your PaaS's
   static file handling).
4. Any small host works well for this (Railway, Render, PythonAnywhere,
   a VPS with gunicorn + Nginx).

## Notes on the design

- **Palette**: near-black void background, circuit-teal (`#22e6c0`) as
  the primary accent, telemetry-amber (`#ff8a3d`) as a secondary highlight.
- **Type**: Space Grotesk (display), Inter (body), JetBrains Mono
  (labels, stats, HUD readouts).
- **Motion**: respects `prefers-reduced-motion` — the three.js scene,
  scroll reveals and cursor dot all fall back to static states.
- The three.js hero and card-tilt effects are vanilla, no build step —
  everything runs off `<script>` tags, so it stays easy to host or hand
  off to a client without a Node toolchain.
