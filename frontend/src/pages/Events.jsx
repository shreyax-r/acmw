import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  MenuItem,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import UploadIcon from "@mui/icons-material/Upload";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import axios from "../utils/axios";

const BRAND = "#9B1054";
const BRAND_LIGHT = "#f9eef4";
const BRAND_DARK = "#6e0039";

const STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const emptyForm = {
  title: "",
  description: "",
  date: "",
  status: "planned",
  location: "",
  budget: "",
  participants: "",
  finalized: false,
};

function normalizeListResponse(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const isEditMode = useMemo(() => Boolean(editingEvent), [editingEvent]);

  useEffect(() => {
    let ignore = false;
    const fetchEvents = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get("events/");
        if (!ignore) setEvents(normalizeListResponse(res.data));
      } catch {
        if (!ignore) setError("Failed to load events.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchEvents();
    return () => { ignore = true; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError(""); setSuccess("");
  };

  const handleEdit = (event) => {
    setShowForm(true);
    setEditingEvent(event);
    setForm({
      title: event.title || "",
      description: event.description || "",
      date: event.date ? event.date.slice(0, 16) : "",
      status: event.status || "planned",
      location: event.location || "",
      budget: event.budget != null ? String(event.budget) : "",
      participants: event.participants != null ? String(event.participants) : "",
      finalized: Boolean(event.finalized),
    });
    setError(""); setSuccess("");
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingEvent(null);
    setShowForm(false);
  };

  const buildPayload = () => {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      status: form.status || "planned",
      location: form.location.trim() || null,
      finalized: Boolean(form.finalized),
    };
    if (form.date) payload.date = form.date;
    if (form.budget !== "") payload.budget = parseFloat(form.budget);
    if (form.participants !== "") payload.participants = parseInt(form.participants, 10);
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    const payload = buildPayload();
    try {
      if (isEditMode) {
        const res = await axios.patch(`events/${editingEvent.id}/`, payload);
        setEvents((prev) => prev.map((ev) => (ev.id === editingEvent.id ? res.data : ev)));
        setSuccess("Event updated successfully.");
      } else {
        const res = await axios.post("events/", payload);
        setEvents((prev) => [...prev, res.data]);
        setSuccess("Event created successfully.");
      }
      resetForm();
    } catch {
      setError("Failed to save event.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Delete this event?")) return;
    setError(""); setSuccess("");
    try {
      await axios.delete(`events/${eventId}/`);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      if (editingEvent?.id === eventId) resetForm();
      setSuccess("Event deleted.");
    } catch {
      setError("Failed to delete event.");
    }
  };

  const handleUploadReport = async (eventId, file) => {
    if (!file) return;
    setUploadingId(eventId); setError(""); setSuccess("");
    const formData = new FormData();
    formData.append("image", file);
    try {
      await axios.post(`events/${eventId}/upload-report/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess("Report uploaded successfully.");
    } catch {
      setError("Failed to upload report.");
    } finally {
      setUploadingId(null);
    }
  };

  const inputSx = {
    mb: 2,
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      "&:hover fieldset": { borderColor: BRAND },
      "&.Mui-focused fieldset": { borderColor: BRAND },
    },
    "& .MuiInputLabel-root.Mui-focused": { color: BRAND },
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: "#fafafa", minHeight: "100vh" }}>

      {/* ── Page Header ── */}
      <Box sx={{
        mb: 4, borderRadius: 3, overflow: "hidden",
        background: `linear-gradient(135deg, ${BRAND_DARK} 0%, ${BRAND} 60%, #c4206e 100%)`,
        boxShadow: `0 8px 32px ${BRAND}40`,
        position: "relative",
      }}>
        <Box sx={{ px: 4, py: 3 }}>
          <Typography variant="h4" sx={{ color: "#fff", fontWeight: 800, letterSpacing: "-0.5px" }}>
            Events
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.75)", mt: 0.5 }}>
            Manage and track all your club events
          </Typography>
        </Box>
        <Box sx={{ position: "absolute", right: -30, top: -30, width: 160, height: 160, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.07)" }} />
        <Box sx={{ position: "absolute", right: 60, bottom: -40, width: 100, height: 100, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.05)" }} />
      </Box>

      <Grid container spacing={3} direction="column">

        {/* ── Event List ── */}
        <Grid item xs={12} >
          <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
            <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fff" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
               
                <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>
                  Event List
                </Typography>
              </Box>
              {loading && <CircularProgress size={20} sx={{ color: BRAND }} />}
            </Box>

            {error && <Alert severity="error" sx={{ mx: 2, mt: 2, borderRadius: 2 }}>{error}</Alert>}

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    {["Title", "Date", "Status", "Location", "Budget", "Actions"].map((h, i) => (
                      <TableCell key={h} align={i === 5 ? "right" : "left"}
                        sx={{ fontWeight: 700, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#666", py: 1.5, borderBottom: "2px solid #ececec" }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {events.map((event) => (
                    <TableRow key={event.id} hover sx={{
                      "&:hover": { bgcolor: BRAND_LIGHT },
                      transition: "background 0.15s",
                      borderLeft: editingEvent?.id === event.id ? `3px solid ${BRAND}` : "3px solid transparent",
                    }}>
                      <TableCell sx={{ fontWeight: 600, color: "#1a1a2e", py: 1.5 }}>{event.title}</TableCell>
                      <TableCell sx={{ color: "#555", fontSize: "0.82rem" }}>
                        {event.date ? new Date(event.date).toLocaleString() : "—"}
                      </TableCell>
                      <TableCell sx={{ textTransform: "capitalize", fontSize: "0.82rem", color: "#555" }}>
                        {event.status}
                      </TableCell>
                      <TableCell sx={{ color: "#555", fontSize: "0.82rem" }}>{event.location || "—"}</TableCell>
                      <TableCell sx={{ color: "#555", fontSize: "0.82rem" }}>
                        {event.budget != null ? `AED ${event.budget}` : "—"}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleEdit(event)}
                          sx={{ color: BRAND, bgcolor: BRAND_LIGHT, mr: 0.5, width: 28, height: 28, "&:hover": { bgcolor: BRAND, color: "#fff" }, transition: "all 0.2s" }}>
                          <EditIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleDelete(event.id)}
                          sx={{ color: "#c62828", bgcolor: "#fce4ec", mr: 0.5, width: 28, height: 28, "&:hover": { bgcolor: "#c62828", color: "#fff" }, transition: "all 0.2s" }}>
                          <DeleteIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                        <IconButton size="small" color="secondary" component="label"
                          sx={{ color: "#1565c0", bgcolor: "#e8f4fd", width: 28, height: 28, "&:hover": { bgcolor: "#1565c0", color: "#fff" }, transition: "all 0.2s" }}>
                          {uploadingId === event.id ? <CircularProgress size={14} /> : <UploadIcon sx={{ fontSize: 14 }} />}
                          <input type="file" accept="image/*" hidden
                            onChange={(e) => handleUploadReport(event.id, e.target.files?.[0])} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!loading && events.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6, color: "#aaa" }}>
                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                          <AddCircleOutlineIcon sx={{ fontSize: 40, color: "#ddd" }} />
                          <Typography variant="body2">No events yet. Create your first one!</Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* ── Form / Button ── */}
        <Grid item xs={12} >
          {!showForm ? (
            <Button
              variant="contained"
              startIcon={<AddCircleOutlineIcon />}
              onClick={() => setShowForm(true)}
              sx={{
                bgcolor: BRAND, borderRadius: 2, fontWeight: 700,
                px: 3, py: 1.5, width: "100%",
                "&:hover": { bgcolor: BRAND_DARK },
                boxShadow: `0 4px 12px ${BRAND}50`,
              }}
            >
              Create Event
            </Button>
          ) : (
            <Paper component="form" onSubmit={handleSubmit} elevation={0}
              sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>

              <Box sx={{ px: 3, py: 2, background: `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, display: "flex", alignItems: "center", gap: 1 }}>
                <AddCircleOutlineIcon sx={{ color: "rgba(255,255,255,0.8)", fontSize: 20 }} />
                <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem" }}>
                  {isEditMode ? "Edit Event" : "Create Event"}
                </Typography>
              </Box>

              <Box sx={{ p: 3 }}>
                <TextField fullWidth label="Title" name="title" value={form.title}
                  onChange={handleChange} required sx={inputSx} size="small" />

                <TextField fullWidth label="Description" name="description" value={form.description}
                  onChange={handleChange} multiline minRows={2} sx={inputSx} size="small" />

                <TextField fullWidth label="Date & Time" name="date" type="datetime-local"
                  value={form.date} onChange={handleChange}
                  InputLabelProps={{ shrink: true }} sx={inputSx} size="small" />

                <TextField select fullWidth label="Status" name="status" value={form.status}
                  onChange={handleChange} sx={inputSx} size="small">
                  {STATUS_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                  ))}
                </TextField>

                <TextField fullWidth label="Location" name="location" value={form.location}
                  onChange={handleChange} sx={inputSx} size="small" />

                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <TextField fullWidth label="Budget" name="budget" type="number"
                      value={form.budget} onChange={handleChange}
                      inputProps={{ min: 0, step: "0.01" }}
                      sx={{ ...inputSx, mb: 0 }} size="small" />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField fullWidth label="Participants" name="participants" type="number"
                      value={form.participants} onChange={handleChange}
                      inputProps={{ min: 0, step: 1 }}
                      sx={{ ...inputSx, mb: 0 }} size="small" />
                  </Grid>
                </Grid>

                <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 1 }}>
                  <Button variant="outlined" onClick={resetForm} disabled={submitting}
                    sx={{ borderColor: "#ddd", color: "#666", borderRadius: 2, "&:hover": { borderColor: BRAND, color: BRAND } }}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="contained" disabled={submitting}
                    sx={{ bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
                    {submitting ? "Saving..." : isEditMode ? "Update" : "Create"}
                  </Button>
                </Box>
              </Box>
            </Paper>
          )}
        </Grid>

      </Grid>

      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => setSuccess("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={() => setSuccess("")} severity="success" sx={{ width: "100%", borderRadius: 2 }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}