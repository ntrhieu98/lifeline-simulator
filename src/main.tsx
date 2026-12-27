import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@/styles/theme.css";

const queryClient = new QueryClient();
const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing #root element");
}

const Screen = new URLSearchParams(location.search).get("apartment") === "1"
  ? lazy(() => import("@/features/apartment/Apartment"))
  : App;

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <div>
        <Suspense fallback={<p>Đang mở Một Đời…</p>}>
          <Screen />
        </Suspense>
      </div>
    </QueryClientProvider>
  </StrictMode>,
);
