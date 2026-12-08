import React from "react";
import { createRoot } from "react-dom/client";
import { FlowPilotApp } from "./ui/FlowPilotApp.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <FlowPilotApp />
  </React.StrictMode>,
);
