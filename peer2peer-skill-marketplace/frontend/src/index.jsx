import React from "react";
import ReactDOM from "react-dom/client";
import "./tailwind.css";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";

// Global error handling for better debugging in different browsers
window.onerror = function(message, source, lineno, colno, error) {
    console.error("Global Error Captured:", { message, source, lineno, colno, error });
    return false;
};

window.onunhandledrejection = function(event) {
    console.error("Unhandled Promise Rejection:", event.reason);
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <React.StrictMode>
        <ErrorBoundary>
            <App />
        </ErrorBoundary>
    </React.StrictMode>
);
