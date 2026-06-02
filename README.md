# 🤖 AI Resume Analyzer

> An AI-powered resume analyzer that scores your resume against job roles using **Machine Learning (TF-IDF + Cosine Similarity)**, **NLP keyword extraction**, and **ATS scoring** — built with Python, Flask, NLTK, scikit-learn, and React.js.

![Home Screen](screenshots/screenshot-home.png)

---

## 🚀 Live Features

| Feature | Description |
|---|---|
| 📄 **PDF Upload** | Drag & drop or browse your resume PDF |
| 🎯 **ATS Score** | Overall score out of 100 with detailed breakdown |
| 🔑 **Keyword Analysis** | Found vs missing keywords for your target role |
| 🤖 **TF-IDF ML Scoring** | Cosine similarity using scikit-learn |
| 📋 **Section Checklist** | Checks all important resume sections |
| 💡 **AI Suggestions** | Smart tips to improve your resume |
| 🎯 **JD Matcher** | Paste any Job Description and match your resume against it |
| 📥 **Download Report** | Save your full analysis as a text report |
| ☀️🌙 **Dark/Light Mode** | Toggle between themes |

---

## 📸 Screenshots

### 🏠 Home — Upload Resume
![Home](screenshots/screenshot-home.png)

### 🎯 ATS Score Result
![Score](screenshots/screenshot-score.png)

### 🔑 Keyword Analysis
![Keywords](screenshots/screenshot-keywords.png)

### 📋 JD Match
![JD Match](screenshots/screenshot-jd-match.png)

---

## 🧠 How the AI/ML Works

         Resume Text
              │
              ▼
┌─────────────────────────────┐
│     Text Preprocessing      │
│  (NLTK tokenization,        │
│   stopword removal,         │
│   regex cleaning)           │
└─────────────┬───────────────┘
              │
              ▼
┌─────────────────────────────┐
│    TF-IDF Vectorization     │
│  (scikit-learn)             │
│  Resume → vector            │
│  Ideal Profile → vector     │
└─────────────┬───────────────┘
              │
              ▼
┌─────────────────────────────┐
│    Cosine Similarity        │
│  Measures how close         │
│  resume is to ideal role    │
└─────────────┬───────────────┘
              │
              ▼
          ATS SCORE



### Scoring Formula (Weighted Average):
| Parameter | Weight |
|---|---|
| Keyword Match | 35% |
| Section Structure | 25% |
| TF-IDF Similarity | 20% |
| Action Words | 10% |
| Resume Length | 10% |

---


## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Python, Flask, Flask-CORS |
| **AI / ML** | scikit-learn (TF-IDF, Cosine Similarity) |
| **NLP** | NLTK (Tokenization, Stopwords, Keyword Extraction) |
| **PDF Parsing** | PyPDF2 |
| **Frontend** | React.js, Vite |
| **Styling** | Pure CSS with Dark/Light Mode |

---


## ⚙️ Run Locally

### Prerequisites
- Python 3.8+
- Node.js 16+

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```
Backend runs on: `http://localhost:5000`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:5173`

---

## 📁 Project Structure
resume-analyzer/
├── backend/
│   ├── app.py              # Flask API endpoints
│   ├── analyzer.py         # AI/ML engine (TF-IDF, NLP, scoring)
│   └── requirements.txt    # Python dependencies
├── frontend/
│   └── src/
│       ├── App.jsx         # Main React component
│       └── index.css       # Styling with dark/light mode
├── screenshots/            # Project screenshots
└── README.md

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/analyze` | Analyze resume — returns full ATS score |
| POST | `/match-jd` | Match resume against a Job Description |
| GET | `/health` | Check if server is running |

---

## 👨‍💻 About

Built by **Rajat Kumar Nayak** — Full-Stack Developer & AI/ML Enthusiast

- 🔗 GitHub: [github.com/RajatKumarNayak123](https://github.com/RajatKumarNayak123)
- 💼 LinkedIn: [linkedin.com/in/rajat-kumar-nayak-2a3a89220](https://linkedin.com/in/rajat-kumar-nayak-2a3a89220)

---

⭐ **If you found this useful, please star this repository!**
