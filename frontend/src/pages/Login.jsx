import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "../utils/axios";

import { Box, TextField, Button, Typography, Alert } from "@mui/material";

export default function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post("login/", form); // adjust endpoint if needed
      login({ id: res.data.user.id, username: res.data.user.username }, res.data.access);
      navigate("/");
    } catch (err) {
      console.error("Login error:", err.response || err.message || err);
      if (err.response && err.response.data) {
        const errorData = err.response.data;
        let errorMessage = "Login failed: ";
        if (errorData.error) {
          errorMessage += errorData.error;
        } else if (errorData.non_field_errors) {
          errorMessage += errorData.non_field_errors.join(', ');
        } else if (errorData.username) {
          errorMessage += `Username: ${errorData.username.join(', ')}`;
        } else if (errorData.password) {
          errorMessage += `Password: ${errorData.password.join(', ')}`;
        } else {
          errorMessage += JSON.stringify(errorData);
        }
        setError(errorMessage);
      } else {
        setError("Login failed: Invalid username or password");
      }
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: 360,
        margin: "3rem auto",
        padding: 4,
        borderRadius: 2,
        boxShadow: 3,
        bgcolor: "#fce4ec", // very light pink background
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Typography
        variant="h4"
        align="center"
        sx={{ color: "#d81b60", fontWeight: "bold", mb: 2 }}
      >
        Login
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        label="Username"
        variant="outlined"
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value })}
        required
        fullWidth
        autoFocus
        sx={{
          "& .MuiOutlinedInput-root": {
            "& fieldset": {
              borderColor: "#d81b60",
            },
            "&:hover fieldset": {
              borderColor: "#ad1457",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#880e4f",
            },
          },
          input: { color: "#880e4f" },
          label: { color: "#ad1457" },
        }}
      />

      <TextField
        label="Password"
        variant="outlined"
        type="password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
        fullWidth
        sx={{
          "& .MuiOutlinedInput-root": {
            "& fieldset": {
              borderColor: "#d81b60",
            },
            "&:hover fieldset": {
              borderColor: "#ad1457",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#880e4f",
            },
          },
          input: { color: "#880e4f" },
          label: { color: "#ad1457" },
        }}
      />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        sx={{
          bgcolor: "#d81b60",
          color: "#fff",
          fontWeight: "bold",
          py: 1.5,
          "&:hover": {
            bgcolor: "#ad1457",
          },
        }}
      >
        Login
      </Button>
    </Box>
  );
}
