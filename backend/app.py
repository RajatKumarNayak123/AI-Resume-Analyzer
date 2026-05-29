from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
import io
from analyzer import analyze_resume

app = Flask(__name__)
CORS(app)

def extract_text_from_pdf(file_bytes):
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text

@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        role = request.form.get('role', 'Full-Stack Developer')

        if 'resume' in request.files:
            file = request.files['resume']
            resume_text = extract_text_from_pdf(file.read())
        elif 'text' in request.form:
            resume_text = request.form['text']
        else:
            return jsonify({"error": "No resume provided"}), 400

        if not resume_text.strip():
            return jsonify({"error": "Could not extract text from file"}), 400

        result = analyze_resume(resume_text, role)
        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "running"})


@app.route('/match-jd', methods=['POST'])
def match_jd():
    try:
        role = request.form.get('role', 'Full-Stack Developer')
        jd_text = request.form.get('jd_text', '')

        if 'resume' in request.files:
            file = request.files['resume']
            resume_text = extract_text_from_pdf(file.read())
        elif 'text' in request.form:
            resume_text = request.form['text']
        else:
            return jsonify({"error": "No resume provided"}), 400

        if not jd_text.strip():
            return jsonify({"error": "No job description provided"}), 400

        from analyzer import match_with_jd
        result = match_with_jd(resume_text, jd_text)
        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)