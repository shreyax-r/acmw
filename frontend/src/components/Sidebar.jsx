import React, { useState } from "react";
import profilePic from "../assets/logo.png";
import axios from "../utils/axios";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ open, onClose, user, onUpdate }) {
  const [form, setForm] = useState({
    name: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
    whatsapp: user?.whatsapp || "",
    oldPassword: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { logout } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if passwords match
    if (form.password && form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      // If password is provided, change it via backend
      if (form.password) {
        if (!form.oldPassword) {
          setError("Current password is required to change password");
          return;
        }
        
        const passwordData = {
          old_password: form.oldPassword,
          new_password: form.password,
          refresh_token: localStorage.getItem('refreshToken')
        };
        
        const response = await axios.post("change-password/", passwordData);
        setSuccess("Password changed successfully! You will be logged out.");
        
        // Logout after password change (as per backend behavior)
        setTimeout(() => {
          logout();
        }, 2000);
        return;
      }

      // For other profile updates (demo only for now)
      const { confirmPassword, password, ...profileData } = form;
      onUpdate && onUpdate(profileData);
      setSuccess("Profile updated (demo only)");
      
    } catch (err) {
      console.error("Update error:", err.response || err.message || err);
      if (err.response && err.response.data) {
        const errorData = err.response.data;
        let errorMessage = "Update failed: ";
        if (errorData.error) {
          errorMessage += errorData.error;
        } else {
          errorMessage += JSON.stringify(errorData);
        }
        setError(errorMessage);
      } else {
        setError("Update failed. Please try again.");
      }
    }
  };

  // Don't render anything if sidebar is not open
  if (!open) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: "rgba(0, 0, 0, 0.5)",
          zIndex: 1999,
          cursor: "pointer",
        }}
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 350,
          height: "100vh",
          background: "rgba(255,255,255,0.98)",
          backdropFilter: "blur(10px)",
          boxShadow: "2px 0 20px 0 rgba(136,14,79,0.15)",
          zIndex: 2000,
          padding: 32,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}
      >
        <button
          onClick={onClose}
          style={{
            alignSelf: "flex-end",
            background: "none",
            border: "none",
            fontSize: 28,
            color: "#880e4f",
            cursor: "pointer",
            marginBottom: 16,
            width: 40,
            height: 40,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background-color 0.2s",
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = "rgba(136,14,79,0.1)"}
          onMouseLeave={(e) => e.target.style.backgroundColor = "transparent"}
          aria-label="Close sidebar"
        >
          ×
        </button>
        
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <img
            src={profilePic}
            alt="Profile"
            style={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              border: "3px solid #880e4f",
              marginBottom: 16,
            }}
          />
          <h2 style={{ color: "#880e4f", margin: 0, fontSize: 24 }}>Update Profile</h2>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontWeight: 600, color: "#880e4f" }}>Name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 8,
                border: "2px solid #e0e0e0",
                fontSize: 14,
                transition: "border-color 0.2s",
                color: "#880e4f",
              }}
              onFocus={(e) => e.target.style.borderColor = "#880e4f"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
              required
            />
          </label>
          
          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontWeight: 600, color: "#880e4f" }}>Email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 8,
                border: "2px solid #e0e0e0",
                fontSize: 14,
                transition: "border-color 0.2s",
                color: "#880e4f",
              }}
              onFocus={(e) => e.target.style.borderColor = "#880e4f"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
              required
            />
          </label>
          
          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontWeight: 600, color: "#880e4f" }}>Phone</span>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 8,
                border: "2px solid #e0e0e0",
                fontSize: 14,
                transition: "border-color 0.2s",
                color: "#880e4f",
              }}
              onFocus={(e) => e.target.style.borderColor = "#880e4f"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
            />
          </label>
          
          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontWeight: 600, color: "#880e4f" }}>WhatsApp Number</span>
            <input
              type="tel"
              name="whatsapp"
              value={form.whatsapp}
              onChange={handleChange}
              placeholder="+1234567890"
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 8,
                border: "2px solid #e0e0e0",
                fontSize: 14,
                transition: "border-color 0.2s",
                color: "#880e4f",
              }}
              onFocus={(e) => e.target.style.borderColor = "#880e4f"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
            />
          </label>
          
          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontWeight: 600, color: "#880e4f" }}>Current Password</span>
            <input
              type="password"
              name="oldPassword"
              value={form.oldPassword}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 8,
                border: "2px solid #e0e0e0",
                fontSize: 14,
                transition: "border-color 0.2s",
                color: "#880e4f",
              }}
              onFocus={(e) => e.target.style.borderColor = "#880e4f"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
              autoComplete="current-password"
              placeholder="Required to change password"
            />
          </label>
          
          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontWeight: 600, color: "#880e4f" }}>New Password</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 8,
                border: "2px solid #e0e0e0",
                fontSize: 14,
                transition: "border-color 0.2s",
                color: "#880e4f",
              }}
              onFocus={(e) => e.target.style.borderColor = "#880e4f"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
              autoComplete="new-password"
              placeholder="Leave blank to keep current password"
            />
          </label>
          
          <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontWeight: 600, color: "#880e4f" }}>Confirm Password</span>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 8,
                border: "2px solid #e0e0e0",
                fontSize: 14,
                transition: "border-color 0.2s",
                color: "#880e4f",
              }}
              onFocus={(e) => e.target.style.borderColor = "#880e4f"}
              onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
              autoComplete="new-password"
            />
          </label>
          
          {error && (
            <div style={{
              color: "#d32f2f",
              fontWeight: 500,
              padding: 12,
              background: "rgba(211, 47, 47, 0.1)",
              borderRadius: 8,
              border: "1px solid rgba(211, 47, 47, 0.3)"
            }}>
              {error}
            </div>
          )}
          
          {success && (
            <div style={{
              color: "#388e3c",
              fontWeight: 500,
              padding: 12,
              background: "rgba(56, 142, 60, 0.1)",
              borderRadius: 8,
              border: "1px solid rgba(56, 142, 60, 0.3)"
            }}>
              {success}
            </div>
          )}
          
          <button
            type="submit"
            style={{
              background: "#880e4f",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "14px 0",
              fontWeight: 600,
              fontSize: 16,
              marginTop: 8,
              cursor: "pointer",
              transition: "background-color 0.2s, transform 0.1s",
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = "#6a0d3d"}
            onMouseLeave={(e) => e.target.style.backgroundColor = "#880e4f"}
            onMouseDown={(e) => e.target.style.transform = "scale(0.98)"}
            onMouseUp={(e) => e.target.style.transform = "scale(1)"}
          >
            Update Profile
          </button>
        </form>
      </div>
    </>
  );
} 