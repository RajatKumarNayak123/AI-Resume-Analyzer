import re
import nltk
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('punkt_tab', quiet=True)
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

ROLE_KEYWORDS = {
    "Full-Stack Developer": [
        "react", "javascript", "html", "css", "node", "spring boot", "java",
        "rest api", "mysql", "git", "github", "jwt", "backend", "frontend",
        "next.js", "typescript", "mongodb", "docker", "api", "mvc"
    ],
    "AI/ML Engineer": [
        "python", "machine learning", "scikit-learn", "numpy", "pandas",
        "tensorflow", "pytorch", "data preprocessing", "model", "nlp",
        "deep learning", "neural network", "regression", "classification",
        "ai", "ml", "data science", "feature engineering", "jupyter"
    ]
}

ATS_POWER_WORDS = [
    "developed", "built", "implemented", "designed", "created", "optimized",
    "integrated", "deployed", "managed", "improved", "automated", "architected"
]

def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    tokens = word_tokenize(text)
    stop_words = set(stopwords.words('english'))
    tokens = [t for t in tokens if t not in stop_words and len(t) > 1]
    return ' '.join(tokens)

def extract_keywords_found(resume_text, keyword_list):
    text_lower = resume_text.lower()
    found = [kw for kw in keyword_list if kw.lower() in text_lower]
    missing = [kw for kw in keyword_list if kw.lower() not in text_lower]
    return found, missing

def compute_tfidf_score(resume_text, role_keywords):
    ideal_profile = ' '.join(role_keywords)
    vectorizer = TfidfVectorizer()
    try:
        tfidf_matrix = vectorizer.fit_transform([clean_text(resume_text), clean_text(ideal_profile)])
        score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        return round(float(score) * 100, 1)
    except:
        return 0.0

def count_power_words(resume_text):
    text_lower = resume_text.lower()
    found = [w for w in ATS_POWER_WORDS if w in text_lower]
    return found

def check_sections(resume_text):
    text_lower = resume_text.lower()
    sections = {
        "Contact Info":  any(x in text_lower for x in ["email", "phone", "linkedin", "github"]),
        "Summary":       any(x in text_lower for x in ["summary", "objective", "profile", "about"]),
        "Skills":        any(x in text_lower for x in ["skills", "technologies", "tech stack"]),
        "Experience":    any(x in text_lower for x in ["experience", "work", "employment", "internship"]),
        "Projects":      any(x in text_lower for x in ["project", "built", "developed"]),
        "Education":     any(x in text_lower for x in ["education", "degree", "university", "college", "b.tech", "btech"]),
        "Certifications": any(x in text_lower for x in ["certification", "certificate", "bootcamp", "training"]),
    }
    return sections

def analyze_resume(resume_text, target_role="Full-Stack Developer"):
    results = {}

    sections = check_sections(resume_text)
    section_score = round(sum(sections.values()) / len(sections) * 100)
    results["sections"] = {"status": sections, "score": section_score}

    role_kws = ROLE_KEYWORDS.get(target_role, ROLE_KEYWORDS["Full-Stack Developer"])
    found_kws, missing_kws = extract_keywords_found(resume_text, role_kws)
    keyword_score = round(len(found_kws) / len(role_kws) * 100)
    results["keywords"] = {
        "found": found_kws,
        "missing": missing_kws[:8],
        "score": keyword_score
    }

    tfidf_score = compute_tfidf_score(resume_text, role_kws)
    results["tfidf_score"] = tfidf_score

    power_words = count_power_words(resume_text)
    power_score = min(round(len(power_words) / 6 * 100), 100)
    results["power_words"] = {"found": power_words, "score": power_score}

    word_count = len(resume_text.split())
    if word_count < 200:
        length_feedback = "Too short — add more detail to projects and experience."
        length_score = 40
    elif word_count > 700:
        length_feedback = "Too long — trim to keep it to 1 page."
        length_score = 60
    else:
        length_feedback = "Good length!"
        length_score = 100
    results["length"] = {"word_count": word_count, "feedback": length_feedback, "score": length_score}

    overall = round(
        section_score  * 0.25 +
        keyword_score  * 0.35 +
        tfidf_score    * 0.20 +
        power_score    * 0.10 +
        length_score   * 0.10
    )
    results["overall_score"] = overall

    suggestions = []
    if missing_kws:
        suggestions.append(f"Add these missing keywords: {', '.join(missing_kws[:5])}")
    if power_score < 60:
        suggestions.append("Use more action verbs: built, developed, implemented, optimized, integrated")
    if not sections["Summary"]:
        suggestions.append("Add a Professional Summary section at the top")
    if not sections["Projects"]:
        suggestions.append("Add a Projects section with tech stack details")
    if word_count < 250:
        suggestions.append("Expand your bullet points with more detail and impact")
    if tfidf_score < 20:
        suggestions.append(f"Your resume needs more {target_role} specific terminology")

    results["suggestions"] = suggestions
    results["target_role"] = target_role

    return results


def match_with_jd(resume_text, jd_text):
    """Compare resume with a specific Job Description using TF-IDF"""
    vectorizer = TfidfVectorizer()
    try:
        tfidf_matrix = vectorizer.fit_transform([
            clean_text(resume_text),
            clean_text(jd_text)
        ])
        score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        match_score = round(float(score) * 100, 1)

        # Find common keywords
        jd_words = set(clean_text(jd_text).split())
        resume_words = set(clean_text(resume_text).split())
        common = list(jd_words & resume_words)
        missing = list(jd_words - resume_words)

        # Filter meaningful words only
        common = [w for w in common if len(w) > 3][:12]
        missing = [w for w in missing if len(w) > 3][:10]

        return {
            "match_score": match_score,
            "common_keywords": common,
            "missing_keywords": missing,
            "verdict": "Strong Match! 🎉" if match_score >= 40 else
                      "Moderate Match ⚠️" if match_score >= 20 else
                      "Weak Match ❌ — Tailor your resume!"
        }
    except:
        return {"match_score": 0, "common_keywords": [], "missing_keywords": [], "verdict": "Error"}