import { Box, Typography } from "@mui/material";
import React from "react";

export default function Dashboard() {
  return (
    <Box
      sx={{
        p: 0,
        m: 0,
        bgcolor: "#880e4f",
        minHeight: "100vh",
        minWidth: "100vw",
        color: "#fff",
        overflow: "hidden",
      }}
    >
      <Typography
        variant="h3"
        sx={{
          color: "#fff",
            fontWeight: "bold",
          p: { xs: 2, sm: 3 },
          m: 0,
          fontSize: { xs: '1.5rem', sm: '2.5rem', md: '3rem', lg: '3.5rem' },
          textAlign: { xs: 'center', sm: 'left' },
          }}
        >
        Dashboard
        </Typography>
      {/* Responsive Google Calendar Embed for Mobile */}
      <div
        style={{
          width: "100vw",
          height: "calc(100vh - 60px)",
          overflow: "auto",
          border: "none",
          borderRadius: 0,
          boxShadow: "none",
          margin: 0,
          padding: 0,
          background: "#880e4f",
                display: "flex",
                flexDirection: "column",
        }}
      >
        <iframe
          src="https://calendar.google.com/calendar/embed?src=youremail%40gmail.com&ctz=Asia%2FDubai&bgcolor=%23880e4f"
          style={{
            border: 0,
            width: '100vw',
            minWidth: 320,
            maxWidth: '100vw',
            height: '100%',
            minHeight: 300,
            maxHeight: '100%',
            display: 'block',
            background: '#880e4f',
          }}
          frameBorder="0"
          scrolling="auto"
          title="ACM-W Council Calendar"
          allowFullScreen
        ></iframe>
      </div>
    </Box>
  );
}
