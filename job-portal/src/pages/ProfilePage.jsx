import { useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { updateProfile, uploadResume, getResumeDownloadUrl } from "../api";
import { getCurrentUser, setCurrentUser } from "../currentUser";

export default function ProfilePage() {
  const user = getCurrentUser();
  const fileInputRef = useRef(null);

  const [skills, setSkills] = useState(user?.skills || "");
  const [isFresher, setIsFresher] = useState(user?.is_fresher ?? true);
  const [jobType, setJobType] = useState(user?.job_type_preference || "");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [resumeName, setResumeName] = useState(user?.resume_filename || null);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "jobseeker") return <Navigate to="/" replace />;

  async function handleSave(e) {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);
    setSaving(true);
    try {
      const updated = await updateProfile(user.id, {
        skills: skills.trim(),
        is_fresher: isFresher,
        job_type_preference: jobType || null,
      });
      setCurrentUser(updated);
      setSaveSuccess(true);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploading(true);
    try {
      const updated = await uploadResume(user.id, file);
      setCurrentUser(updated);
      setResumeName(updated.resume_filename);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Keep this up to date so jobs can match your skills.</p>
      </div>

      <form className="form-card" onSubmit={handleSave} noValidate>
        {saveSuccess && (
          <div className="form-success">Profile updated!</div>
        )}
        {saveError && (
          <div className="state-message error" style={{ padding: "0 0 16px" }}>
            {saveError}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="skills">Skills (comma-separated)</label>
          <input
            id="skills"
            type="text"
            placeholder="React, Node.js, SQL, Python"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="job_type">Looking for</label>
          <select
            id="job_type"
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
          >
            <option value="">No preference</option>
            <option value="fulltime">Full-time</option>
            <option value="parttime">Part-time</option>
            <option value="internship">Internship</option>
          </select>
        </div>

        <div className="form-field">
          <label className="radio-option">
            <input
              type="checkbox"
              checked={isFresher}
              onChange={(e) => setIsFresher(e.target.checked)}
            />
            I'm a fresher (no prior full-time experience)
          </label>
        </div>

        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <div className="form-card" style={{ marginTop: 20 }}>
        <div className="form-field">
          <label>Resume</label>
          {resumeName ? (
            <p>
              Current file: <strong>{resumeName}</strong>{" "}
              <a
                href={getResumeDownloadUrl(user.id)}
                target="_blank"
                rel="noopener noreferrer"
              >
                (download)
              </a>
            </p>
          ) : (
            <p className="state-message" style={{ padding: "0 0 10px" }}>
              No resume uploaded yet.
            </p>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            disabled={uploading}
          />
          {uploading && <p>Uploading...</p>}
          {uploadError && <div className="field-error">{uploadError}</div>}
          <p className="field-hint">PDF, DOC, or DOCX, up to 5MB.</p>
        </div>
      </div>
    </div>
  );
}