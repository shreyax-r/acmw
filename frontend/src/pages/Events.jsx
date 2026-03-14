import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormControlLabel,
  Checkbox,
  Chip,
} from "@mui/material";
import * as React from "react";
import {
  getEvents,
  createEvent,
  getEventById,
  updateEvent,
} from "../services/events";
import axios from "axios";
// MUI Date Picker
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

export default function Events() {
  const [selectedId, setSelectedId] = React.useState(null);
  const [events, setEvents] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [selectedEvent, setSelectedEvent] = React.useState(null);
  const [isEditing, setIsEditing] = React.useState(false);

  // Create form
  const [newTitle, setNewTitle] = React.useState("");
  const [newDate, setNewDate] = React.useState(null);
  const [creating, setCreating] = React.useState(false);
  const [newImages, setNewImages] = React.useState([]);

  // Image files for editing
  const [editImages, setEditImages] = React.useState([]);

  const [editReportFile, setEditReportFile] = React.useState(null);
  const [imageFile, setImageFile] = React.useState(null);
  const [reportFile, setReportFile] = React.useState(null);
  
  // Fetch events using getEvents()
  React.useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getEvents();
        setEvents(data);
        setLoading(false);
      } catch (err) {
        // Preserve UI while surfacing basic API error context
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          setError("You are not authorized to view events. Please log in with the correct access.");
        } else {
          setError("Failed to load events. Please try again.");
        }
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Select event
  const handleSelect = async (id) => {
    try {
      const data = await getEventById(id);
      setSelectedId(id);
      setSelectedEvent(data);
      setIsEditing(false);
      setEditImages([]);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        setError("You are not authorized to view this event.");
      } else {
        setError("Failed to load event details. Please try again.");
      }
    }
  };

  // Create new event
  const handleCreate = async () => {
    if (!newTitle || !newDate) return setError("Title & date required");
    setCreating(true);
    try {
      const eventData = {
        title: newTitle,
        // Send full ISO 8601 datetime string expected by backend
        date: newDate.toISOString(),
        description: "",
        status: "planned",
      };
      const created = await createEvent(eventData, newImages);
      // Refresh events list to get latest data from backend
      const freshData = await getEvents();
      setEvents(freshData);

      // Auto-select the new event for editing
      setSelectedId(created.id);
      setSelectedEvent(created);
      setIsEditing(true);

      setNewTitle("");
      setNewDate(null);
      setNewImages([]);
      setError(null);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 400) {
        const message = err?.response?.data?.detail || err?.response?.data;
        setError(`Create failed: ${typeof message === 'string' ? message : 'Please check the title and date.'}`);
      } else if (status === 401 || status === 403) {
        setError("You are not allowed to create events.");
      } else {
        setError("Create failed. Please try again.");
      }
    } finally {
      setCreating(false);
    }
  };

  // Update event
  const handleUpdate = async (id, updated) => {
    console.log("HANDLE UPDATE CALLED", id, updated);
    try {
      // Build clean payload with only defined editable fields; omit read-only fields
      const payload = {};
      if (updated.title !== undefined) payload.title = updated.title;
      if (updated.date !== undefined && updated.date !== "") payload.date = updated.date;
      if (updated.description !== undefined) payload.description = updated.description || "";
      if (updated.status !== undefined) payload.status = updated.status;
      if (updated.location !== undefined) payload.location = updated.location || "";
      if (updated.budget !== undefined && updated.budget !== null) payload.budget = parseFloat(updated.budget) || 0;
      if (updated.participants !== undefined && updated.participants !== null) payload.participants = parseInt(updated.participants) || 0;
      if (updated.finalized !== undefined) payload.finalized = updated.finalized;

      const updatedEvent = await updateEvent(id, payload, editImages);
       // Upload PDF report if selected
       if (editReportFile) {
        try {
          const formData = new FormData();
          formData.append("pdf_file", editReportFile);
      
          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/events/${id}/upload-report/`,
            formData,
            { headers: { "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${localStorage.authToken}`,
             } }
          );
      
          setEditReportFile(null);
        } catch (e) {
          console.error("Report upload failed", e);
          // event update should NOT fail because of report
        }
      }
      
        
        
      // Refresh events list to get latest data from backend
      const freshData = await getEvents();
      setEvents(freshData);
      
      // Reload the selected event to get updated data including images
      const reloadedEvent = await getEventById(id);
      setSelectedEvent(reloadedEvent);
      setEditImages([]);
      setIsEditing(false);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 400) {
        const message = err?.response?.data?.detail || err?.response?.data;
        setError(`Update failed: ${typeof message === 'string' ? message : 'Please check the title and date.'}`);
      } else if (status === 401 || status === 403) {
        setError("You are not allowed to update events.");
      } else {
        setError("Update failed. Please try again.");
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  if (loading)
    return (
      <Typography sx={{ textAlign: "center", mt: 5 }}>Loading events...</Typography>
    );
  if (error)
    return (
      <Box sx={{ textAlign: "center", mt: 5 }}>
        <Typography sx={{ color: "red", mb: 2 }}>{error}</Typography>
        <Button
          variant="outlined"
          onClick={() => setError(null)}
          sx={{ borderColor: "#d81b60", color: "#d81b60" }}
        >
          Dismiss
        </Button>
      </Box>
    );

  return (
    <Box sx={{ p: 3 }}>
      {/* Heading */}
      <Typography
        variant="h3"
        sx={{
          color: "#fff",
          fontWeight: "bold",
          textAlign: "center",
          p: { xs: 2, sm: 3 },
          mt: 2,
          background: "#880e4f",
          borderRadius: 2,
        }}
      >
        Events
      </Typography>

      {/* Create form */}
      <Box
        sx={{
          maxWidth: 500,
          margin: "20px auto",
          display: "flex",
          gap: 1,
          alignItems: "center",
        }}
      >
        <TextField
          size="small"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Title"
          fullWidth
        />
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DatePicker
            label="Date"
            value={newDate}
            onChange={(date) => setNewDate(date)}
            slotProps={{
              textField: { size: "small", sx: { minWidth: 120 } },
            }}
          />
        </LocalizationProvider>
        <Button
          variant="contained"
          onClick={handleCreate}
          disabled={creating}
          sx={{
            bgcolor: "#d81b60",
            "&:hover": { bgcolor: "#9c1653" },
            fontWeight: "bold",
          }}
        >
          {creating ? "Creating..." : "Create"}
        </Button>
      </Box>

      {/* Events List */}
      <Box
        sx={{
          width: "100%",
          maxWidth: 500,
          bgcolor: "background.paper",
          margin: "auto",
          mt: 1,
          borderRadius: 2,
          boxShadow: 3,
        }}
      >
        <List component="nav">
          {events.map((event) => (
            <ListItemButton
              key={event.id}
              selected={selectedId === event.id}
              onClick={() => handleSelect(event.id)}
            >
              <ListItemText
                primary={event.title}
                secondary={formatDate(event.date)}
                primaryTypographyProps={{ fontWeight: "bold" }}
              />
            </ListItemButton>
          ))}
        </List>
        <Divider />
      </Box>

      {/* Selected Event */}
      {selectedEvent && (
        <Box
          sx={{
            maxWidth: 600,
            margin: "20px auto",
            p: 3,
            bgcolor: "#ffe6f0",
            borderRadius: 3,
            boxShadow: "0 4px 24px rgba(136,14,79,0.10)",
            color: "#9c1653",
            border: "2px solid #f8bbd0",
          }}
        >
          {!isEditing ? (
            <>
              <Typography
                variant="h5"
                sx={{ fontWeight: "bold", mb: 1, textAlign: "center" }}
              >
                {selectedEvent.title}
              </Typography>
              <Box sx={{ textAlign: "center", mb: 2 }}>
                <Chip
                  label={selectedEvent.status || "planned"}
                  color={
                    selectedEvent.status === "completed"
                      ? "success"
                      : selectedEvent.status === "ongoing"
                      ? "warning"
                      : selectedEvent.status === "cancelled"
                      ? "error"
                      : "default"
                  }
                  sx={{ mr: 1 }}
                />
                {selectedEvent.finalized && (
                  <Chip label="Finalized" color="primary" size="small" />
                )}
              </Box>
              <Typography
                variant="body2"
                sx={{ color: "#9c1653", mb: 1, textAlign: "center" }}
              >
                {formatDate(selectedEvent.date)}
              </Typography>
              {selectedEvent.location && (
                <Typography sx={{ textAlign: "center", mb: 1 }}>
                  Location: {selectedEvent.location}
                </Typography>
              )}
              <Typography sx={{ textAlign: "center", mb: 2 }}>
                {selectedEvent.description || "No description available."}
              </Typography>
              {(selectedEvent.budget !== undefined || selectedEvent.participants !== undefined) && (
                <Box sx={{ textAlign: "center", mb: 2 }}>
                  {selectedEvent.budget !== undefined && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      Budget: ${parseFloat(selectedEvent.budget || 0).toFixed(2)}
                    </Typography>
                  )}
                  {selectedEvent.participants !== undefined && (
                    <Typography variant="body2">
                      Participants: {selectedEvent.participants || 0}
                    </Typography>
                  )}
                </Box>
              )}
              {/* Display existing images from backend */}
              {selectedEvent.images && selectedEvent.images.length > 0 && (
                <Box sx={{ mt: 2, mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: "bold" }}>
                    Images:
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, justifyContent: "center" }}>
                    {selectedEvent.images.map((img) => (
                      <Box
                        key={img.id}
                        component="img"
                        src={img.image_url}
                        alt={`Event image ${img.id}`}
                        sx={{
                          maxWidth: "150px",
                          maxHeight: "150px",
                          borderRadius: 1,
                          border: "1px solid #f8bbd0",
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
              {selectedEvent.report?.pdf_file && (
                <Box sx={{ mt: 2, textAlign: "center" }}>
                  <Button
                    variant="outlined"
                    component="a"
                    href={selectedEvent.report.pdf_file}
                    target="_blank"
                    sx={{ borderColor: "#d81b60", color: "#d81b60" }}
                  >
                    Download Report
                  </Button>
                </Box>
)}

              <Box sx={{ textAlign: "center", mt: 2 }}>
                <Button
                  variant="contained"
                  sx={{
                    bgcolor: "#d81b60",
                    "&:hover": { bgcolor: "#9c1653" },
                    fontWeight: "bold",
                  }}
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </Button>
              </Box>
            </>
          ) : (
            <>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: "bold",
                  mb: 2,
                  color: "#9c1653",
                  textAlign: "center",
                }}
              >
                Edit Event
              </Typography>
              <TextField
                label="Title"
                value={selectedEvent.title || ""}
                onChange={(e) =>
                  setSelectedEvent({ ...selectedEvent, title: e.target.value })
                }
                fullWidth
                required
                sx={{
                  mb: 2,
                  bgcolor: "#fff",
                  borderRadius: 2,
                  "& .MuiInputLabel-root": { color: "#d81b60" },
                }}
              />
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Date"
                  value={selectedEvent.date ? new Date(selectedEvent.date) : null}
                  onChange={(newDate) =>
                    setSelectedEvent({
                      ...selectedEvent,
                      date: newDate ? newDate.toISOString() : "",
                    })
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      sx: {
                        mb: 2,
                        bgcolor: "#fff",
                        borderRadius: 2,
                        "& .MuiInputLabel-root": { color: "#d81b60" },
                      },
                    },
                  }}
                />
              </LocalizationProvider>
              <FormControl fullWidth sx={{ mb: 2, bgcolor: "#fff", borderRadius: 2 }}>
                <InputLabel sx={{ color: "#d81b60" }}>Status</InputLabel>
                <Select
                  value={selectedEvent.status || "planned"}
                  label="Status"
                  onChange={(e) =>
                    setSelectedEvent({ ...selectedEvent, status: e.target.value })
                  }
                >
                  <MenuItem value="planned">Planned</MenuItem>
                  <MenuItem value="ongoing">Ongoing</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Location"
                value={selectedEvent.location || ""}
                onChange={(e) =>
                  setSelectedEvent({ ...selectedEvent, location: e.target.value })
                }
                fullWidth
                sx={{
                  mb: 2,
                  bgcolor: "#fff",
                  borderRadius: 2,
                  "& .MuiInputLabel-root": { color: "#d81b60" },
                }}
              />
              <TextField
                label="Description"
                value={selectedEvent.description || ""}
                onChange={(e) =>
                  setSelectedEvent({
                    ...selectedEvent,
                    description: e.target.value,
                  })
                }
                fullWidth
                multiline
                rows={3}
                sx={{
                  mb: 2,
                  bgcolor: "#fff",
                  borderRadius: 2,
                  "& .MuiInputLabel-root": { color: "#d81b60" },
                }}
              />
              <TextField
                label="Budget"
                type="number"
                value={selectedEvent.budget !== undefined ? selectedEvent.budget : ""}
                onChange={(e) =>
                  setSelectedEvent({
                    ...selectedEvent,
                    budget: e.target.value ? parseFloat(e.target.value) : 0,
                  })
                }
                fullWidth
                inputProps={{ step: "0.01", min: "0" }}
                sx={{
                  mb: 2,
                  bgcolor: "#fff",
                  borderRadius: 2,
                  "& .MuiInputLabel-root": { color: "#d81b60" },
                }}
              />
              <TextField
                label="Participants"
                type="number"
                value={selectedEvent.participants !== undefined ? selectedEvent.participants : ""}
                onChange={(e) =>
                  setSelectedEvent({
                    ...selectedEvent,
                    participants: e.target.value ? parseInt(e.target.value) : 0,
                  })
                }
                fullWidth
                inputProps={{ min: "0" }}
                sx={{
                  mb: 2,
                  bgcolor: "#fff",
                  borderRadius: 2,
                  "& .MuiInputLabel-root": { color: "#d81b60" },
                }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={selectedEvent.finalized || false}
                    onChange={(e) =>
                      setSelectedEvent({
                        ...selectedEvent,
                        finalized: e.target.checked,
                      })
                    }
                  />
                }
                label="Finalized"
                sx={{ mb: 2 }}
              />
              <Box sx={{ mb: 2 }}>
                <Button
                  variant="outlined"
                  component="label"
                  fullWidth
                  sx={{
                    borderColor: "#d81b60",
                    color: "#d81b60",
                    "&:hover": { borderColor: "#9c1653", color: "#9c1653" },
                  }}
                >
                  Upload Images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setEditImages(files);
                    }}
                  />
                </Button>
                {editImages.length > 0 && (
                  <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
                    {editImages.length} file(s) selected
                  </Typography>
                )}
              </Box>
              <Box sx={{ mb: 2 }}>
                <Button
                  variant="outlined"
                  component="label"
                  fullWidth
                  sx={{
                    borderColor: "#d81b60",
                    color: "#d81b60",
                    "&:hover": { borderColor: "#9c1653", color: "#9c1653" },
                  }}
                >
                  Upload Report (PDF)
                  <input
                    type="file"
                    accept="application/pdf"
                    hidden
                    onChange={(e) => setEditReportFile(e.target.files[0])}
                  />
                </Button>
                {editReportFile && (
                  <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
                    Selected report: {editReportFile.name}
                  </Typography>
                )}
              </Box>

              <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                <Button
                  variant="outlined"
                  sx={{
                    borderColor: "#d81b60",
                    color: "#d81b60",
                    "&:hover": { borderColor: "#9c1653", color: "#9c1653" },
                  }}
                  onClick={() => {
                    setIsEditing(false);
                    setEditImages([]);
                    // Reload event to discard changes
                    handleSelect(selectedEvent.id);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  sx={{
                    bgcolor: "#d81b60",
                    "&:hover": { bgcolor: "#9c1653" },
                    fontWeight: "bold",
                  }}
                  onClick={() => {
                    console.log("SAVE CLICKED", selectedEvent);
                    handleUpdate(selectedEvent.id, selectedEvent);
                  }}
                >
                  Save Changes
                </Button>
              </Box>
            </>
          )}
        </Box>
      )}
    </Box>
  );
}