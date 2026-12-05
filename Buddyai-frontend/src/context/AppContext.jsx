import { createContext, useContext, useState, useCallback, useEffect } from "react";

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [documents, setDocuments] = useState([]);
  const [activeDocId, setActiveDocId] = useState(null);
  const [activeTab, setActiveTab] = useState("chat");
  const [toast, setToast] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);

const activeDoc = Array.isArray(documents)
    ? documents.find(d => d.id === activeDocId) || null
    : null;
    
  useEffect(() => {
      setChatHistory([]);
    }, [activeDocId]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  return (
    <AppContext.Provider value={{
      documents, setDocuments,
      activeDocId, setActiveDocId,
      activeDoc,
      activeTab, setActiveTab,
      toast, showToast,
      chatHistory, setChatHistory
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);