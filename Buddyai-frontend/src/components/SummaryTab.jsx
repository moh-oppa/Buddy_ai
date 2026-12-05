import { useState } from "react";
import { useApp } from "../context/AppContext";
import { summarizeDocument } from "../api";

const STYLES = [
  {
    id: "comprehensive",
    label: "Comprehensive",
    description: "Thorough coverage of all major points"
  },
  {
    id: "bullet",
    label: "Bullet Points",
    description: "Concise scannable key points"
  },
  {
    id: "executive",
    label: "Executive",
    description: "Brief, decision-focused overview"
  },
];

const SummaryTab = () => {
  const { activeDoc, showToast } = useApp();
  const [selectedStyle, setSelectedStyle] = useState("comprehensive");
  const [loading, setLoading] = useState(false);
  const [cache, setCache] = useState({});
  const [copied, setCopied] = useState(false);

  const currentSummary = cache[selectedStyle] || null;

  const generateSummary = async () => {
    if (cache[selectedStyle]) return;

    setLoading(true);
    try {
      const res = await summarizeDocument(activeDoc.id, selectedStyle);
      setCache(prev => ({ ...prev, [selectedStyle]: res.data.summary })); // ← Axios: res.data
    } catch (err) {
      const message = err.response?.data?.detail || "Summarisation failed";
      showToast(message, "error");                                         // ← Axios: err.response.data.detail
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!currentSummary) return;
    try {
      await navigator.clipboard.writeText(currentSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Failed to copy to clipboard", "error");
    }
  };

  return (
    <div className="tab-panel">

      <div className="panel-title">
        Summarise <em>{activeDoc?.name}</em>
      </div>

      <div className="style-selector">
        {STYLES.map(style => (
          <button
            key={style.id}
            className={`style-btn ${selectedStyle === style.id ? "active" : ""}`}
            onClick={() => setSelectedStyle(style.id)}
            disabled={loading}
          >
            <span className="style-label">{style.label}</span>
            <span className="style-desc">{style.description}</span>
          </button>
        ))}
      </div>

      <div className="summary-actions">
        <button
          className="generate-btn"
          onClick={generateSummary}
          disabled={loading || !!currentSummary || !activeDoc}
        >
          {loading
            ? "Generating..."
            : currentSummary
            ? "Already generated"
            : "Generate Summary"}
        </button>

        {currentSummary && (
          <button className="copy-btn" onClick={copyToClipboard}>
            {copied ? "Copied!" : "Copy"}
          </button>
        )}
      </div>

      {loading && (
        <div className="summary-skeleton">
          <div className="skeleton-line" style={{ width: "90%" }}></div>
          <div className="skeleton-line" style={{ width: "75%" }}></div>
          <div className="skeleton-line" style={{ width: "85%" }}></div>
          <div className="skeleton-line" style={{ width: "60%" }}></div>
          <div className="skeleton-line" style={{ width: "80%" }}></div>
        </div>
      )}

      {currentSummary && !loading && (
        <div className="summary-output">
          <div className="summary-badge">{selectedStyle}</div>
          <p className="summary-text">{currentSummary}</p>
        </div>
      )}

      {!currentSummary && !loading && (
        <div className="summary-empty">
          Select a style and click Generate Summary to begin
        </div>
      )}

    </div>
  );
};

export default SummaryTab;