import "../matchPanel.css";

export default function MatchPanel({ analysis }: any) {
  if (!analysis) {
    return (
      <div className="match-panel">
        <p className="placeholder">Run “Analyze Match” to see results.</p>
      </div>
    );
  }

  const candidate = analysis.candidate || {
    name: "—",
    email: "—",
    phone: "—",
  };
  console.log("Rendering MatchPanel with analysis:", candidate);

  return (
    <div className="match-panel">
      <h2>Match Analysis</h2>

      {/* Candidate Info */}
      <div className="contact-card">
        <h3>Candidate Info</h3>

        <p><strong>Name:</strong> {candidate.name || "—"}</p>
        <p><strong>Email:</strong> {candidate.email || "—"}</p>
        <p><strong>Phone:</strong> {candidate.phone || "—"}</p>
      </div>

      {/* Score Circle */}
      <div className="score-circle">
        <span className="score">{analysis.matchPct}%</span>
      </div>

      {/* Assessment */}
      <h3 style={{ textAlign: "center", marginTop: 10 }}>
        {analysis.assessment}
      </h3>

      {/* Key Matches */}
      <div className="skills-card">
        <h3>Key Matches</h3>
        {analysis.strengths.map((skill: string, index: number) => (
          <div key={index} className="skill good">✔ {skill}</div>
        ))}
      </div>

      {/* Missing Skills */}
      <div className="skills-card">
        <h3>Missing Skills</h3>
        {analysis.gaps.map((skill: string, index: number) => (
          <div key={index} className="skill bad">✘ {skill}</div>
        ))}
      </div>
    </div>
  );
}
