import "./index.css";
import App from "./App";

import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";

import QueryProvider from "@/provider/queryProvider";
import { AuthProvider } from "@/provider/authContext";
import ErrorBoundary from "@/components/error-boundary";
import { ToastProvider } from "@/components/toast-provider";
import Text from "@/components/text";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <QueryProvider>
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
        </QueryProvider>
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
);
