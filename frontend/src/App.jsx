import { useState, useRef } from "react"

const API = "http://localhost:5000"
const ROLES = ["Full-Stack Developer", "AI/ML Engineer"]

function scoreClass(s) {
  return s >= 70 ? "score-great" : s >= 45 ? "score-ok" : "score-low"
}
function barClass(s) {
  return s >= 70 ? "fill-green" : s >= 45 ? "fill-yellow" : "fill-red"
}

function ProgressBar({ label, score }) {
  return (
    <div className="progress-row">
      <div className="label">
        <span>{label}</span>
        <span style={{ color: score >= 70 ? "#22c55e" : score >= 45 ? "#f59e0b" : "#ef4444" }}>
          {score}%
        </span>
      </div>
      <div className="progress-bar">
        <div className={`progress-fill ${barClass(score)}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

export default function App() {
  const [role, setRole] = useState("Full-Stack Developer")
  const [file, setFile] = useState(null)
  const [text, setText] = useState("")
  const [jdText, setJdText] = useState("")
  const [result, setResult] = useState(null)
  const [jdResult, setJdResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [jdLoading, setJdLoading] = useState(false)
  const [error, setError] = useState("")
  const [dragging, setDragging] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const fileRef = useRef()
  const resumeDataRef = useRef({ file: null, text: "" })

  const handleFile = (f) => {
    if (f && f.type === "application/pdf") { setFile(f); setError(""); resumeDataRef.current.file = f }
    else setError("Please upload a PDF file.")
  }

  const analyze = async () => {
    if (!file && !text.trim()) { setError("Upload a PDF or paste your resume text."); return }
    setLoading(true); setError(""); setResult(null); setJdResult(null)
    resumeDataRef.current = { file, text }
    try {
      const fd = new FormData()
      fd.append("role", role)
      if (file) fd.append("resume", file)
      else fd.append("text", text)
      const res = await fetch(`${API}/analyze`, { method: "POST", body: fd })
      const data = await res.json()
      if (data.error) setError(data.error)
      else setResult(data)
    } catch {
      setError("Cannot connect to backend. Make sure Flask is running on port 5000.")
    }
    setLoading(false)
  }

  const matchJD = async () => {
    if (!jdText.trim()) { setError("Please paste a Job Description."); return }
    const { file: f, text: t } = resumeDataRef.current
    if (!f && !t.trim()) { setError("Please analyze your resume first!"); return }
    setJdLoading(true); setError("")
    try {
      const fd = new FormData()
      if (f) fd.append("resume", f)
      else fd.append("text", t)
      fd.append("jd_text", jdText)
      const res = await fetch(`${API}/match-jd`, { method: "POST", body: fd })
      const data = await res.json()
      if (data.error) setError(data.error)
      else setJdResult(data)
    } catch {
      setError("Cannot connect to backend.")
    }
    setJdLoading(false)
  }

  const downloadReport = () => {
    if (!result) return
    const lines = [
      "AI RESUME ANALYZER — REPORT",
      "============================",
      `Target Role: ${result.target_role}`,
      `Overall ATS Score: ${result.overall_score}/100`,
      "",
      "SCORE BREAKDOWN",
      `Keyword Match:        ${result.keywords.score}%`,
      `Section Structure:    ${result.sections.score}%`,
      `TF-IDF Similarity:    ${Math.round(result.tfidf_score)}%`,
      `Action Words:         ${result.power_words.score}%`,
      `Length:               ${result.length.score}%`,
      "",
      "KEYWORDS FOUND",
      result.keywords.found.join(", "),
      "",
      "MISSING KEYWORDS",
      result.keywords.missing.join(", "),
      "",
      "ACTION WORDS FOUND",
      result.power_words.found.join(", "),
      "",
      "SECTION CHECKLIST",
      ...Object.entries(result.sections.status).map(([s, ok]) => `${ok ? "✅" : "❌"} ${s}`),
      "",
      "AI SUGGESTIONS",
      ...result.suggestions.map((s, i) => `${i + 1}. ${s}`),
      "",
      ...(jdResult ? [
        "JOB DESCRIPTION MATCH",
        `Match Score: ${jdResult.match_score}%`,
        `Verdict: ${jdResult.verdict}`,
        `Common Keywords: ${jdResult.common_keywords.join(", ")}`,
        `Missing from JD: ${jdResult.missing_keywords.join(", ")}`,
      ] : []),
      "",
      `Generated on: ${new Date().toLocaleString()}`,
      "Built with Python · Flask · NLTK · TF-IDF · scikit-learn · React.js",
    ]
    const blob = new Blob([lines.join("\n")], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "resume_analysis_report.txt"
    a.click()
    URL.revokeObjectURL(url)
  }

  const bg = darkMode ? "#0f172a" : "#f1f5f9"
  const cardBg = darkMode ? "#1e293b" : "#ffffff"
  const border = darkMode ? "#334155" : "#e2e8f0"
  const textPrimary = darkMode ? "#e2e8f0" : "#1e293b"
  const textSecondary = darkMode ? "#94a3b8" : "#64748b"

  return (
    <div style={{ background: bg, minHeight: "100vh", color: textPrimary, fontFamily: "'Segoe UI', sans-serif", transition: "all 0.3s" }}>
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 20px" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: 700, background: "linear-gradient(135deg, #60a5fa, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 6 }}>
              🤖 AI Resume Analyzer
            </h1>
            <p style={{ color: textSecondary, fontSize: "0.95rem" }}>
              Built with Python · Flask · NLTK · TF-IDF · scikit-learn · React.js
            </p>
          </div>
          <button onClick={() => setDarkMode(!darkMode)}
            style={{ padding: "8px 16px", borderRadius: 20, border: `1.5px solid ${border}`, background: "transparent", color: textPrimary, cursor: "pointer", fontSize: "0.85rem" }}>
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* Input Card */}
        <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 28, marginBottom: 20 }}>
          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>Target Role</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            {ROLES.map(r => (
              <button key={r} onClick={() => setRole(r)}
                style={{ padding: "8px 18px", borderRadius: 20, border: role === r ? "1.5px solid #3b82f6" : `1.5px solid ${border}`, background: role === r ? "#3b82f6" : "transparent", color: role === r ? "#fff" : textSecondary, cursor: "pointer", fontSize: "0.85rem" }}>
                {r}
              </button>
            ))}
          </div>

          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>Upload Resume (PDF)</div>
          <div onClick={() => fileRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
            style={{ border: `2px dashed ${dragging ? "#3b82f6" : border}`, borderRadius: 12, padding: 40, textAlign: "center", cursor: "pointer", marginBottom: 16, background: dragging ? "#1e3a5f22" : "transparent" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>📄</div>
            {file ? <p style={{ color: "#60a5fa", fontWeight: 500 }}>✅ {file.name}</p>
              : <p style={{ color: textSecondary, fontSize: "0.9rem" }}>Drag & drop your PDF here, or click to browse</p>}
            <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
          </div>

          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>Or Paste Resume Text</div>
          <textarea value={text} onChange={e => { setText(e.target.value); resumeDataRef.current.text = e.target.value }}
            placeholder="Paste your resume text here..."
            style={{ width: "100%", background: darkMode ? "#0f172a" : "#f8fafc", border: `1.5px solid ${border}`, borderRadius: 10, color: textPrimary, padding: 14, fontSize: "0.88rem", resize: "vertical", minHeight: 120, outline: "none" }} />

          {error && <p style={{ color: "#f87171", marginTop: 10, fontSize: "0.88rem" }}>⚠️ {error}</p>}

          <button onClick={analyze} disabled={loading}
            style={{ width: "100%", padding: 14, background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", border: "none", borderRadius: 10, color: "white", fontSize: "1rem", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", marginTop: 16, opacity: loading ? 0.5 : 1 }}>
            {loading ? "Analyzing..." : "🔍 Analyze My Resume"}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 40, marginBottom: 20, textAlign: "center", color: "#60a5fa" }}>
            <div style={{ width: 40, height: 40, border: "3px solid #1e293b", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
            <p>Running AI analysis...</p>
            <p style={{ fontSize: "0.82rem", color: textSecondary, marginTop: 6 }}>TF-IDF scoring · Keyword extraction · NLP processing</p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <>
            {/* Overall Score */}
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 28, marginBottom: 20, textAlign: "center" }}>
              <div style={{ width: 110, height: 110, borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", fontWeight: 800, border: `5px solid ${result.overall_score >= 70 ? "#22c55e" : result.overall_score >= 45 ? "#f59e0b" : "#ef4444"}`, color: result.overall_score >= 70 ? "#22c55e" : result.overall_score >= 45 ? "#f59e0b" : "#ef4444", margin: "0 auto 20px" }}>
                <span>{result.overall_score}</span>
                <span style={{ fontSize: "0.8rem", fontWeight: 400 }}>/ 100</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 4 }}>
                {result.overall_score >= 70 ? "🎉 Great Resume!" : result.overall_score >= 45 ? "⚠️ Needs Improvement" : "❌ Needs Major Work"}
              </div>
              <div style={{ color: textSecondary, fontSize: "0.85rem" }}>
                ATS Score for <strong style={{ color: "#60a5fa" }}>{result.target_role}</strong>
              </div>

              {/* Download Button */}
              <button onClick={downloadReport}
                style={{ marginTop: 16, padding: "10px 24px", background: "transparent", border: "1.5px solid #22c55e", borderRadius: 20, color: "#22c55e", cursor: "pointer", fontSize: "0.88rem", fontWeight: 600 }}>
                📥 Download Report
              </button>
            </div>

            {/* Score Breakdown */}
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 28, marginBottom: 20 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>Score Breakdown</div>
              <ProgressBar label="Keyword Match" score={result.keywords.score} />
              <ProgressBar label="Section Structure" score={result.sections.score} />
              <ProgressBar label="TF-IDF Similarity (ML)" score={Math.round(result.tfidf_score)} />
              <ProgressBar label="Action Words" score={result.power_words.score} />
              <ProgressBar label="Length" score={result.length.score} />
            </div>

            {/* Keywords */}
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 28, marginBottom: 20 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>Keyword Analysis</div>
              <p style={{ fontSize: "0.85rem", color: textSecondary, marginBottom: 10 }}>Found {result.keywords.found.length} · Missing {result.keywords.missing.length}</p>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: "0.8rem", color: "#4ade80", marginBottom: 6 }}>✅ Found</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {result.keywords.found.map(k => <span key={k} style={{ padding: "4px 12px", borderRadius: 20, fontSize: "0.78rem", fontWeight: 500, background: "#14532d44", color: "#4ade80", border: "1px solid #16a34a44" }}>{k}</span>)}
                </div>
              </div>
              {result.keywords.missing.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.8rem", color: "#f87171", marginBottom: 6 }}>❌ Missing</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {result.keywords.missing.map(k => <span key={k} style={{ padding: "4px 12px", borderRadius: 20, fontSize: "0.78rem", fontWeight: 500, background: "#450a0a44", color: "#f87171", border: "1px solid #b91c1c44" }}>{k}</span>)}
                  </div>
                </div>
              )}
            </div>

            {/* Sections */}
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 28, marginBottom: 20 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>Section Checklist</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {Object.entries(result.sections.status).map(([sec, ok]) => (
                  <div key={sec} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem" }}>
                    <span>{ok ? "✅" : "❌"}</span>
                    <span style={{ color: ok ? textPrimary : textSecondary }}>{sec}</span>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: 12, fontSize: "0.82rem", color: textSecondary }}>Words: {result.length.word_count} · {result.length.feedback}</p>
            </div>

            {/* Suggestions */}
            {result.suggestions.length > 0 && (
              <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 28, marginBottom: 20 }}>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>AI Suggestions</div>
                {result.suggestions.map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", background: darkMode ? "#0f172a" : "#f8fafc", borderRadius: 10, padding: "12px 14px", marginBottom: 8, borderLeft: "3px solid #3b82f6", fontSize: "0.88rem", lineHeight: 1.5 }}>
                    <span>💡</span><span>{s}</span>
                  </div>
                ))}
              </div>
            )}

            {/* JD Match Section */}
            <div style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 16, padding: 28, marginBottom: 20 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>🎯 Job Description Match</div>
              <p style={{ fontSize: "0.85rem", color: textSecondary, marginBottom: 12 }}>Paste any job description to see how well your resume matches it!</p>
              <textarea value={jdText} onChange={e => setJdText(e.target.value)}
                placeholder="Paste the job description here..."
                style={{ width: "100%", background: darkMode ? "#0f172a" : "#f8fafc", border: `1.5px solid ${border}`, borderRadius: 10, color: textPrimary, padding: 14, fontSize: "0.88rem", resize: "vertical", minHeight: 120, outline: "none" }} />
              <button onClick={matchJD} disabled={jdLoading}
                style={{ width: "100%", padding: 12, background: "linear-gradient(135deg, #0ea5e9, #6366f1)", border: "none", borderRadius: 10, color: "white", fontSize: "0.95rem", fontWeight: 600, cursor: jdLoading ? "not-allowed" : "pointer", marginTop: 12, opacity: jdLoading ? 0.5 : 1 }}>
                {jdLoading ? "Matching..." : "🎯 Match with Job Description"}
              </button>

              {jdResult && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ textAlign: "center", marginBottom: 16 }}>
                    <div style={{ width: 90, height: 90, borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", fontWeight: 800, border: `4px solid ${jdResult.match_score >= 40 ? "#22c55e" : jdResult.match_score >= 20 ? "#f59e0b" : "#ef4444"}`, color: jdResult.match_score >= 40 ? "#22c55e" : jdResult.match_score >= 20 ? "#f59e0b" : "#ef4444", margin: "0 auto 10px" }}>
                      <span>{jdResult.match_score}%</span>
                    </div>
                    <div style={{ fontWeight: 700 }}>{jdResult.verdict}</div>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: "0.8rem", color: "#4ade80", marginBottom: 6 }}>✅ Matching Keywords</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                      {jdResult.common_keywords.map(k => <span key={k} style={{ padding: "4px 12px", borderRadius: 20, fontSize: "0.78rem", background: "#14532d44", color: "#4ade80", border: "1px solid #16a34a44" }}>{k}</span>)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#f87171", marginBottom: 6 }}>❌ Keywords to Add from JD</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                      {jdResult.missing_keywords.map(k => <span key={k} style={{ padding: "4px 12px", borderRadius: 20, fontSize: "0.78rem", background: "#450a0a44", color: "#f87171", border: "1px solid #b91c1c44" }}>{k}</span>)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}