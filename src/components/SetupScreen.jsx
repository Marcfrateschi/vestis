import React from "react";
import { APP_NAME } from "../lib/config.js";

export default function SetupScreen() {
  return (
    <div className="auth-wrap-v2">
      <div className="auth-content">
        <div className="auth-mark">V</div>
        <h1 className="auth-wordmark-v2">{APP_NAME}</h1>
        <div className="auth-divider-v2"></div>
        <p className="auth-tagline-v2">This build is missing backend configuration.</p>
        <p style={{ color: "var(--ink-muted)", fontSize: "0.875rem", textAlign: "center", lineHeight: 1.5 }}>
          Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_API_BASE_URL, then rebuild.
          See README.md for the full launch checklist.
        </p>
      </div>
    </div>
  );
}
