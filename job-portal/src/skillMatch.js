// Parses a comma-separated skills string into a clean array.
export function parseSkills(raw) {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

// Returns { matched: string[], unmatched: string[] } comparing a job's
// required skills against a job seeker's skills (case-insensitive).
export function matchSkills(jobSkillsRaw, userSkillsRaw) {
  const jobSkills = parseSkills(jobSkillsRaw);
  const userSkillsLower = new Set(
    parseSkills(userSkillsRaw).map((s) => s.toLowerCase())
  );

  const matched = [];
  const unmatched = [];

  for (const skill of jobSkills) {
    if (userSkillsLower.has(skill.toLowerCase())) {
      matched.push(skill);
    } else {
      unmatched.push(skill);
    }
  }

  return { matched, unmatched };
}