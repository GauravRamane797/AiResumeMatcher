import { useState } from "react";
import UploadResume from "./components/uploadResume";
import UploadJD from "./components/uploadJD";
import ChatBox from "./components/ChatBox";
import MatchPanel from "./components/MatchPanel";
import { uploadFiles, analyzeMatch } from "./api/uploadApi";
import "./App.css";

function App() {
  const [resume, setResume] = useState<File | null>(null);
  const [jd, setJd] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!resume || !jd) { alert("Upload both files"); return; }
    setLoading(true);

    try {
      const parsed = await uploadFiles(resume, jd);

      if (!parsed.resume?.text || !parsed.jd?.text) {
        alert("Error: Missing text from server");
        return;
      }

      const result = await analyzeMatch(
        parsed.resume.text,
        parsed.jd.text,
        parsed.resume.filename
      );

      setAnalysis(result);
      setSessionId(result.sessionId || `s-${Date.now()}`);
    } catch (err) {
      console.error(err);
      alert("Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1 className="main-title">AI Resume Matcher</h1>

      <div className="panel-container">

        {/* LEFT PANEL */}
        <div className="left-panel glass-panel">
          <UploadResume onSelect={setResume} />
          <UploadJD onSelect={setJd} />
          <button 
            className="neon-btn analyze-btn" 
            onClick={handleAnalyze} 
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Analyze Match"}
          </button>
        </div>

        {/* MIDDLE PANEL */}
        <div className="middle-panel glass-panel scroll-panel">
          <MatchPanel analysis={analysis} />
        </div>

        {/* RIGHT PANEL */}
        <div className="right-panel glass-panel">
          <ChatBox enabled={!!sessionId} sessionId={sessionId} />
        </div>

      </div>
    </div>
  );
}

export default App;
