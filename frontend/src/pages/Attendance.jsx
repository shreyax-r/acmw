import { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, CircularProgress,
  Alert, TextField, MenuItem, Button, IconButton,
  Snackbar, Chip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EventNoteIcon from "@mui/icons-material/EventNote";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import axios from "../utils/axios";

const BRAND = "#9B1054";
const BRAND_LIGHT = "#f9eef4";
const BRAND_DARK = "#6e0039";

function normalizeListResponse(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

const STATUS_COLORS = {
  PRESENT: { bg: "#e8f5e9", color: "#2e7d32" },
  ABSENT:  { bg: "#fce4ec", color: "#c62828" },
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px",
    "&:hover fieldset": { borderColor: BRAND },
    "&.Mui-focused fieldset": { borderColor: BRAND },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: BRAND },
};

const emptyMeetingForm = {
  title: "",
  description: "",
  date: "",
  location: "",
  created_by: "",
};

const emptyAttendanceForm = {
  meeting: "",
  member: "",
  status: "PRESENT",
};

export default function Attendance() {
  const [meetings, setMeetings] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loadingMeetings, setLoadingMeetings] = useState(false);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [showAttendanceForm, setShowAttendanceForm] = useState(false);

  const [meetingForm, setMeetingForm] = useState(emptyMeetingForm);
  const [attendanceForm, setAttendanceForm] = useState(emptyAttendanceForm);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [members, setMembers] = useState([]);

  useEffect(() => {
    let ignore = false;
    const fetchAll = async () => {
      setLoadingMeetings(true);
      setLoadingAttendance(true);
      setError("");
      try {
        const [meetingsRes, attendanceRes, membersRes] = await Promise.all([
          axios.get("attendance/meetings/"),
          axios.get("attendance/attendance/"),
          axios.get("membership/members/"),
        ]);
        if (!ignore) {
          setMeetings(normalizeListResponse(meetingsRes.data));
          setAttendance(normalizeListResponse(attendanceRes.data));
          setMembers(normalizeListResponse(membersRes.data));
        }
      } catch {
        if (!ignore) setError("Failed to load attendance data.");
      } finally {
        if (!ignore) {
          setLoadingMeetings(false);
          setLoadingAttendance(false);
        }
      }
    };
    fetchAll();
    return () => { ignore = true; };
  }, []);

  const handleMeetingChange = (e) => {
    const { name, value } = e.target;
    setMeetingForm((prev) => ({ ...prev, [name]: value }));
    setError(""); setSuccess("");
  };

  const handleAttendanceChange = (e) => {
    const { name, value } = e.target;
    setAttendanceForm((prev) => ({ ...prev, [name]: value }));
    setError(""); setSuccess("");
  };

  const handleAddMeeting = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    try {
      const payload = {
        title: meetingForm.title.trim(),
        description: meetingForm.description.trim(),
        date: meetingForm.date,
        location: meetingForm.location.trim(),
        created_by: meetingForm.created_by || null,
      };
      const res = await axios.post("attendance/meetings/", payload);
      setMeetings((prev) => [...prev, res.data]);
      setMeetingForm(emptyMeetingForm);
      setShowMeetingForm(false);
      setSuccess("Meeting added.");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to add meeting.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddAttendance = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    try {
      const payload = {
        meeting: attendanceForm.meeting,
        member: attendanceForm.member,
        status: attendanceForm.status,
      };
      const res = await axios.post("attendance/attendance/", payload);
      setAttendance((prev) => [...prev, res.data]);
      setAttendanceForm(emptyAttendanceForm);
      setShowAttendanceForm(false);
      setSuccess("Attendance recorded.");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to record attendance.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMeeting = async (id) => {
    if (!window.confirm("Delete this meeting and all its attendance records?")) return;
    setError(""); setSuccess("");
    try {
      await axios.delete(`attendance/meetings/${id}/`);
      setMeetings((prev) => prev.filter((m) => m.id !== id));
      setAttendance((prev) => prev.filter((a) => a.meeting !== id));
      setSuccess("Meeting deleted.");
    } catch {
      setError("Failed to delete meeting.");
    }
  };

  const handleDeleteAttendance = async (id) => {
    if (!window.confirm("Delete this attendance record?")) return;
    setError(""); setSuccess("");
    try {
      await axios.delete(`attendance/attendance/${id}/`);
      setAttendance((prev) => prev.filter((a) => a.id !== id));
      setSuccess("Attendance record deleted.");
    } catch {
      setError("Failed to delete record.");
    }
  };

  const getMeetingTitle = (id) => {
    const m = meetings.find((m) => m.id === id);
    return m ? m.title : `Meeting #${id}`;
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
            Attendance
          </Typography>
        </Box>
        <Box sx={{ position: "absolute", right: -30, top: -30, width: 160, height: 160, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.07)" }} />
        <Box sx={{ position: "absolute", right: 60, bottom: -40, width: 100, height: 100, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.05)" }} />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

      {/* ══════════════════════════════
          MEETINGS SECTION
      ══════════════════════════════ */}

      {!showMeetingForm && (
        <Button variant="contained" startIcon={<EventNoteIcon />}
          onClick={() => setShowMeetingForm(true)}
          sx={{ mb: 2, bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, py: 1.2, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
          Add Meeting
        </Button>
      )}

      {showMeetingForm && (
        <Paper elevation={0} component="form" onSubmit={handleAddMeeting}
          sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", mb: 3 }}>
          <Box sx={{ px: 3, py: 2, background: `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, display: "flex", alignItems: "center", gap: 1 }}>
            <EventNoteIcon sx={{ color: "rgba(255,255,255,0.8)", fontSize: 20 }} />
            <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem" }}>New Meeting</Typography>
          </Box>
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField fullWidth label="Title" name="title"
              value={meetingForm.title} onChange={handleMeetingChange}
              size="small" required sx={inputSx} />
            <TextField fullWidth label="Description" name="description"
              value={meetingForm.description} onChange={handleMeetingChange}
              size="small" multiline minRows={2} sx={inputSx} />
            <TextField fullWidth label="Date & Time" name="date" type="datetime-local"
              value={meetingForm.date} onChange={handleMeetingChange}
              size="small" required InputLabelProps={{ shrink: true }} sx={inputSx} />
            <TextField fullWidth label="Location" name="location"
              value={meetingForm.location} onChange={handleMeetingChange}
              size="small" sx={inputSx} />
            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
              <Button variant="outlined" onClick={() => { setShowMeetingForm(false); setMeetingForm(emptyMeetingForm); }}
                sx={{ borderColor: "#ddd", color: "#666", borderRadius: 2, "&:hover": { borderColor: BRAND, color: BRAND } }}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={submitting}
                sx={{ bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
                {submitting ? "Saving..." : "Add Meeting"}
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {/* Meetings Table */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", mb: 4 }}>
        <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fff" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 8, height: 28, bgcolor: BRAND, borderRadius: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>Meetings</Typography>
            <Chip label={meetings.length} size="small"
              sx={{ bgcolor: BRAND_LIGHT, color: BRAND, fontWeight: 700, fontSize: "0.72rem" }} />
          </Box>
          {loadingMeetings && <CircularProgress size={20} sx={{ color: BRAND }} />}
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#fafafa" }}>
                {["Title", "Description", "Date", "Location", "Actions"].map((h, i) => (
                  <TableCell key={h} align={i === 4 ? "right" : "left"}
                    sx={{ fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#666", py: 1.5, borderBottom: "2px solid #ececec" }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {meetings.map((m) => (
                <TableRow key={m.id} hover sx={{ "&:hover": { bgcolor: BRAND_LIGHT }, transition: "background 0.15s" }}>
                  <TableCell sx={{ fontWeight: 600, color: "#1a1a2e", fontSize: "0.82rem" }}>{m.title}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{m.description || "—"}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{new Date(m.date).toLocaleString()}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{m.location || "—"}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleDeleteMeeting(m.id)}
                      sx={{ color: "#c62828", bgcolor: "#fce4ec", width: 28, height: 28, "&:hover": { bgcolor: "#c62828", color: "#fff" }, transition: "all 0.2s" }}>
                      <DeleteIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {!loadingMeetings && meetings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: "#aaa" }}>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                      <EventNoteIcon sx={{ fontSize: 40, color: "#ddd" }} />
                      <Typography variant="body2">No meetings yet. Add your first meeting!</Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* ══════════════════════════════
          ATTENDANCE SECTION
      ══════════════════════════════ */}

      {!showAttendanceForm && (
        <Button variant="contained" startIcon={<HowToRegIcon />}
          onClick={() => setShowAttendanceForm(true)}
          sx={{ mb: 2, bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, py: 1.2, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
          Record Attendance
        </Button>
      )}

      {showAttendanceForm && (
        <Paper elevation={0} component="form" onSubmit={handleAddAttendance}
          sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", mb: 3 }}>
          <Box sx={{ px: 3, py: 2, background: `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, display: "flex", alignItems: "center", gap: 1 }}>
            <HowToRegIcon sx={{ color: "rgba(255,255,255,0.8)", fontSize: 20 }} />
            <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem" }}>Record Attendance</Typography>
          </Box>
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField select fullWidth label="Meeting" name="meeting"
              value={attendanceForm.meeting} onChange={handleAttendanceChange}
              size="small" required sx={inputSx}>
              {meetings.length === 0
                ? <MenuItem disabled>No meetings yet — add one first</MenuItem>
                : meetings.map((m) => (
                    <MenuItem key={m.id} value={m.id}>
                      {m.title} — {new Date(m.date).toLocaleDateString()}
                    </MenuItem>
                  ))
              }
            </TextField>
            <TextField
              select
              fullWidth
              label="Member"
              name="member"
              value={attendanceForm.member}
              onChange={handleAttendanceChange}
              size="small"
              required
              sx={inputSx}
            >
              {members.length === 0 ? (
                <MenuItem disabled>No members available</MenuItem>
              ) : (
                members.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </MenuItem>
                ))
              )}
            </TextField>
            <TextField select fullWidth label="Status" name="status"
              value={attendanceForm.status} onChange={handleAttendanceChange}
              size="small" required sx={inputSx}>
              <MenuItem value="PRESENT">Present</MenuItem>
              <MenuItem value="ABSENT">Absent</MenuItem>
            </TextField>
            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
              <Button variant="outlined" onClick={() => { setShowAttendanceForm(false); setAttendanceForm(emptyAttendanceForm); }}
                sx={{ borderColor: "#ddd", color: "#666", borderRadius: 2, "&:hover": { borderColor: BRAND, color: BRAND } }}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={submitting}
                sx={{ bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
                {submitting ? "Saving..." : "Record Attendance"}
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {/* Attendance Table */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
        <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fff" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 8, height: 28, bgcolor: BRAND, borderRadius: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>Attendance Records</Typography>
            <Chip label={attendance.length} size="small"
              sx={{ bgcolor: BRAND_LIGHT, color: BRAND, fontWeight: 700, fontSize: "0.72rem" }} />
          </Box>
          {loadingAttendance && <CircularProgress size={20} sx={{ color: BRAND }} />}
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#fafafa" }}>
                {["Meeting", "Member", "Status", "Recorded At", "Actions"].map((h, i) => (
                  <TableCell key={h} align={i === 4 ? "right" : "left"}
                    sx={{ fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#666", py: 1.5, borderBottom: "2px solid #ececec" }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {attendance.map((a) => (
                <TableRow key={a.id} hover sx={{ "&:hover": { bgcolor: BRAND_LIGHT }, transition: "background 0.15s" }}>
                  <TableCell sx={{ fontWeight: 600, color: "#1a1a2e", fontSize: "0.82rem" }}>{getMeetingTitle(a.meeting)}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>
  {a.member_details
    ? `${a.member_details.college_id} - ${a.member_details.name}`
    : members.find((m) => m.id === a.member)
      ? `${members.find((m) => m.id === a.member).name}`
      : `Member #${a.member}`}
</TableCell>
                  <TableCell>
                    <Chip label={a.status} size="small"
                      sx={{
                        bgcolor: STATUS_COLORS[a.status]?.bg || "#f5f5f5",
                        color: STATUS_COLORS[a.status]?.color || "#333",
                        fontWeight: 600, fontSize: "0.68rem", height: 20,
                      }} />
                  </TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{new Date(a.recorded_at).toLocaleString()}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleDeleteAttendance(a.id)}
                      sx={{ color: "#c62828", bgcolor: "#fce4ec", width: 28, height: 28, "&:hover": { bgcolor: "#c62828", color: "#fff" }, transition: "all 0.2s" }}>
                      <DeleteIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {!loadingAttendance && attendance.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: "#aaa" }}>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                      <HowToRegIcon sx={{ fontSize: 40, color: "#ddd" }} />
                      <Typography variant="body2">No attendance records yet.</Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => setSuccess("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={() => setSuccess("")} severity="success" sx={{ width: "100%", borderRadius: 2 }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}