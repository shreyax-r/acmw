import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <nav style={{
        padding: "1rem",
        borderBottom: "1px solid rgba(224, 224, 224, 0.3)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "rgba(248, 225, 236, 0.7)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: "0 4px 24px 0 rgba(136,14,79,0.05)",
        borderRadius: "0 0 18px 18px",
        position: "sticky",
        top: 0,
        zIndex: 1000
      }}>
        {user ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
              <span style={{ fontWeight: "bold", color: "#880e4f" }}>
                Welcome, {user.username}
              </span>
              <div style={{ display: "flex", gap: "1rem" }}>
              <Link to="/" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>Dashboard</Link>
                <Link to="/events" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>Events</Link>
                <Link to="/treasury" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>Treasury</Link>
                <Link to="/membership" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>Membership</Link>
                <Link to="/attendance" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>Attendance</Link>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>

              {/* Profile button */}
              <button
                onClick={() => setSidebarOpen(true)}
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "transparent",
                  color: "#880e4f",
                  border: "2px solid #880e4f",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Profile
              </button>

              <button
                onClick={logout}
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "rgba(136, 14, 79, 0.9)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px 0 rgba(136,14,79,0.15)",
                }}
              >
                Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <span style={{ fontWeight: "bold", color: "#880e4f" }}>ACM Council ERP</span>
            <div>
              <Link to="/login" style={{ textDecoration: "none", color: "#880e4f" }}>Login</Link>
            </div>
          </>
        )}
      </nav>

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
      />
    </>
  );
}