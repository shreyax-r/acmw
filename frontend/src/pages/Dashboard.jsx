import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, Chip, CircularProgress } from "@mui/material";
import axios from "../utils/axios";

const BRAND = "#880e4f";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const STATUS_COLORS = {
  planned:   { bg: "#e8f4fd", color: "#1565c0" },
  ongoing:   { bg: "#fff8e1", color: "#f57f17" },
  completed: { bg: "#e8f5e9", color: "#2e7d32" },
  cancelled: { bg: "#fce4ec", color: "#c62828" },
};

function normalizeListResponse(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [today] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    let ignore = false;
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await axios.get("events/");
        if (!ignore) setEvents(normalizeListResponse(res.data));
      } catch {
        // silently fail
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchEvents();
    return () => { ignore = true; };
  }, []);

  // Build a map of date string -> events
  const eventsByDate = {};
  events.forEach((ev) => {
    if (!ev.date) return;
    const d = ev.date.slice(0, 10); // "YYYY-MM-DD"
    if (!eventsByDate[d]) eventsByDate[d] = [];
    eventsByDate[d].push(ev);
  });

  // Calendar grid
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
    setSelectedDay(null);
  };

  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

  const selectedDateStr = selectedDay
    ? `${currentYear}-${String(currentMonth+1).padStart(2,"0")}-${String(selectedDay).padStart(2,"0")}`
    : null;

  const selectedEvents = selectedDateStr ? (eventsByDate[selectedDateStr] || []) : [];

  // Upcoming events (next 5)
  const upcoming = events
    .filter(ev => ev.date && ev.date.slice(0,10) >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: "#fafafa", minHeight: "100vh" }}>

      {/* ── Header ── */}
      <Box sx={{
        mb: 4, borderRadius: 3, overflow: "hidden",
        background: `linear-gradient(135deg, #6a0d3d 0%, ${BRAND} 60%, #c4206e 100%)`,
        boxShadow: `0 8px 32px ${BRAND}40`,
        position: "relative",
      }}>
        <Box sx={{ px: 4, py: 3 }}>
          <Typography variant="h4" sx={{ color: "#fff", fontWeight: 800, letterSpacing: "-0.5px" }}>
            Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.75)", mt: 0.5 }}>
            {MONTHS[today.getMonth()]} {today.getDate()}, {today.getFullYear()}
          </Typography>
        </Box>
        <Box sx={{ position: "absolute", right: -30, top: -30, width: 160, height: 160, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.07)" }} />
        <Box sx={{ position: "absolute", right: 60, bottom: -40, width: 100, height: 100, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.05)" }} />
      </Box>

      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>

        {/* ── Calendar ── */}
        <Paper elevation={0} sx={{ flex: "1 1 400px", borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>

          {/* Month nav */}
          <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fff" }}>
            <button onClick={prevMonth} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: BRAND, fontWeight: 700 }}>‹</button>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>
              {MONTHS[currentMonth]} {currentYear}
            </Typography>
            <button onClick={nextMonth} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: BRAND, fontWeight: 700 }}>›</button>
          </Box>

          <Box sx={{ p: 2 }}>
            {/* Day headers */}
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", mb: 1 }}>
              {DAYS.map(d => (
                <Box key={d} sx={{ textAlign: "center", fontSize: "0.72rem", fontWeight: 700, color: "#999", py: 0.5, textTransform: "uppercase" }}>
                  {d}
                </Box>
              ))}
            </Box>

            {/* Date cells */}
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
              {cells.map((day, idx) => {
                if (!day) return <Box key={idx} />;
                const dateStr = `${currentYear}-${String(currentMonth+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
                const hasEvents = !!eventsByDate[dateStr];
                const isToday = dateStr === todayStr;
                const isSelected = day === selectedDay;

                return (
                  <Box
                    key={idx}
                    onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                    sx={{
                      textAlign: "center",
                      py: 1,
                      borderRadius: 2,
                      cursor: hasEvents ? "pointer" : "default",
                      bgcolor: isSelected ? BRAND : isToday ? "#f9eef4" : "transparent",
                      color: isSelected ? "#fff" : isToday ? BRAND : "#333",
                      fontWeight: isToday || isSelected ? 700 : 400,
                      fontSize: "0.85rem",
                      position: "relative",
                      "&:hover": hasEvents ? { bgcolor: isSelected ? BRAND : "#f9eef4" } : {},
                      transition: "background 0.15s",
                    }}
                  >
                    {day}
                    {hasEvents && (
                      <Box sx={{
                        width: 5, height: 5, borderRadius: "50%",
                        bgcolor: isSelected ? "#fff" : BRAND,
                        mx: "auto", mt: "2px",
                      }} />
                    )}
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Selected day events */}
          {selectedDay && (
            <Box sx={{ px: 3, pb: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: BRAND, mb: 1 }}>
                {MONTHS[currentMonth]} {selectedDay}
              </Typography>
              {selectedEvents.length === 0 ? (
                <Typography variant="body2" sx={{ color: "#aaa" }}>No events on this day.</Typography>
              ) : (
                selectedEvents.map((ev) => (
                  <Box key={ev.id} sx={{ mb: 1, p: 1.5, borderRadius: 2, bgcolor: "#fdf6fa", borderLeft: `3px solid ${BRAND}` }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: "#1a1a2e" }}>{ev.title}</Typography>
                    {ev.location && <Typography variant="caption" sx={{ color: "#777" }}>📍 {ev.location}</Typography>}
                    {ev.status && (
                      <Chip label={ev.status} size="small"
                        sx={{ mt: 0.5, ml: 0.5, bgcolor: STATUS_COLORS[ev.status]?.bg || "#f5f5f5", color: STATUS_COLORS[ev.status]?.color || "#333", fontWeight: 600, fontSize: "0.65rem", height: 18, textTransform: "capitalize" }} />
                    )}
                  </Box>
                ))
              )}
            </Box>
          )}
        </Paper>

        {/* ── Upcoming Events ── */}
        <Paper elevation={0} sx={{ flex: "1 1 280px", borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)", alignSelf: "flex-start" }}>
          <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, bgcolor: "#fff", display: "flex", alignItems: "center", gap: 1.5 }}>
            
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>Upcoming Events</Typography>
            {loading && <CircularProgress size={16} sx={{ color: BRAND }} />}
          </Box>

          <Box sx={{ p: 2 }}>
            {upcoming.length === 0 && !loading && (
              <Typography variant="body2" sx={{ color: "#aaa", textAlign: "center", py: 3 }}>No upcoming events.</Typography>
            )}
            {upcoming.map((ev) => (
              <Box key={ev.id} sx={{ mb: 2, p: 1.5, borderRadius: 2, bgcolor: "#fdf6fa", borderLeft: `3px solid ${BRAND}` }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#1a1a2e" }}>{ev.title}</Typography>
                <Typography variant="caption" sx={{ color: "#777", display: "block" }}>
                 {new Date(ev.date).toLocaleDateString()}
                </Typography>
                {ev.location && (
                  <Typography variant="caption" sx={{ color: "#777", display: "block" }}>
                    {ev.location}
                  </Typography>
                )}
                <Chip label={ev.status} size="small"
                  sx={{ mt: 0.5, bgcolor: STATUS_COLORS[ev.status]?.bg || "#f5f5f5", color: STATUS_COLORS[ev.status]?.color || "#333", fontWeight: 600, fontSize: "0.65rem", height: 18, textTransform: "capitalize" }} />
              </Box>
            ))}
          </Box>
        </Paper>

      </Box>
    </Box>
  );
}