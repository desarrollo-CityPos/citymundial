import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css"; // Aquí es donde Tailwind inyecta sus estilos

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
