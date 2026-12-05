import { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { fetchDocuments, uploadDocument, deleteDocument } from "../api.js";
import ConfirmModal from "./ConfirmModal.jsx";

const ALLOWED_TYPES = [
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const Sidebar = () => {
  const { documents, setDocuments, activeDocId, setActiveDocId, showToast } =
    useApp();

  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const fileInputRef = useRef(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoadingDocs(true);
    try {
      const res = await fetchDocuments();
      setDocuments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      showToast("Failed to load documents", "error");
    } finally {
      setLoadingDocs(false);
    }
  };

  const handleFile = async (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      showToast("Unsupported file type. Use PDF, DOCX or TXT.", "error");
      return;
    }

    setUploading(true);
    try {
      const res = await uploadDocument(file);
      const newDoc = res.data;
      setDocuments((prev) => [newDoc, ...prev]);
      setActiveDocId(newDoc.id);
      showToast(`"${newDoc.name}" uploaded successfully`);
    } catch (err) {
      const message = err.response?.data?.detail || "Upload failed";
      showToast(message, "error");
    } finally {
      setUploading(false);
    }
  };

  const requestDelete = (doc) => {
    setPendingDelete({ id: doc.id, name: doc.name });
  };

  const confirmDelete = async () => {
    const docId = pendingDelete.id;
    setPendingDelete(null);

    try {
      await deleteDocument(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      if (activeDocId === docId) setActiveDocId(null);
      showToast("Document deleted");
    } catch (err) {
      showToast(err.response?.data?.detail || "Delete failed", "error");
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };
  const onDragLeave = () => setDragging(false);
  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (iso) => new Date(iso).toLocaleDateString();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3>Documents</h3>
        {documents.length > 0 && (
          <span className="doc-count">{documents.length}</span>
        )}
      </div>

      <div className="sidebar-list">
        {loadingDocs ? (
          <div className="sidebar-skeleton">
            {[1, 2, 3].map((i) => (
              <div key={i} className="sidebar-skeleton-item">
                <div
                  className="skeleton-line"
                  style={{ width: "70%", height: "13px" }}
                ></div>
                <div
                  className="skeleton-line"
                  style={{ width: "45%", height: "10px", marginTop: "6px" }}
                ></div>
              </div>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="sidebar-empty">No documents yet</div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className={`sidebar-item ${activeDocId === doc.id ? "active" : ""}`}
              onClick={() => setActiveDocId(doc.id)}
            >
              <div className="sidebar-item-top">
                <div className="sidebar-item-name">{doc.name}</div>
                <button
                  className="delete-btn"
                  onClick={() => requestDelete(doc)}
                  title="Delete document"
                >
                  ✕
                </button>
              </div>
              <div className="sidebar-item-meta">
                {formatSize(doc.size)} · {formatDate(doc.uploaded_at)}
              </div>
            </div>
          ))
        )}
        <ConfirmModal
          isOpen={pendingDelete !== null}
          docName={pendingDelete?.name}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      </div>

      <div className="sidebar-footer">
        <div
          className={`drop-zone ${dragging ? "dragging" : ""} ${uploading ? "uploading" : ""}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => !uploading && fileInputRef.current.click()}
        >
          {uploading
            ? "Uploading..."
            : dragging
              ? "Drop to upload"
              : "Drop file or click to browse"}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
      </div>
    </aside>
  );
};

export default Sidebar;
