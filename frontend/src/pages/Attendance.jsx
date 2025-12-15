import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Avatar,
  Checkbox,
  FormControlLabel,
  Badge,
} from "@mui/material";
import * as React from "react";
import {
  AddIcon,
  EditIcon,
  DeleteIcon,
  PeopleIcon,
  EventIcon,
  CheckCircleIcon,
  CancelIcon,
  PersonAddIcon,
} from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";

// Mock data for attendance functionality
const mockEvents = [
  {
    id: 1,
    title: "Orientation Meeting",
    date: "2025-10-15T14:00:00Z",
    location: "Main Auditorium",
    status: "completed",
  },
  {
    id: 2,
    title: "Tech Workshop",
    date: "2025-10-20T10:00:00Z",
    location: "Computer Lab",
    status: "planned",
  },
  {
    id: 3,
    title: "Monthly Meeting",
    date: "2025-10-25T16:00:00Z",
    location: "Conference Room",
    status: "planned",
  },
];

const mockMembers = [
  { id: 1, name: "John Doe", email: "john.doe@university.edu" },
  { id: 2, name: "Jane Smith", email: "jane.smith@university.edu" },
  { id: 3, name: "Mike Johnson", email: "mike.j@university.edu" },
  { id: 4, name: "Sarah Wilson", email: "sarah.w@university.edu" },
];

const mockAttendance = [
  {
    id: 1,
    eventId: 1,
    eventTitle: "Orientation Meeting",
    eventDate: "2025-10-15T14:00:00Z",
    attendees: [
      { memberId: 1, name: "John Doe", status: "present", checkInTime: "2025-10-15T14:05:00Z" },
      { memberId: 2, name: "Jane Smith", status: "present", checkInTime: "2025-10-15T14:02:00Z" },
      { memberId: 3, name: "Mike Johnson", status: "absent" },
      { memberId: 4, name: "Sarah Wilson", status: "late", checkInTime: "2025-10-15T14:15:00Z" },
    ],
  },
];

export default function Attendance() {
  const [events, setEvents] = React.useState(mockEvents);
  const [members, setMembers] = React.useState(mockMembers);
  const [attendance, setAttendance] = React.useState(mockAttendance);
  const [createEventDialogOpen, setCreateEventDialogOpen] = React.useState(false);
  const [takeAttendanceDialogOpen, setTakeAttendanceDialogOpen] = React.useState(false);
  const [selectedEvent, setSelectedEvent] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [filter, setFilter] = React.useState("all");

  // Form state for new event
  const [eventForm, setEventForm] = React.useState({
    title: "",
    date: null,
    location: "",
    status: "planned",
  });

  // Form state for attendance
  const [attendanceForm, setAttendanceForm] = React.useState({});

  const handleCreateEvent = () => {
    if (!eventForm.title || !eventForm.date) {
      setError("Title and date are required");
      return;
    }

    const newEvent = {
      id: Date.now(),
      ...eventForm,
      date: eventForm.date.toISOString(),
    };

    setEvents((prev) => [newEvent, ...prev]);
    
    // Reset form
    setEventForm({
      title: "",
      date: null,
      location: "",
      status: "planned",
    });
    setCreateEventDialogOpen(false);
    setError(null);
  };

  const handleTakeAttendance = (event) => {
    setSelectedEvent(event);
    
    // Initialize attendance form with all members marked as absent
    const initialAttendance = {};
    members.forEach((member) => {
      initialAttendance[member.id] = {
        status: "absent",
        checkInTime: null,
      };
    });
    setAttendanceForm(initialAttendance);
    setTakeAttendanceDialogOpen(true);
  };

  const handleSubmitAttendance = () => {
    const newAttendance = {
      id: Date.now(),
      eventId: selectedEvent.id,
      eventTitle: selectedEvent.title,
      eventDate: selectedEvent.date,
      attendees: members.map((member) => ({
        memberId: member.id,
        name: member.name,
        status: attendanceForm[member.id]?.status || "absent",
        checkInTime: attendanceForm[member.id]?.checkInTime || null,
      })),
    };

    setAttendance((prev) => [newAttendance, ...prev]);
    setTakeAttendanceDialogOpen(false);
    setSelectedEvent(null);
    setAttendanceForm({});
  };

  const handleAttendanceChange = (memberId, field, value) => {
    setAttendanceForm((prev) => ({
      ...prev,
      [memberId]: {
        ...prev[memberId],
        [field]: value,
      },
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "present": return "success";
      case "late": return "warning";
      case "absent": return "error";
      default: return "default";
    }
  };

  const getEventStatusColor = (status) => {
    switch (status) {
      case "completed": return "success";
      case "ongoing": return "warning";
      case "planned": return "primary";
      case "cancelled": return "error";
      default: return "default";
    }
  };

  const filteredEvents = events.filter((event) => {
    if (filter === "all") return true;
    return event.status === filter;
  });

  const stats = {
    totalEvents: events.length,
    completedEvents: events.filter((e) => e.status === "completed").length,
    upcomingEvents: events.filter((e) => e.status === "planned").length,
    totalAttendance: attendance.reduce((sum, a) => sum + a.attendees.length, 0),
  };

  const getAttendanceForEvent = (eventId) => {
    return attendance.find((a) => a.eventId === eventId);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3, minHeight: "100vh", bgcolor: "#f5f5f5" }}>
        {/* Header */}
        <Box
          sx={{
            bgcolor: "#880e4f",
            color: "white",
            p: 3,
            borderRadius: 2,
            mb: 3,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: "bold" }}>
            Attendance Management
          </Typography>
          <Fab
            color="secondary"
            onClick={() => setCreateEventDialogOpen(true)}
            sx={{
              bgcolor: "#d81b60",
              "&:hover": { bgcolor: "#9c1653" },
            }}
          >
            <AddIcon />
          </Fab>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <EventIcon sx={{ color: "primary.main", mr: 1 }} />
                  <Typography variant="h6">Total Events</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "primary.main" }}>
                  {stats.totalEvents}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <CheckCircleIcon sx={{ color: "success.main", mr: 1 }} />
                  <Typography variant="h6">Completed</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "success.main" }}>
                  {stats.completedEvents}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <EventIcon sx={{ color: "warning.main", mr: 1 }} />
                  <Typography variant="h6">Upcoming</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "warning.main" }}>
                  {stats.upcomingEvents}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <PeopleIcon sx={{ color: "info.main", mr: 1 }} />
                  <Typography variant="h6">Total Attendance</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "info.main" }}>
                  {stats.totalAttendance}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Filters
            </Typography>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Filter Events</InputLabel>
              <Select
                value={filter}
                label="Filter Events"
                onChange={(e) => setFilter(e.target.value)}
              >
                <MenuItem value="all">All Events</MenuItem>
                <MenuItem value="planned">Planned</MenuItem>
                <MenuItem value="ongoing">Ongoing</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </CardContent>
        </Card>

        {/* Events Table */}
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Events ({filteredEvents.length})
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Event</TableCell>
                    <TableCell>Date & Time</TableCell>
                    <TableCell>Location</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Attendance</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredEvents.map((event) => {
                    const eventAttendance = getAttendanceForEvent(event.id);
                    const presentCount = eventAttendance ? 
                      eventAttendance.attendees.filter(a => a.status === "present" || a.status === "late").length : 0;
                    const totalCount = eventAttendance ? eventAttendance.attendees.length : members.length;

                    return (
                      <TableRow key={event.id}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                            {event.title}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(event.date).toLocaleDateString()} at{" "}
                            {new Date(event.date).toLocaleTimeString()}
                          </Typography>
                        </TableCell>
                        <TableCell>{event.location}</TableCell>
                        <TableCell>
                          <Chip
                            label={event.status}
                            color={getEventStatusColor(event.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {eventAttendance ? (
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                              <Typography variant="body2" sx={{ mr: 1 }}>
                                {presentCount}/{totalCount}
                              </Typography>
                              <Chip
                                label={`${Math.round((presentCount / totalCount) * 100)}%`}
                                color={presentCount / totalCount > 0.7 ? "success" : presentCount / totalCount > 0.5 ? "warning" : "error"}
                                size="small"
                              />
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Not taken
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="center">
                          {event.status === "completed" ? (
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleTakeAttendance(event)}
                            >
                              View Attendance
                            </Button>
                          ) : (
                            <Button
                              size="small"
                              variant="contained"
                              onClick={() => handleTakeAttendance(event)}
                              sx={{
                                bgcolor: "#d81b60",
                                "&:hover": { bgcolor: "#9c1653" },
                              }}
                            >
                              Take Attendance
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Create Event Dialog */}
        <Dialog
          open={createEventDialogOpen}
          onClose={() => setCreateEventDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Create New Event</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Event Title"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DateTimePicker
                  label="Date & Time"
                  value={eventForm.date}
                  onChange={(date) => setEventForm({ ...eventForm, date })}
                  slotProps={{
                    textField: { fullWidth: true, required: true },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  value={eventForm.location}
                  onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateEventDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleCreateEvent}
              variant="contained"
              sx={{
                bgcolor: "#d81b60",
                "&:hover": { bgcolor: "#9c1653" },
              }}
            >
              Create Event
            </Button>
          </DialogActions>
        </Dialog>

        {/* Take Attendance Dialog */}
        <Dialog
          open={takeAttendanceDialogOpen}
          onClose={() => setTakeAttendanceDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Take Attendance - {selectedEvent?.title}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {selectedEvent?.location} • {selectedEvent?.date ? new Date(selectedEvent.date).toLocaleDateString() : ""}
            </Typography>
            
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Member</TableCell>
                    <TableCell align="center">Present</TableCell>
                    <TableCell align="center">Late</TableCell>
                    <TableCell align="center">Absent</TableCell>
                    <TableCell>Check-in Time</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Avatar sx={{ bgcolor: "primary.main", mr: 2, width: 32, height: 32 }}>
                            {member.name.split(" ").map((n) => n[0]).join("")}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                              {member.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {member.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Checkbox
                          checked={attendanceForm[member.id]?.status === "present"}
                          onChange={(e) => handleAttendanceChange(member.id, "status", e.target.checked ? "present" : "absent")}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Checkbox
                          checked={attendanceForm[member.id]?.status === "late"}
                          onChange={(e) => handleAttendanceChange(member.id, "status", e.target.checked ? "late" : "absent")}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Checkbox
                          checked={attendanceForm[member.id]?.status === "absent"}
                          onChange={(e) => handleAttendanceChange(member.id, "status", e.target.checked ? "absent" : "present")}
                        />
                      </TableCell>
                      <TableCell>
                        {(attendanceForm[member.id]?.status === "present" || attendanceForm[member.id]?.status === "late") && (
                          <TextField
                            type="time"
                            size="small"
                            value={attendanceForm[member.id]?.checkInTime ? new Date(attendanceForm[member.id].checkInTime).toTimeString().slice(0, 5) : ""}
                            onChange={(e) => {
                              const timeValue = e.target.value;
                              if (timeValue) {
                                const today = new Date();
                                const [hours, minutes] = timeValue.split(':');
                                const checkInTime = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes);
                                handleAttendanceChange(member.id, "checkInTime", checkInTime.toISOString());
                              }
                            }}
                            InputLabelProps={{ shrink: true }}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTakeAttendanceDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSubmitAttendance}
              variant="contained"
              sx={{
                bgcolor: "#d81b60",
                "&:hover": { bgcolor: "#9c1653" },
              }}
            >
              Submit Attendance
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}
