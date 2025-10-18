import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",  // or just omit if you want default light
    primary: {
      main: "#D81B60",  // a nice magenta/pink shade
    },
    secondary: {
      main: "#AD1457",  // a darker pink for accents
    },
    background: {
      default: "#fff0f6",  // light pink background for the whole app
      paper: "#fce4ec",    // a slightly darker pink for cards/panels
    },
    text: {
      primary: "#880e4f",  // dark magenta for text
      secondary: "#ad1457",
    },
  },
});

export default theme;
