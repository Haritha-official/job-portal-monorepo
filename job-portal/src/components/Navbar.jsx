import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import ProfileMenu from "./ProfileMenu.jsx";
import { getCurrentUser, onCurrentUserChange } from "../currentUser";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(getCurrentUser());

  useEffect(() => {
    return onCurrentUserChange(() => setUser(getCurrentUser()));
  }, []);

  const isCompany = user?.role === "company";

  const links = [
    { to: "/", label: "Jobs" },
    { to: "/companies", label: "Companies" },
    ...(isCompany ? [{ to: "/post-job", label: "Post a Job" }] : []),
    ...(isCompany ? [{ to: "/post-company", label: "Post a Company" }] : []),
    { to: "/applications", label: "Applications" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={() => setOpen(false)}>
          Job<span>Portal</span>
        </NavLink>

        <button
          className="navbar-toggle"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? "✕" : "☰"}
        </button>

        <div className={`navbar-links ${open ? "open" : ""}`}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `navbar-link ${isActive ? "active" : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <ProfileMenu />
      </div>
    </nav>
  );
}