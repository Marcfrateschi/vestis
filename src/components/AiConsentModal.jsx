import React from "react";

export default function AiConsentModal({ onAllow, onDecline }) {
  return (
    <div className="modal-overlay">
      <div className="detail-modal ai-consent-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="detail-name" style={{ marginTop: 0 }}>Allow AI processing?</h3>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.9375rem", lineHeight: 1.5 }}>
          The Lewk uses third-party AI to analyze clothing and outfit photos, suggest outfits, and generate virtual try-on images.
        </p>
        <ul className="ai-consent-list">
          <li><strong>Sent to Anthropic:</strong> clothing photos, outfit photos, wardrobe details, and styling or packing requests, so the app can tag items and generate recommendations.</li>
          <li><strong>Sent to Fashn.ai:</strong> your try-on photo and the selected garment photo, so Fashn.ai can create and host the try-on result.</li>
        </ul>
        <p style={{ color: "var(--ink-muted)", fontSize: "0.8125rem", lineHeight: 1.45 }}>
          Nothing is sent until you tap Allow. You can change this later in Settings.
        </p>
        <div style={{ display: "flex", gap: "0.625rem", marginTop: "1.25rem" }}>
          <button className="btn-ghost" style={{ flex: 1 }} onClick={onDecline}>Don't allow</button>
          <button className="btn-primary" style={{ flex: 1 }} onClick={onAllow}>Allow</button>
        </div>
      </div>
    </div>
  );
}
