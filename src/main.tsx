import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/design-system.css";
import "@fontsource/lobster/latin-400.css";
import "@fontsource/oswald/latin-600.css";
import "@fontsource/lora/latin-400.css";
import "@fontsource/lora/latin-700.css";
import "@fontsource/special-elite/latin-400.css";
import "./styles/honky.css";
import { loadMotion } from "./components/SettingsModal";

document.documentElement.classList.toggle("still-room", loadMotion());
ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
