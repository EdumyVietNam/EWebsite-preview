import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/app/styles/index.css";
import "@/app/styles/global.scss";
import App from "@/app/App";
import { initializeI18n } from "@/shared/lib/i18n/config";

const renderApp = () => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
};

void initializeI18n()
  .catch((error: unknown) => {
    console.error("Unable to initialize internationalization.", error);
  })
  .finally(renderApp);
