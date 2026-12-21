import "./index.css";
import App from "./App";

import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./provider/authContext";
import Text from "./components/text";
import ErrorBoundary from "@/components/error-boundary";
import { ToastProvider } from "@/components/toast-provider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <Suspense
              fallback={
                <div className="grid min-h-svh place-items-center">
                  <Text>Loading...</Text>
                </div>
              }
            >
              <App />
            </Suspense>
          </AuthProvider>
        </QueryClientProvider>
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
);
