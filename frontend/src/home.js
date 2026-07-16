import { useState, useEffect, useRef } from "react";
import React from "react";
import logo from "./logo.PNG";
import bgImage from "./bg.png";

const axios = require("axios").default;

// ── Cure database for all 15 classes ─────────────────────────────
const CURES = {
  Pepper__bell___Bacterial_spot: {
    title: "Bacterial Spot (Pepper Bell)",
    steps: [
      "Remove and destroy all infected plant parts immediately.",
      "Apply copper-based bactericides (e.g. Kocide 3000) every 7–10 days.",
      "Avoid overhead irrigation — use drip watering instead.",
      "Rotate crops — avoid planting pepper in the same spot for 2+ years.",
      "Use certified disease-free seeds next season.",
    ],
  },
  Pepper__bell___healthy: null,
  Potato___Early_blight: {
    title: "Early Blight (Potato)",
    steps: [
      "Apply fungicides like Chlorothalonil or Mancozeb at first sign.",
      "Remove and destroy infected lower leaves regularly.",
      "Ensure adequate nitrogen fertilization to boost plant vigor.",
      "Water early in the day so foliage dries before night.",
      "Practice 3-year crop rotation with non-host plants.",
    ],
  },
  Potato___Late_blight: {
    title: "Late Blight (Potato)",
    steps: [
      "Apply systemic fungicides (e.g. Metalaxyl, Cymoxanil) immediately.",
      "Destroy infected plant debris — do NOT compost.",
      "Hill up soil around potato stems to protect tubers.",
      "Harvest tubers promptly once vines die down.",
      "Use certified blight-resistant potato varieties next season.",
    ],
  },
  Potato___healthy: null,
  Tomato_Bacterial_spot: {
    title: "Bacterial Spot (Tomato)",
    steps: [
      "Spray copper-based bactericides combined with Mancozeb weekly.",
      "Remove heavily infected leaves and dispose of them away from field.",
      "Avoid working with plants when foliage is wet.",
      "Disinfect tools with 10% bleach solution between plants.",
      "Use resistant varieties and certified seeds for next planting.",
    ],
  },
  Tomato_Early_blight: {
    title: "Early Blight (Tomato)",
    steps: [
      "Apply Chlorothalonil or copper-based fungicide every 7–10 days.",
      "Prune lower leaves to improve air circulation.",
      "Mulch around base to reduce soil splash on leaves.",
      "Maintain consistent watering to avoid plant stress.",
      "Rotate crops each season to break disease cycle.",
    ],
  },
  Tomato_Late_blight: {
    title: "Late Blight (Tomato)",
    steps: [
      "Apply Metalaxyl or Cymoxanil-based fungicide immediately.",
      "Remove and bag all infected plant material.",
      "Stop overhead watering — switch to drip irrigation.",
      "Space plants to ensure good air circulation.",
      "Grow blight-resistant varieties like Mountain Magic or Defiant.",
    ],
  },
  Tomato_Leaf_Mold: {
    title: "Leaf Mold (Tomato)",
    steps: [
      "Reduce humidity — improve ventilation in greenhouses.",
      "Apply fungicides such as Chlorothalonil or Copper hydroxide.",
      "Remove and discard infected leaves promptly.",
      "Avoid wetting foliage during irrigation.",
      "Use mold-resistant tomato varieties for future crops.",
    ],
  },
  Tomato_Septoria_leaf_spot: {
    title: "Septoria Leaf Spot (Tomato)",
    steps: [
      "Apply Mancozeb or Chlorothalonil fungicide at first symptoms.",
      "Remove infected leaves from the bottom of the plant upward.",
      "Mulch soil surface to prevent spore splash from soil.",
      "Avoid overhead watering and crowded planting.",
      "Rotate crops every 3 years and use disease-free transplants.",
    ],
  },
  Tomato_Spider_mites_Two_spotted_spider_mite: {
    title: "Spider Mites (Tomato)",
    steps: [
      "Spray plants with a strong jet of water to knock off mites.",
      "Apply insecticidal soap or Neem oil every 5–7 days.",
      "Introduce natural predators like Phytoseiulus persimilis.",
      "Avoid excess nitrogen fertilizer which promotes mite breeding.",
      "Keep plants well-watered — drought stress worsens infestations.",
    ],
  },
  Tomato__Target_Spot: {
    title: "Target Spot (Tomato)",
    steps: [
      "Apply fungicides containing Boscalid or Pyraclostrobin.",
      "Remove infected leaves and destroy them immediately.",
      "Improve plant spacing for better air flow.",
      "Avoid excessive leaf wetness during irrigation.",
      "Monitor crop regularly and apply treatments preventively.",
    ],
  },
  Tomato__Tomato_YellowLeaf__Curl_Virus: {
    title: "Yellow Leaf Curl Virus (Tomato)",
    steps: [
      "There is NO cure — remove and destroy infected plants immediately.",
      "Control whitefly vectors with insecticides (e.g. Imidacloprid).",
      "Use reflective silver mulch to repel whiteflies.",
      "Install insect-proof nets over young transplants.",
      "Plant virus-resistant varieties (e.g. TY varieties) next season.",
    ],
  },
  Tomato__Tomato_mosaic_virus: {
    title: "Mosaic Virus (Tomato)",
    steps: [
      "Remove and destroy all infected plants — no cure exists.",
      "Disinfect hands, tools, and equipment with soap before handling plants.",
      "Control aphid and insect vectors with appropriate pesticides.",
      "Do NOT smoke near plants — tobacco can carry the virus.",
      "Use TMV-resistant tomato varieties in future plantings.",
    ],
  },
  Tomato_healthy: null,
};

export const ImageUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview]           = useState(null);
  const [data, setData]                 = useState(null);
  const [isLoading, setIsLoading]       = useState(false);
  const [isDragging, setIsDragging]     = useState(false);
  const fileInputRef = useRef(null);

  // ── Helpers ───────────────────────────────────────────────────
  const isHealthy  = (c) => c && c.toLowerCase().includes("healthy");
  const formatName = (raw) => raw ? raw.replace(/_/g, " ").trim() : "";
  const confidence = data ? (parseFloat(data.confidence) * 100).toFixed(1) : 0;

  // ── Send file to API ──────────────────────────────────────────
  const sendFile = async (file) => {
    if (!file) return;
    setIsLoading(true);
    setData(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await axios({ method: "post", url: process.env.REACT_APP_API_URL, data: fd });
      if (res.status === 200) setData(res.data);
    } catch (err) {
      console.error("Prediction error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Effects ───────────────────────────────────────────────────
  useEffect(() => {
    if (!selectedFile) { setPreview(null); return; }
    const url = URL.createObjectURL(selectedFile);
    setPreview(url);
    sendFile(selectedFile);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]); // eslint-disable-line

  // ── Handlers ──────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) { setSelectedFile(f); setData(null); }
  };

  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = ()  => setIsDragging(false);
  const handleDrop      = (e) => {
    e.preventDefault(); setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) { setSelectedFile(f); setData(null); }
  };

  const handleClear = () => {
    setSelectedFile(null); setPreview(null);
    setData(null); setIsLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Render ────────────────────────────────────────────────────
  return (
    <div
      className="app-bg"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >

      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="navbar-left">
          <img src={logo} alt="CROPDOC Logo" className="navbar-logo-img" />
          <div className="navbar-text">
            <span className="brand">
              <span className="green">CROP</span>
              <span className="gold">DOC</span>
            </span>
            <span className="sub">Crop Disease Classifier</span>
          </div>
        </div>
        <span className="navbar-badge">Live · AI Model</span>
      </nav>

      {/* ── Main Content ── */}
      <main className="main-content">

        {/* Hero */}
        <div className="hero">
          <div className="hero-eyebrow">🌾 Powered by Deep Learning</div>
          <h1>
            Diagnose your crops<br />
            <span className="g">before it's too late.</span>
          </h1>
          <p>
            Drop a leaf photo — our AI model instantly identifies disease, gives
            you a confidence score, and helps you take action faster.
          </p>
        </div>

        {/* Glass Card */}
        <div className="glass-card">
          <div className="card-accent-bar" />

          {/* — Upload zone (no image yet) — */}
          {!preview && (
            <label
              htmlFor="leaf-upload"
              className={`upload-zone${isDragging ? " dragging" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                id="leaf-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                ref={fileInputRef}
              />
              <div className="upload-icon">🍃</div>
              <div className="upload-text">
                <h3>Drop your leaf image here</h3>
                <p>or <span className="browse">browse files</span></p>
                <div className="upload-formats">
                  <span className="fmt-tag">PNG</span>
                  <span className="fmt-tag">JPG</span>
                  <span className="fmt-tag">WEBP</span>
                  <span className="fmt-tag">Up to 10MB</span>
                </div>
              </div>
            </label>
          )}

          {/* — Image Preview — */}
          {preview && (
            <div className="preview-wrap">
              <img src={preview} alt="Uploaded leaf" className="preview-img" />
              <div className="preview-gradient" />
              <button
                id="clear-button"
                className="clear-btn"
                onClick={handleClear}
                aria-label="Clear image"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Clear
              </button>
            </div>
          )}

          {/* — Analyzing spinner — */}
          {isLoading && (
            <div className="loading-wrap">
              <div className="spinner" />
              <p>Analyzing your leaf image...</p>
            </div>
          )}

          {/* — Results — */}
          {data && !isLoading && (() => {
            const cure = CURES[data.class];
            return (
              <div className="result-wrap">

                {/* Status + Disease name */}
                <div>
                  <div className="result-section-label">Diagnosis</div>
                  <span className={`status-badge ${isHealthy(data.class) ? "healthy" : "diseased"}`}>
                    {isHealthy(data.class) ? "✅ Healthy Plant" : "⚠️ Disease Detected"}
                  </span>
                  <div className="disease-name">{formatName(data.class)}</div>
                </div>

                {/* Confidence bar */}
                <div>
                  <div className="conf-header">
                    <span className="result-section-label" style={{ marginBottom: 0 }}>Confidence</span>
                    <span className="conf-pct">{confidence}%</span>
                  </div>
                  <div className="conf-bar-bg">
                    <div className="conf-bar-fill" style={{ width: `${confidence}%` }} />
                  </div>
                </div>

                {/* Cure / Treatment */}
                {cure ? (
                  <div className="cure-wrap">
                    <div className="cure-header">
                      <span className="cure-icon"></span>
                      <span className="cure-title">Recommended Treatment</span>
                    </div>
                    <ol className="cure-steps">
                      {cure.steps.map((step, i) => (
                        <li key={i} className="cure-step">
                          <span className="step-num">{i + 1}</span>
                          <span className="step-text">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : (
                  <div className="healthy-msg">
                    <span>🌱</span>
                    <span>Your plant looks healthy! Keep up the good care.</span>
                  </div>
                )}

                
                
              </div>
            );
          })()}
        </div>

        {/* Supported Plants */}
        <div className="chips-row">
          {[" Pepper Bell", " Potato", " Tomato"].map((p) => (
            <div className="chip" key={p}>{p}</div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="page-footer">
        Built with  by <span>PATRICK</span> · CROPDOC Since 2026
      </footer>
    </div>
  );
};
