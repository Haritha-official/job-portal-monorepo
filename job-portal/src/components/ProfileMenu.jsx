import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCurrentUser, setCurrentUser, onCurrentUserChange } from "../currentUser";

function initials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ProfileMenu() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    return onCurrentUserChange(() => setUser(getCurrentUser()));
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleLogout() {
    setCurrentUser(null);
    setOpen(false);
    navigate("/");
  }

  if (!user) {
    return (
      <div className="profile-menu-guest">
        <Link to="/login" className="btn btn-ghost btn-sm">
          Sign in
        </Link>
        <Link to="/signup" className="btn btn-primary btn-sm">
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="profile-menu" ref={boxRef}>
      <button className="profile-menu-trigger" onClick={() => setOpen((o) => !o)}>
        <span className="profile-avatar">{initials(user.name)}</span>
        <span className="profile-name">{user.name}</span>
        <span className="profile-role-tag">
          {user.role === "company" ? "Company" : "Job seeker"}
        </span>
      </button>

      {open && (
        <div className="profile-dropdown card">
          {user.role === "jobseeker" && (
            <Link to="/profile" className="profile-dropdown-item" onClick={() => setOpen(false)}>
              My Profile
            </Link>
          )}
          <button className="profile-dropdown-item" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}
    </div>
  );
}