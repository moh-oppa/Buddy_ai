import { useState } from "react";
import { useApp } from "../context/AppContext";
import { extractFromDocument } from "../api";

const ExtractTab = () => {
  const { activeDoc, showToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [copied, setCopied] = useState({});

  const extract = async () => {
    if (results) return;
    setLoading(true);
    try {
      const res = await extractFromDocument(activeDoc.id);
      setResults(res.data);                                    // ← Axios: res.data
    } catch (err) {
      const message = err.response?.data?.detail || "Extraction failed";
      showToast(message, "error");                             // ← Axios: err.response.data.detail
    } finally {
      setLoading(false);
    }
  };

  const copySection = async (key, items) => {
    try {
      await navigator.clipboard.writeText(items.join(", "));
      setCopied(prev => ({ ...prev, [key]: true }));
      setTimeout(() => setCopied(prev => ({ ...prev, [key]: false })), 2000);
    } catch {
      showToast("Failed to copy", "error");
    }
  };

  const sections = [
    {
      key: "entities",
      label: "Entities",
      description: "People, organisations, places",
      colorClass: "chip-teal",
      emptyMsg: "No entities found in this document"
    },
    {
      key: "dates",
      label: "Dates",
      description: "Dates and time references",
      colorClass: "chip-amber",
      emptyMsg: "No dates found in this document"
    },
    {
      key: "figures",
      label: "Figures",
      description: "Numbers, statistics, monetary values",
      colorClass: "chip-purple",
      emptyMsg: "No figures found in this document"
    },
  ];

  return (
    <div className="tab-panel">

      <div className="panel-title">
        Extract from <em>{activeDoc?.name}</em>
      </div>

      <button
        className="generate-btn"
        onClick={extract}
        disabled={loading || !!results || !activeDoc}
      >
        {loading ? "Extracting..." : results ? "Already extracted" : "Extract Data"}
      </button>

      {loading && (
        <div className="extract-skeleton">
          {sections.map(s => (
            <div key={s.key} className="extract-skeleton-section">
              <div className="skeleton-line" style={{ width: "120px", height: "12px" }}></div>
              <div className="skeleton-chips">
                {[80, 110, 65, 95, 75].map((w, i) => (
                  <div key={i} className="skeleton-chip" style={{ width: w + "px" }}></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {results && !loading && (
        <div className="extract-results">
          {sections.map(section => {
            const items = results[section.key] || [];
            return (
              <div key={section.key} className="extract-section">
                <div className="extract-section-header">
                  <div className="extract-section-title">
                    <span className="extract-label">{section.label}</span>
                    <span className="extract-desc">{section.description}</span>
                  </div>
                  {items.length > 0 && (
                    <button
                      className="copy-btn"
                      onClick={() => copySection(section.key, items)}
                    >
                      {copied[section.key] ? "Copied!" : "Copy all"}
                    </button>
                  )}
                </div>
                {items.length === 0 ? (
                  <div className="extract-empty">{section.emptyMsg}</div>
                ) : (
                  <div className="chips">
                    {items.map((item, i) => (
                      <span key={i} className={`chip ${section.colorClass}`}>
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!results && !loading && (
        <div className="summary-empty">
          Click Extract Data to identify entities, dates, and figures
        </div>
      )}

    </div>
  );
};

export default ExtractTab;