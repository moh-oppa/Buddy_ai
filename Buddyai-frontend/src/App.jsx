import { AppProvider, useApp } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import ChatTab from "./components/ChatTab";
import SummaryTab from "./components/SummaryTab";
import ExtractTab from "./components/ExtractTab";
import "./App.css";


const Toast = () => {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type}`}>
      {toast.message}
    </div>
  );
};

const Workspace = () => {
  const { activeDoc, activeTab, setActiveTab } = useApp();

  const tabs = [
    { id: "chat", label: "Chat" },
    { id: "summary", label: "Summary" },
    { id: "extract", label: "Extract" },
  ];

  return (
    <div className="workspace">

      <div className="tab-bar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
            disabled={!activeDoc}
          >
            {tab.label}
          </button>
        ))}
      </div>


      <div className="tab-content">
        {!activeDoc ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h2>No document selected</h2>
            <p>Upload or select a document from the sidebar to get started</p>
          </div>
        ) : (
          <>
            {activeTab === "chat" && <ChatTab />}
            {activeTab === "summary" && <SummaryTab />}
            {activeTab === "extract" && <ExtractTab />}
          </>
        )}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <div className="app-shell">
        <header className="app-header">
          <span className="app-logo">BuddyAI</span>
          <span className="app-tagline">AI-powered document analysis</span>
        </header>
        <div className="app-body">
          <Sidebar />
          <Workspace />
        </div>
      </div>
    </AppProvider>
  );
};

export default App;