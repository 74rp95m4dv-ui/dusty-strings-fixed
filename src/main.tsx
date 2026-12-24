import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/design-system.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./styles/night.css";
import "./styles/wealth.css";
import "./styles/directory.css";
import "./styles/musicRow.css";
import { loadMotion } from "./components/SettingsModal";

document.documentElement.classList.toggle("still-room", loadMotion());
ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
import "./styles/atelier.css";
import "./styles/tourDesk.css";

import "./styles/home.css";
