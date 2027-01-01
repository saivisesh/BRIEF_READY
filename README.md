# BriefReady

Turn vague client project requests into structured, actionable project briefs — before development begins.

BriefReady helps freelancers and developers understand what a client actually wants, identify what is unclear or missing, and ask the right questions before writing a single line of code.

---

## What it does

Paste a client's project request. BriefReady analyses it using a two-stage AI pipeline and returns a structured brief containing:

- **Confirmed requirements** — what the client explicitly requested, with evidence quoted from their message
- **Unclear requirements** — expectations that are mentioned but lack enough detail to implement
- **Missing decisions** — important topics the client has not addressed at all
- **Deliverables checklist** — a practical list of outputs with confirmed or proposed status
- **Questions to ask the client** — prioritised clarification questions

Once you have collected the client's answers, submit them back to refine the brief. The analysis updates based on what was actually resolved.

---

## Main features

- Two-stage Gemini AI pipeline: extraction with certainty classification, then brief generation
- Python-side enforcement of confirmed, tentative, and unclear classifications — Gemini cannot override them
- Evidence validation: quoted evidence is verified against the original source text
- Unique statement IDs link deliverables back to their supporting requirements
- Inline brief editing: edit any field directly in the browser
- Copy brief to clipboard as formatted plain text
- Refine brief with client answers
- View original client request alongside the analysis

---

## Technologies

**Frontend**
- React 19
- Vite
- Plain CSS

**Backend**
- Python 3
- FastAPI
- Pydantic v2
- Google Gemini API (`google-genai`)
- python-dotenv
- Uvicorn

---

## Project structure

```
BriefReady/
├── backend/
│   ├── main.py              # FastAPI app, pipeline, Gemini calls
│   ├── requirements.txt     # Python dependencies
│   ├── .env.example         # Environment variable template
│   └── test_gemini.py       # Manual Gemini connectivity test
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main React component
│   │   ├── App.css          # Styles
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── public/
│   │   └── favicon.svg
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example         # Environment variable template
└── .gitignore
```

---

## Local setup

### Prerequisites

- Python 3.10 or later
- Node.js 18 or later
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

---

### Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Create your environment file
copy .env.example .env       # Windows
# cp .env.example .env       # macOS / Linux
```

Open `backend/.env` and set your Gemini API key:

```
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the backend:

```bash
uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`.

---

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create your environment file
copy .env.example .env       # Windows
# cp .env.example .env       # macOS / Linux
```

The default `frontend/.env` points to the local backend:

```
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Environment variables

| File | Variable | Description |
|------|----------|-------------|
| `backend/.env` | `GEMINI_API_KEY` | Your Google Gemini API key |
| `frontend/.env` | `VITE_API_URL` | Backend base URL (default: `http://127.0.0.1:8000`) |

Never commit `.env` files. They are excluded by `.gitignore`.

---

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/analyze` | Analyse a client project request |
| `POST` | `/refine` | Refine the brief using client answers |
