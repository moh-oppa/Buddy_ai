import { useState, useRef, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { chatWithDocument } from "../api";

const ChatTab = () => {
  const { activeDoc, chatHistory, setChatHistory, showToast } = useApp();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  const sendMessage = async () => {
    const trimmed = message.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: "user", content: trimmed };
    setChatHistory(prev => [...prev, userMsg]);
    setMessage("");
    setLoading(true);

    try {
      const res = await chatWithDocument(
        activeDoc.id,
        trimmed,
        chatHistory        // send history BEFORE the new message
      );
      setChatHistory(res.data.history);       // ← Axios: res.data
    } catch (err) {
      const message = err.response?.data?.detail || "Chat failed";
      showToast(message, "error");            // ← Axios: err.response.data.detail
      setChatHistory(chatHistory);            // roll back optimistic update
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    if (chatHistory.length === 0) return;
    if (confirm("Clear this conversation?")) setChatHistory([]);
  };

  return (
    <div className="chat-container">

      <div className="chat-header">
        <div className="panel-title">
          Chat with <em>{activeDoc?.name}</em>
        </div>
        <button
          className="clear-btn"
          onClick={clearChat}
          disabled={chatHistory.length === 0}
          title="Clear conversation history"
        >
          Clear
        </button>
      </div>

      <div className="chat-messages">
        {chatHistory.length === 0 && !loading && (
          <div className="chat-empty">
            <p>Ask anything about <strong>{activeDoc?.name}</strong></p>
          </div>
        )}

        {chatHistory.map((msg, i) => (
          <div key={i} className={`message message-${msg.role}`}>
            <div className="message-bubble">{msg.content}</div>
            <div className="message-label">
              {msg.role === "user" ? "You" : "DocuAI"}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message message-assistant">
            <div className="message-bubble typing-indicator">
              <span></span><span></span><span></span>
            </div>
            <div className="message-label">DocuAI</div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="chat-input-bar">
        <textarea
          className="chat-input"
          placeholder="Ask a question... (Enter to send, Shift+Enter for new line)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          rows={2}
        />
        <button
          className="send-btn"
          onClick={sendMessage}
          disabled={loading || !message.trim() || !activeDoc}
        >
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
};

export default ChatTab;