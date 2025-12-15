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
  Switch,
  FormControlLabel,
  Badge,
} from "@mui/material";
import * as React from "react";
import {
  AddIcon,
  EditIcon,
  DeleteIcon,
  PeopleIcon,
  SchoolIcon,
  WorkIcon,
  EmailIcon,
  PhoneIcon,
} from "@mui/icons-material";

// Mock data for membership functionality
const mockMembers = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@university.edu",
    phone: "+1 (555) 123-4567",
    position: "President",
    team: ["core"],
    alumni: false,
    joinDate: "2023-09-01",
    status: "active",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane.smith@university.edu",
    phone: "+1 (555) 234-5678",
    position: "Vice President",
    team: ["core", "secretary"],
    alumni: false,
    joinDate: "2023-09-01",
    status: "active",
  },
  {
    id: 3,
    name: "Mike Johnson",
    email: "mike.j@university.edu",
    phone: "+1 (555) 345-6789",
    position: "Technical Lead",
    team: ["tech"],
    alumni: false,
    joinDate: "2023-10-15",
    status: "active",
  },
  {
    id: 4,
    name: "Sarah Wilson",
    email: "sarah.w@alumni.edu",
    phone: "+1 (555) 456-7890",
    position: "Former Secretary",
    team: ["secretary"],
    alumni: true,
    joinDate: "2022-09-01",
    status: "alumni",
  },
];

const teamOptions = [
  { value: "core", label: "Core" },
  { value: "secretary", label: "Secretary" },
  { value: "creative", label: "Creative" },
  { value: "membership", label: "Membership" },
  { value: "tech", label: "Technical" },
  { value: "marketing", label: "Marketing" },
  { value: "devops", label: "DevOps" },
  { value: "manager", label: "Manager" },
  { value: "other", label: "Other" },
];

export default function Membership() {
  const [members, setMembers] = React.useState(mockMembers);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [selectedMember, setSelectedMember] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [filter, setFilter] = React.useState("all");

  // Form state for new member
  const [memberForm, setMemberForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    position: "",
    team: [],
    alumni: false,
    status: "active",
  });

  const handleCreateMember = () => {
    if (!memberForm.name || !memberForm.email) {
      setError("Name and email are required");
      return;
    }

    const newMember = {
      id: Date.now(),
      ...memberForm,
      joinDate: new Date().toISOString().split("T")[0],
    };

    setMembers((prev) => [newMember, ...prev]);
    
    // Reset form
    setMemberForm({
      name: "",
      email: "",
      phone: "",
      position: "",
      team: [],
      alumni: false,
      status: "active",
    });
    setCreateDialogOpen(false);
    setError(null);
  };

  const handleEditMember = (member) => {
    setSelectedMember(member);
    setMemberForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      position: member.position,
      team: member.team,
      alumni: member.alumni,
      status: member.status,
    });
    setEditDialogOpen(true);
  };

  const handleUpdateMember = () => {
    if (!memberForm.name || !memberForm.email) {
      setError("Name and email are required");
      return;
    }

    setMembers((prev) =>
      prev.map((member) =>
        member.id === selectedMember.id
          ? { ...member, ...memberForm }
          : member
      )
    );

    setEditDialogOpen(false);
    setSelectedMember(null);
    setError(null);
  };

  const handleDeleteMember = (id) => {
    setMembers((prev) => prev.filter((member) => member.id !== id));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active": return "success";
      case "inactive": return "warning";
      case "alumni": return "info";
      default: return "default";
    }
  };

  const getTeamColor = (team) => {
    switch (team) {
      case "core": return "error";
      case "tech": return "primary";
      case "creative": return "secondary";
      case "marketing": return "warning";
      default: return "default";
    }
  };

  const filteredMembers = members.filter((member) => {
    if (filter === "all") return true;
    if (filter === "alumni") return member.alumni;
    if (filter === "active") return member.status === "active" && !member.alumni;
    return member.status === filter;
  });

  const stats = {
    total: members.length,
    active: members.filter((m) => m.status === "active" && !m.alumni).length,
    alumni: members.filter((m) => m.alumni).length,
    teams: [...new Set(members.flatMap((m) => m.team))].length,
  };

  return (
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
          Membership Management
        </Typography>
        <Fab
          color="secondary"
          onClick={() => setCreateDialogOpen(true)}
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
                <PeopleIcon sx={{ color: "primary.main", mr: 1 }} />
                <Typography variant="h6">Total Members</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "primary.main" }}>
                {stats.total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <SchoolIcon sx={{ color: "success.main", mr: 1 }} />
                <Typography variant="h6">Active Members</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "success.main" }}>
                {stats.active}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <WorkIcon sx={{ color: "info.main", mr: 1 }} />
                <Typography variant="h6">Alumni</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "info.main" }}>
                {stats.alumni}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <PeopleIcon sx={{ color: "warning.main", mr: 1 }} />
                <Typography variant="h6">Teams</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "warning.main" }}>
                {stats.teams}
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
            <InputLabel>Filter Members</InputLabel>
            <Select
              value={filter}
              label="Filter Members"
              onChange={(e) => setFilter(e.target.value)}
            >
              <MenuItem value="all">All Members</MenuItem>
              <MenuItem value="active">Active Members</MenuItem>
              <MenuItem value="alumni">Alumni</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      {/* Members Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Members ({filteredMembers.length})
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Member</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Position</TableCell>
                  <TableCell>Teams</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Join Date</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Badge
                          overlap="circular"
                          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                          badgeContent={
                            member.alumni ? (
                              <Chip label="Alumni" size="small" color="info" />
                            ) : null
                          }
                        >
                          <Avatar sx={{ bgcolor: "primary.main", mr: 2 }}>
                            {member.name.split(" ").map((n) => n[0]).join("")}
                          </Avatar>
                        </Badge>
                        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                          {member.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Box sx={{ display: "flex", alignItems: "center", mb: 0.5 }}>
                          <EmailIcon sx={{ fontSize: 16, mr: 0.5, color: "text.secondary" }} />
                          <Typography variant="body2">{member.email}</Typography>
                        </Box>
                        {member.phone && (
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <PhoneIcon sx={{ fontSize: 16, mr: 0.5, color: "text.secondary" }} />
                            <Typography variant="body2">{member.phone}</Typography>
                          </Box>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>{member.position}</TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {member.team.map((team) => (
                          <Chip
                            key={team}
                            label={teamOptions.find((t) => t.value === team)?.label || team}
                            color={getTeamColor(team)}
                            size="small"
                          />
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={member.status}
                        color={getStatusColor(member.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{member.joinDate}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditMember(member)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteMember(member.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Create Member Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add New Member</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={memberForm.name}
                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={memberForm.email}
                onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={memberForm.phone}
                onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Position"
                value={memberForm.position}
                onChange={(e) => setMemberForm({ ...memberForm, position: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Teams</InputLabel>
                <Select
                  multiple
                  value={memberForm.team}
                  label="Teams"
                  onChange={(e) => setMemberForm({ ...memberForm, team: e.target.value })}
                >
                  {teamOptions.map((team) => (
                    <MenuItem key={team.value} value={team.value}>
                      {team.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={memberForm.alumni}
                    onChange={(e) => setMemberForm({ ...memberForm, alumni: e.target.checked })}
                  />
                }
                label="Alumni Member"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleCreateMember}
            variant="contained"
            sx={{
              bgcolor: "#d81b60",
              "&:hover": { bgcolor: "#9c1653" },
            }}
          >
            Add Member
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Member</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={memberForm.name}
                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={memberForm.email}
                onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={memberForm.phone}
                onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Position"
                value={memberForm.position}
                onChange={(e) => setMemberForm({ ...memberForm, position: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Teams</InputLabel>
                <Select
                  multiple
                  value={memberForm.team}
                  label="Teams"
                  onChange={(e) => setMemberForm({ ...memberForm, team: e.target.value })}
                >
                  {teamOptions.map((team) => (
                    <MenuItem key={team.value} value={team.value}>
                      {team.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={memberForm.alumni}
                    onChange={(e) => setMemberForm({ ...memberForm, alumni: e.target.checked })}
                  />
                }
                label="Alumni Member"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleUpdateMember}
            variant="contained"
            sx={{
              bgcolor: "#d81b60",
              "&:hover": { bgcolor: "#9c1653" },
            }}
          >
            Update Member
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
