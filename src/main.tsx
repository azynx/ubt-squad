import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Dev-only isolated gallery; excluded from production routing and student navigation.
if (import.meta.env.DEV && window.location.pathname === "/dev/math-visuals") {
  import("./features/mathVisuals/MathVisualGallery").then(
    ({ MathVisualGallery }) => {
      createRoot(document.getElementById("root")!).render(
        <StrictMode>
          <MathVisualGallery />
        </StrictMode>,
      );
    },
  );
} else if (
  import.meta.env.DEV &&
  window.location.pathname === "/dev/history-sources"
) {
  import("./features/historySources/HistorySourcesGallery").then(
    ({ HistorySourcesGallery }) => {
      createRoot(document.getElementById("root")!).render(
        <StrictMode>
          <HistorySourcesGallery />
        </StrictMode>,
      );
    },
  );
} else {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
