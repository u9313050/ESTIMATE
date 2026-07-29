import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { locale } from "devextreme/localization";
import "devextreme/dist/css/dx.light.css";
import "./styles/tokens.css";
import "./styles/global.css";
import App from "./App";
import { AuthProvider } from "./stores/authStore";
import { applyStoredThemeColor } from "./services/themeService";

const queryClient = new QueryClient();

locale("ko-KR");
applyStoredThemeColor();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
