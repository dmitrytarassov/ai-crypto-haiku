import { createElement, StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./styles/globals.scss";

createRoot(document.getElementById("root")!).render(
  createElement(StrictMode, null, createElement(App)),
);
