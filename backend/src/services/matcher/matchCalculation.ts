// backend/src/services/matcher/matchCalculation.ts

import { ExtractedProfile } from "../llm/Extractor";

export function calculateMatch(
  resume: ExtractedProfile,
  jd: ExtractedProfile
) {
  const resumeSkills = resume.skills.map((s) => s.toLowerCase());
  const jdSkills = jd.skills.map((s) => s.toLowerCase());

  const matchedSkills = jdSkills.filter((s) => resumeSkills.includes(s));
  const missingSkills = jdSkills.filter((s) => !resumeSkills.includes(s));

  const skillScore =
    jdSkills.length > 0 ? matchedSkills.length / jdSkills.length : 1;

  const experienceScore = (() => {
    if (!jd.experienceYears) return 1;
    if (!resume.experienceYears) return 0.5;
    return Math.min(resume.experienceYears / jd.experienceYears, 1);
  })();

  const matchPct = Math.round((0.75 * skillScore + 0.25 * experienceScore) * 100);

  const assessment =
    matchPct >= 80
      ? "Excellent match"
      : matchPct >= 60
      ? "Good match"
      : "Weak match";

  return {
    matchPct,
    strengths: matchedSkills,
    gaps: missingSkills,
    assessment,
    details: {
      resumeSkills,
      jdSkills,
      matchedSkills,
      missingSkills,
      resumeExperience: resume.experienceYears,
      jdExperience: jd.experienceYears,
    },
  };
}
