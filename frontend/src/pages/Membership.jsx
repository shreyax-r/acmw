import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Snackbar,
  Chip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import axios from "../utils/axios";

const BRAND = "#9B1054";
const BRAND_LIGHT = "#f9eef4";
const BRAND_DARK = "#6e0039";

function normalizeListResponse(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

const ACTIVITY_TYPES = [
  { value: "event", label: "Event" },
  { value: "other", label: "Other" },
];

const MEMBER_STATUS_COLORS = {
  active: { bg: "#e8f5e9", color: "#2e7d32" },
  pending: { bg: "#fff8e1", color: "#f57f17" },
  suspended: { bg: "#fce4ec", color: "#c62828" },
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px",
    "&:hover fieldset": { borderColor: BRAND },
    "&.Mui-focused fieldset": { borderColor: BRAND },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: BRAND },
};

const emptyMemberForm = {
  name: "",
  student_id: "",
  email: "",
  phone: "",
  membership_type: "acm",
  join_date: "",
  status: "pending",
};

const emptyActivityForm = {
  member: "",
  activity_type: "event",
  description: "",
  date: "",
};

export default function Membership() {
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [loadingActivities, setLoadingActivities] = useState(false);

  const [showMemberForm, setShowMemberForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);

  const [memberForm, setMemberForm] = useState(emptyMemberForm);
  const [activityForm, setActivityForm] = useState(emptyActivityForm);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let ignore = false;
    const fetchAll = async () => {
      setLoadingMembers(true);
      setLoadingActivities(true);
      setError("");
      try {
        const [membersRes, activitiesRes] = await Promise.all([
          axios.get("membership/members/"),
          axios.get("membership/activities/"),
        ]);
        if (!ignore) {
          setMembers(normalizeListResponse(membersRes.data));
          setActivities(normalizeListResponse(activitiesRes.data));
        }
      } catch {
        if (!ignore) setError("Failed to load membership data.");
      } finally {
        if (!ignore) {
          setLoadingMembers(false);
          setLoadingActivities(false);
        }
      }
    };
    fetchAll();
    return () => { ignore = true; };
  }, []);

  const handleMemberChange = (e) => {
    const { name, value } = e.target;
    setMemberForm((prev) => ({ ...prev, [name]: value }));
    setError(""); setSuccess("");
  };

  const handleActivityChange = (e) => {
    const { name, value } = e.target;
    setActivityForm((prev) => ({ ...prev, [name]: value }));
    setError(""); setSuccess("");
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    try {
      const payload = {
        name: memberForm.name.trim(),
        student_id: memberForm.student_id.trim(),
        email: memberForm.email.trim(),
        phone: memberForm.phone.trim(),
        membership_type: memberForm.membership_type,
        join_date: memberForm.join_date,
        status: memberForm.status,
      };
      const res = await axios.post("membership/members/", payload);
      setMembers((prev) => [...prev, res.data]);
      setMemberForm(emptyMemberForm);
      setShowMemberForm(false);
      setSuccess("Member added.");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to add member.");
    } finally {
      setSubmitting(false);
    }
  };
  // add this state
const [bulkUploading, setBulkUploading] = useState(false);
const [bulkResult, setBulkResult] = useState(null);

// add this handler
  const handleBulkUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBulkUploading(true); setError(""); setSuccess("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await axios.post("membership/members/bulk-upload/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log("Bulk result:", res.data);
      setBulkResult(res.data);
      setSuccess(`Bulk upload done! ${res.data.created} members added.`);
      // refresh members list
      const membersRes = await axios.get("membership/members/");
      setMembers(normalizeListResponse(membersRes.data));
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Bulk upload failed.");
    } finally {
      setBulkUploading(false);
      e.target.value = ""; // reset file input
    }
  };
  const handleAddActivity = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    try {
      const payload = {
        member: activityForm.member,
        activity_type: activityForm.activity_type,
        description: activityForm.description.trim(),
        date: activityForm.date,
      };
      const res = await axios.post("membership/activities/", payload);
      setActivities((prev) => [...prev, res.data]);
      setActivityForm(emptyActivityForm);
      setShowActivityForm(false);
      setSuccess("Activity added.");
    } catch (err) {
      setError(JSON.stringify(err.response?.data) || "Failed to add activity.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm("Delete this member?")) return;
    setError(""); setSuccess("");
    try {
      await axios.delete(`membership/members/${id}/`);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setActivities((prev) => prev.filter((a) => a.member !== id));
      setSuccess("Member deleted.");
    } catch {
      setError("Failed to delete member.");
    }
  };

  const handleDeleteActivity = async (id) => {
    if (!window.confirm("Delete this activity?")) return;
    setError(""); setSuccess("");
    try {
      await axios.delete(`membership/activities/${id}/`);
      setActivities((prev) => prev.filter((a) => a.id !== id));
      setSuccess("Activity deleted.");
    } catch {
      setError("Failed to delete activity.");
    }
  };

  const getMemberName = (id) => {
    const m = members.find((m) => m.id === id);
    return m ? m.name : `Member #${id}`;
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
            Membership
          </Typography>
        </Box>
        <Box sx={{ position: "absolute", right: -30, top: -30, width: 160, height: 160, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.07)" }} />
        <Box sx={{ position: "absolute", right: 60, bottom: -40, width: 100, height: 100, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.05)" }} />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

      {/* ══════════════════════════════
          MEMBERS SECTION
      ══════════════════════════════ */}

      {/* Add Member Button */}
      {!showMemberForm && (
        <Button variant="contained" startIcon={<PersonAddIcon />}
          onClick={() => setShowMemberForm(true)}
          sx={{ mb: 2, bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, py: 1.2, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
          Add Member
        </Button>
      )}

      {/* Add Member Form */}
      {showMemberForm && (
        <Paper elevation={0} component="form" onSubmit={handleAddMember}
          sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", mb: 3 }}>
          <Box sx={{ px: 3, py: 2, background: `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, display: "flex", alignItems: "center", gap: 1 }}>
            <PersonAddIcon sx={{ color: "rgba(255,255,255,0.8)", fontSize: 20 }} />
            <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem" }}>New Member</Typography>
          </Box>
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField fullWidth label="Full Name" name="name"
              value={memberForm.name} onChange={handleMemberChange}
              size="small" required sx={inputSx} />
            <TextField fullWidth label="Student ID" name="student_id"
              value={memberForm.student_id} onChange={handleMemberChange}
              size="small" required sx={inputSx} />
            <TextField fullWidth label="Email" name="email" type="email"
              value={memberForm.email} onChange={handleMemberChange}
              size="small" required sx={inputSx} />
            <TextField fullWidth label="Phone" name="phone"
              value={memberForm.phone} onChange={handleMemberChange}
              size="small" required sx={inputSx} />
            <TextField select fullWidth label="Membership Type" name="membership_type"
              value={memberForm.membership_type} onChange={handleMemberChange}
              size="small" required sx={inputSx}>
              <MenuItem value="acm">Joined through ACM</MenuItem>
              <MenuItem value="acmw">Joined through ACMW</MenuItem>
            </TextField>
            <TextField fullWidth label="Join Date" name="join_date" type="date"
              value={memberForm.join_date} onChange={handleMemberChange}
              size="small" required InputLabelProps={{ shrink: true }} sx={inputSx} />
            <TextField select fullWidth label="Status" name="status"
              value={memberForm.status} onChange={handleMemberChange}
              size="small" sx={inputSx}>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="suspended">Suspended</MenuItem>
            </TextField>
            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
              <Button variant="outlined" onClick={() => { setShowMemberForm(false); setMemberForm(emptyMemberForm); }}
                sx={{ borderColor: "#ddd", color: "#666", borderRadius: 2, "&:hover": { borderColor: BRAND, color: BRAND } }}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={submitting}
                sx={{ bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
                {submitting ? "Saving..." : "Add Member"}
              </Button>
            </Box>
          </Box>
        </Paper>
      )}
      <Button
        variant="outlined"
        component="label"
        disabled={bulkUploading}
        sx={{ mb: 2, ml: 1, borderColor: BRAND, color: BRAND, borderRadius: 2, fontWeight: 700 }}
      >
        {bulkUploading ? "Uploading..." : "Bulk Upload Excel"}
        <input type="file" accept=".xlsx,.xls" hidden onChange={handleBulkUpload} />
      </Button>

      {/* Members Table */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", mb: 4 }}>
        <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fff" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 8, height: 28, bgcolor: BRAND, borderRadius: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>Members</Typography>
            <Chip label={members.length} size="small"
              sx={{ bgcolor: BRAND_LIGHT, color: BRAND, fontWeight: 700, fontSize: "0.72rem" }} />
          </Box>
          {loadingMembers && <CircularProgress size={20} sx={{ color: BRAND }} />}
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#fafafa" }}>
                {["Name", "Student ID", "Email", "Phone", "Type", "Join Date", "Status", "Actions"].map((h, i) => (
                  <TableCell key={h} align={i === 7 ? "right" : "left"}
                    sx={{ fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#666", py: 1.5, borderBottom: "2px solid #ececec" }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.id} hover sx={{ "&:hover": { bgcolor: BRAND_LIGHT }, transition: "background 0.15s" }}>
                  <TableCell sx={{ fontWeight: 600, color: "#1a1a2e", fontSize: "0.82rem" }}>{m.name}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{m.student_id}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{m.email}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{m.phone}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555", textTransform: "uppercase" }}>{m.membership_type}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{m.join_date}</TableCell>
                  <TableCell>
                    <Chip label={m.status} size="small"
                      sx={{
                        bgcolor: MEMBER_STATUS_COLORS[m.status]?.bg || "#f5f5f5",
                        color: MEMBER_STATUS_COLORS[m.status]?.color || "#333",
                        fontWeight: 600, fontSize: "0.68rem", height: 20, textTransform: "capitalize",
                      }} />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleDeleteMember(m.id)}
                      sx={{ color: "#c62828", bgcolor: "#fce4ec", width: 28, height: 28, "&:hover": { bgcolor: "#c62828", color: "#fff" }, transition: "all 0.2s" }}>
                      <DeleteIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {!loadingMembers && members.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6, color: "#aaa" }}>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                      <PersonAddIcon sx={{ fontSize: 40, color: "#ddd" }} />
                      <Typography variant="body2">No members yet. Add your first member!</Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* ══════════════════════════════
          ACTIVITIES SECTION
      ══════════════════════════════ */}

      {/* Add Activity Button */}
      {!showActivityForm && (
        <Button variant="contained" startIcon={<AddCircleOutlineIcon />}
          onClick={() => setShowActivityForm(true)}
          sx={{ mb: 2, bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, py: 1.2, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
          Add Activity
        </Button>
      )}

      {/* Add Activity Form */}
      {showActivityForm && (
        <Paper elevation={0} component="form" onSubmit={handleAddActivity}
          sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", mb: 3 }}>
          <Box sx={{ px: 3, py: 2, background: `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, display: "flex", alignItems: "center", gap: 1 }}>
            <AddCircleOutlineIcon sx={{ color: "rgba(255,255,255,0.8)", fontSize: 20 }} />
            <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem" }}>New Activity</Typography>
          </Box>
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField select fullWidth label="Member" name="member"
              value={activityForm.member} onChange={handleActivityChange}
              size="small" required sx={inputSx}>
              {members.length === 0
                ? <MenuItem disabled>No members yet — add one first</MenuItem>
                : members.map((m) => (
                    <MenuItem key={m.id} value={m.id}>{m.name} — {m.student_id}</MenuItem>
                  ))
              }
            </TextField>
            <TextField select fullWidth label="Activity Type" name="activity_type"
              value={activityForm.activity_type} onChange={handleActivityChange}
              size="small" sx={inputSx}>
              {ACTIVITY_TYPES.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </TextField>
            <TextField fullWidth label="Date" name="date" type="date"
              value={activityForm.date} onChange={handleActivityChange}
              size="small" required InputLabelProps={{ shrink: true }} sx={inputSx} />
            <TextField fullWidth label="Description" name="description"
              value={activityForm.description} onChange={handleActivityChange}
              size="small" multiline minRows={2} sx={inputSx} />
            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
              <Button variant="outlined" onClick={() => { setShowActivityForm(false); setActivityForm(emptyActivityForm); }}
                sx={{ borderColor: "#ddd", color: "#666", borderRadius: 2, "&:hover": { borderColor: BRAND, color: BRAND } }}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={submitting}
                sx={{ bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
                {submitting ? "Saving..." : "Add Activity"}
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {/* Activities Table */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
        <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fff" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 8, height: 28, bgcolor: BRAND, borderRadius: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>Activities</Typography>
            <Chip label={activities.length} size="small"
              sx={{ bgcolor: BRAND_LIGHT, color: BRAND, fontWeight: 700, fontSize: "0.72rem" }} />
          </Box>
          {loadingActivities && <CircularProgress size={20} sx={{ color: BRAND }} />}
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#fafafa" }}>
                {["Member", "Type", "Date", "Description", "Actions"].map((h, i) => (
                  <TableCell key={h} align={i === 4 ? "right" : "left"}
                    sx={{ fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#666", py: 1.5, borderBottom: "2px solid #ececec" }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {activities.map((a) => (
                <TableRow key={a.id} hover sx={{ "&:hover": { bgcolor: BRAND_LIGHT }, transition: "background 0.15s" }}>
                  <TableCell sx={{ fontWeight: 600, color: "#1a1a2e", fontSize: "0.82rem" }}>{getMemberName(a.member)}</TableCell>
                  <TableCell>
                    <Chip label={a.activity_type} size="small"
                      sx={{ bgcolor: BRAND_LIGHT, color: BRAND, fontWeight: 600, fontSize: "0.68rem", height: 20, textTransform: "capitalize" }} />
                  </TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{a.date}</TableCell>
                  <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{a.description || "—"}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleDeleteActivity(a.id)}
                      sx={{ color: "#c62828", bgcolor: "#fce4ec", width: 28, height: 28, "&:hover": { bgcolor: "#c62828", color: "#fff" }, transition: "all 0.2s" }}>
                      <DeleteIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {!loadingActivities && activities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: "#aaa" }}>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                      <AddCircleOutlineIcon sx={{ fontSize: 40, color: "#ddd" }} />
                      <Typography variant="body2">No activities yet.</Typography>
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