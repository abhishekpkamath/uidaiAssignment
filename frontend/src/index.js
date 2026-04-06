import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";

import "./App.css";

// Browsers do not treat http://0.0.0.0 as a secure context, so Web Crypto (crypto.subtle) stays disabled.
if (window.location.hostname === "0.0.0.0") {
  const { protocol, port, pathname, search, hash } = window.location;
  const portPart = port ? `:${port}` : "";
  window.location.replace(
    `${protocol}//localhost${portPart}${pathname}${search}${hash}`
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);