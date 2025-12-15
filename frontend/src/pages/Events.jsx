import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  TextField,
  Button,
} from "@mui/material";
import * as React from "react";
import {
  getEvents,
  createEvent,
  getEventById,
  updateEvent,
} from "../services/events";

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

  // Fetch events
  React.useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getEvents();
        setEvents(data);
        setLoading(false);
      } catch (err) {
        setError("Failed to load events");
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
    } catch (err) {
      setError("Failed to load event details");
    }
  };

  // Create new event
const handleCreate = async () => {
  if (!newTitle || !newDate) return setError("Title & date required");
  setCreating(true);
  try {
    const created = await createEvent({
      title: newTitle,
      date: newDate.toISOString().split("T")[0],
      description: "",
    });
    // Add to list
    setEvents((prev) => [created, ...prev]);

    // Auto-select the new event for editing
    setSelectedId(created.id);
    setSelectedEvent(created);
    setIsEditing(true);

    setNewTitle("");
    setNewDate(null);
    setError(null);
  } catch (err) {
    setError("Create failed");
  } finally {
    setCreating(false);
  }
};

  // Update event
  const handleUpdate = async (id, updated) => {
    try {
      const updatedEvent = await updateEvent(id, updated);
      setEvents((prev) =>
        prev.map((ev) => (ev.id === id ? updatedEvent : ev))
      );
      if (selectedId === id) {
        setSelectedEvent(updatedEvent);
        setIsEditing(false);
      }
    } catch (err) {
      setError("Update failed");
    }
  };

  if (loading)
    return (
      <Typography sx={{ textAlign: "center", mt: 5 }}>Loading events...</Typography>
    );
  if (error)
    return (
      <Typography sx={{ textAlign: "center", mt: 5, color: "red" }}>{error}</Typography>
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
                secondary={event.date}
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
            maxWidth: 500,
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
              <Typography
                variant="body2"
                sx={{ color: "#9c1653", mb: 1, textAlign: "center" }}
              >
                {selectedEvent.date}
              </Typography>
              <Typography sx={{ textAlign: "center" }}>
                {selectedEvent.description || "No description available."}
              </Typography>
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
                value={selectedEvent.title}
                onChange={(e) =>
                  setSelectedEvent({ ...selectedEvent, title: e.target.value })
                }
                fullWidth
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
  value={
    selectedEvent.date ? new Date(selectedEvent.date) : null
  }
  onChange={(newDate) =>
    setSelectedEvent({
      ...selectedEvent,
      date: newDate
        ? newDate.toISOString().split("T")[0]
        : "",
    })
  }
  slotProps={{
    textField: {
      fullWidth: true,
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
              <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                <Button
                  variant="outlined"
                  sx={{
                    borderColor: "#d81b60",
                    color: "#d81b60",
                    "&:hover": { borderColor: "#9c1653", color: "#9c1653" },
                  }}
                  onClick={() => setIsEditing(false)}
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
                  onClick={() =>
                    handleUpdate(selectedEvent.id, selectedEvent)
                  }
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
