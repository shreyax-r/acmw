//nav bar @ the top
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import Sidebar from "./Sidebar";
import profilePic from "../assets/logo.png";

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
                <Link to="/events" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>
                  Events
                </Link>
                <Link to="/treasury" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>
                  Treasury Tracker
                </Link>
                <Link to="/membership" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>
                  Membership
                </Link>
                <Link to="/attendance" style={{ textDecoration: "none", color: "#880e4f", fontWeight: "500" }}>
                  Attendance
                </Link>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <button
                onClick={() => setSidebarOpen(true)}
                style={{
                  background: "rgba(255, 255, 255, 0.8)",
                  color: "#880e4f",
                  border: "1px solid rgba(136, 14, 79, 0.3)",
                  borderRadius: "50%",
                  width: 38,
                  height: 38,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  marginRight: 8,
                  cursor: "pointer",
                  boxShadow: "0 2px 8px 0 rgba(136,14,79,0.08)",
                  backdropFilter: "blur(10px)",
                }}
                aria-label="Open profile sidebar"
              >
                <img
                  src={profilePic}
                  alt="Profile"
                  style={{ width: 28, height: 28, borderRadius: "50%" }}
                />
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
                  backdropFilter: "blur(10px)",
                }}
              >
            Logout
          </button>
            </div>
        </>
      ) : (
        <>
            <span style={{ fontWeight: "bold", color: "#880e4f" }}>
              ACM Council ERP
            </span>
            <div>
              <Link to="/login" style={{ textDecoration: "none", color: "#880e4f" }}>
                Login
              </Link>
            </div>
        </>
      )}
    </nav>
      {user && (
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user} />
      )}
    </>
  );
}
