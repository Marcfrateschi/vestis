import React, { useState } from "react";
import { PRIVACY_POLICY_URL, SUPPORT_EMAIL, SUPPORT_URL } from "../lib/config.js";
import { apiFetch } from "../lib/api.js";
import { supabase } from "../lib/supabase.js";

export default function SettingsSheet({ session, profile, onClose, onSignOut, onUpdateProfile, showNotification, Icon }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const keepSelfies = profile?.keep_selfies !== false;
  const aiAllowed = profile?.ai_consent === true;

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      await apiFetch("/api/delete-account", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: {},
      });
      await supabase.auth.signOut();
      showNotification("Your account and wardrobe data were deleted.");
      onSignOut();
    } catch (err) {
      showNotification("Couldn't delete account: " + err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="detail-modal settings-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><Icon.X /></button>
        <h3 className="detail-name" style={{ marginTop: 0 }}>Settings</h3>
        <p className="settings-email">{session?.user?.email}</p>

        <label className="settings-row">
          <div>
            <div className="settings-label">Keep outfit selfies</div>
            <div className="settings-sub">Store photos privately when you log a fit</div>
          </div>
          <input
            type="checkbox"
            checked={keepSelfies}
            onChange={async (e) => {
              await onUpdateProfile({ keep_selfies: e.target.checked });
            }}
          />
        </label>

        <div className="settings-row">
          <div>
            <div className="settings-label">AI processing</div>
            <div className="settings-sub">
              {aiAllowed
                ? "Allowed. Photos and wardrobe details may be sent to Anthropic and Fashn.ai."
                : "Not allowed. AI features stay off until you tap Allow."}
            </div>
          </div>
        </div>
        {aiAllowed ? (
          <button
            className="settings-link"
            onClick={async () => {
              await onUpdateProfile({ ai_consent: false, ai_consent_at: null });
              showNotification("AI processing is off. You can allow it again here.");
            }}
          >
            Revoke AI permission
          </button>
        ) : (
          <button
            className="settings-link"
            onClick={async () => {
              await onUpdateProfile({ ai_consent: true, ai_consent_at: new Date().toISOString() });
              showNotification("AI processing allowed.");
            }}
          >
            Allow AI processing
          </button>
        )}

        <a className="settings-link" href={PRIVACY_POLICY_URL} target="_blank" rel="noreferrer">Privacy policy</a>
        <a className="settings-link" href={SUPPORT_URL} target="_blank" rel="noreferrer">Support</a>
        <a className="settings-link" href={`mailto:${SUPPORT_EMAIL}`}>Contact support</a>
        <button className="settings-link" onClick={onSignOut}>Sign out</button>

        {!confirmDelete ? (
          <button className="btn-danger" style={{ marginTop: "1.25rem" }} onClick={() => setConfirmDelete(true)}>
            Delete account
          </button>
        ) : (
          <div className="settings-delete-box">
            <p>This permanently deletes your account, wardrobe photos, trips, and saved looks. This cannot be undone.</p>
            <div style={{ display: "flex", gap: "0.625rem" }}>
              <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setConfirmDelete(false)} disabled={deleting}>Cancel</button>
              <button className="btn-danger" style={{ flex: 1 }} onClick={deleteAccount} disabled={deleting}>
                {deleting ? "Deleting..." : "Delete forever"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
