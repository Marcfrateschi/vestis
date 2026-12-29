import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "./lib/supabase.js";
import { apiFetch, apiResponse } from "./lib/api.js";
import { APP_NAME, DEMO_MODE, GOOGLE_CLIENT_ID, HAS_SUPABASE, PRIVACY_POLICY_URL, STRIPE_PAYMENT_LINK, isNativeApp } from "./lib/config.js";
import TryOnTab from "./components/TryOnTab.jsx";
import SettingsSheet from "./components/SettingsSheet.jsx";
import SetupScreen from "./components/SetupScreen.jsx";

// ─── STARTER WARDROBE ────────────────────────────────────────────────────────
const STARTER_WARDROBE = [
  { name: "White Oxford Shirt", category: "Tops", color: "White", style: "Classic", season: "All Seasons", details: "Crisp cotton, button-down collar", pairs_with: "Trousers, jeans, blazers" },
  { name: "Navy Blazer", category: "Outerwear", color: "Navy", style: "Smart Casual", season: "All Seasons", details: "Tailored, two-button", pairs_with: "Chinos, jeans, dress trousers" },
  { name: "Charcoal Trousers", category: "Bottoms", color: "Charcoal", style: "Formal", season: "All Seasons", details: "Wool blend, flat front", pairs_with: "Dress shirts, blazers" },
  { name: "Dark Wash Jeans", category: "Bottoms", color: "Indigo", style: "Casual", season: "All Seasons", details: "Slim straight, raw denim", pairs_with: "T-shirts, oxfords, sweaters" },
  { name: "Black Crew Tee", category: "Tops", color: "Black", style: "Casual", season: "All Seasons", details: "Pima cotton, slim fit", pairs_with: "Jeans, chinos, blazers" },
  { name: "Camel Overcoat", category: "Outerwear", color: "Camel", style: "Refined", season: "Fall/Winter", details: "Wool-cashmere blend, knee-length", pairs_with: "Suits, sweaters, dress trousers" },
  { name: "White Sneakers", category: "Shoes", color: "White", style: "Casual", season: "All Seasons", details: "Minimalist leather", pairs_with: "Jeans, chinos, casual outfits" },
  { name: "Black Oxfords", category: "Shoes", color: "Black", style: "Formal", season: "All Seasons", details: "Cap-toe leather", pairs_with: "Suits, dress trousers" },
  { name: "Olive Field Jacket", category: "Outerwear", color: "Olive", style: "Casual", season: "Spring/Fall", details: "Cotton twill, four pockets", pairs_with: "Tees, oxfords, jeans" },
  { name: "Grey Turtleneck", category: "Tops", color: "Grey", style: "Refined", season: "Fall/Winter", details: "Merino wool", pairs_with: "Trousers, blazers, overcoat" },
  { name: "Navy Chinos", category: "Bottoms", color: "Navy", style: "Smart Casual", season: "All Seasons", details: "Cotton twill, slim taper", pairs_with: "Oxfords, tees, blazers" },
  { name: "Tan Leather Belt", category: "Accessories", color: "Tan", style: "Versatile", season: "All Seasons", details: "Full-grain leather, brass buckle", pairs_with: "Chinos, jeans, casual trousers" },
  { name: "Black Leather Belt", category: "Accessories", color: "Black", style: "Formal", season: "All Seasons", details: "Smooth leather, silver buckle", pairs_with: "Suits, dress trousers" },
  { name: "Striped Linen Shirt", category: "Tops", color: "Blue/White", style: "Smart Casual", season: "Spring/Summer", details: "Pinstripe, breathable linen", pairs_with: "Chinos, shorts, jeans" },
  { name: "Cognac Chelsea Boots", category: "Shoes", color: "Cognac", style: "Smart Casual", season: "Fall/Winter", details: "Suede, elastic side panels", pairs_with: "Jeans, chinos, smart casual" },
  { name: "Black Evening Suit", category: "Suits", color: "Black", style: "Formal/Black Tie", season: "All Seasons", details: "Slim fit, satin lapels", pairs_with: "White dress shirt, black oxfords" },
  { name: "White Dress Shirt", category: "Tops", color: "White", style: "Formal", season: "All Seasons", details: "Spread collar, French cuffs", pairs_with: "Suits, formal trousers" },
  { name: "Khaki Shorts", category: "Bottoms", color: "Khaki", style: "Casual", season: "Spring/Summer", details: "Cotton twill, 9-inch inseam", pairs_with: "Tees, polos, sneakers" }
];

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = {
  Camera: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Upload: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
  Sparkle: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>,
  Suitcase: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
  Hanger: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4a2 2 0 0 0-2 2c0 1 .5 1.5 1 2L3 17c-.5.5-.5 1.5 0 2s1.5.5 2 0l7-5 7 5c.5.5 1.5.5 2 0s.5-1.5 0-2L13 8c.5-.5 1-1 1-2a2 2 0 0 0-2-2z"/></svg>,
  X: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Trash: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"/></svg>,
  LogOut: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Info: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  DNA: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 2c0 4 4 6 8 8s8 4 8 8M4 22c0-4 4-6 8-8s8-4 8-8"/><line x1="6" y1="6" x2="18" y2="6"/><line x1="6" y1="18" x2="18" y2="18"/><line x1="7" y1="10" x2="17" y2="10"/><line x1="7" y1="14" x2="17" y2="14"/></svg>,
};

function HelpTip({ children, label = "Help" }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="help-tip-wrap">
      <button type="button" className="help-tip-btn" onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }} aria-label={label} title={label}><Icon.Info /></button>
      {open && (
        <span className="help-tip-bubble" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="help-tip-close" onClick={(e) => { e.stopPropagation(); setOpen(false); }} aria-label="Close tip">×</button>
          {children}
        </span>
      )}
    </span>
  );
}

const CATEGORY_EMOJI = {
  "Tops": "👔", "Bottoms": "👖", "Outerwear": "🧥", "Shoes": "👞",
  "Accessories": "👜", "Suits": "🤵", "Dresses": "👗", "Other": "✨"
};

const ACTIVITY_OPTIONS = [
  { id: "business", emoji: "💼", label: "Business meetings" },
  { id: "smart_casual", emoji: "👔", label: "Smart casual" },
  { id: "beach", emoji: "🏖️", label: "Beach / pool" },
  { id: "outdoors", emoji: "🥾", label: "Hiking / outdoors" },
  { id: "fine_dining", emoji: "🍷", label: "Fine dining" },
  { id: "sightseeing", emoji: "🏛️", label: "Sightseeing / walking" },
  { id: "fitness", emoji: "💪", label: "Gym / fitness" },
  { id: "black_tie", emoji: "🎩", label: "Black tie / formal" },
  { id: "casual", emoji: "🎨", label: "Casual exploring" },
  { id: "travel", emoji: "✈️", label: "Travel days" },
];

// ─── AUTH SCREEN ─────────────────────────────────────────────────────────────
function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); setMessage(null); setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user && !data.session) { setMessage("Check your email for a verification link."); }
        else if (data.session) { onAuthSuccess(data.session); }
      } else if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuthSuccess(data.session);
      } else if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        setMessage("Password reset link sent. Check your email.");
      }
    } catch (err) { setError(err.message || "Something went wrong"); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap-v2">
      <div className="auth-dot-pattern"></div>
      <div className="auth-content">
        <div className="auth-mark">V</div>
        <h1 className="auth-wordmark-v2">The Lewk</h1>
        <div className="auth-divider-v2"></div>
        <p className="auth-tagline-v2">Your wardrobe, decoded.<br/>Your style, defined.</p>
        <form onSubmit={handleSubmit} className="auth-form-v2">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="auth-input-v2" placeholder="Email" />
          {mode !== "reset" && (
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} className="auth-input-v2" placeholder="Password" />
          )}
          {error && <div className="auth-error-v2">{error}</div>}
          {message && <div className="auth-message-v2">{message}</div>}
          <button type="submit" className="auth-submit-v2" disabled={loading}>
            {loading ? "..." : mode === "signup" ? "Create account" : mode === "login" ? "Continue" : "Send reset link"}
          </button>
        </form>
        <div className="auth-switcher-v2">
          {mode === "login" && (<>
            <button onClick={() => { setMode("signup"); setError(null); setMessage(null); }} className="auth-link-v2">New here? <span>Create account</span></button>
            <button onClick={() => { setMode("reset"); setError(null); setMessage(null); }} className="auth-link-v2 auth-link-subtle-v2">Forgot password?</button>
          </>)}
          {mode === "signup" && <button onClick={() => { setMode("login"); setError(null); setMessage(null); }} className="auth-link-v2">Have an account? <span>Sign in</span></button>}
          {mode === "reset" && <button onClick={() => { setMode("login"); setError(null); setMessage(null); }} className="auth-link-v2"><span>Back to sign in</span></button>}
        </div>
        <div className="auth-footer">
          <span className="auth-footer-mark">The Lewk</span>
          <span className="auth-footer-sep">·</span>
          <span>Your wardrobe, intelligent.</span>
        </div>
        <a className="auth-privacy-link" href={PRIVACY_POLICY_URL} target="_blank" rel="noreferrer">Privacy policy</a>
      </div>
    </div>
  );
}

// ─── CAMERA MODAL ─────────────────────────────────────────────────────────────
function CameraModal({ onCapture, onClose, facing = "environment" }) {
  const videoRef = useRef();
  const canvasRef = useRef();
  const streamRef = useRef(null);
  const [hasStream, setHasStream] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [captured, setCaptured] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 }, advanced: [{ zoom: 1.0 }] } });
        if (cancelled) { s.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = s;
        const track = s.getVideoTracks()[0];
        const capabilities = track?.getCapabilities?.();
        if (capabilities?.zoom) { try { await track.applyConstraints({ advanced: [{ zoom: capabilities.zoom.min || 1.0 }] }); } catch {} }
        setHasStream(true);
        if (videoRef.current) videoRef.current.srcObject = s;
      } catch { setCameraError("Camera access denied. Please allow camera permissions and try again."); }
    })();
    return () => { cancelled = true; if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; } };
  }, [facing]);

  const takeShot = () => {
    if (!videoRef.current) return;
    const c = canvasRef.current;
    c.width = videoRef.current.videoWidth; c.height = videoRef.current.videoHeight;
    c.getContext("2d").drawImage(videoRef.current, 0, 0);
    setCaptured(c.toDataURL("image/jpeg", 0.92));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="camera-modal" onClick={(e) => e.stopPropagation()}>
        <div className="camera-header"><span>Camera</span><button className="icon-btn" onClick={onClose}><Icon.X /></button></div>
        <div className="camera-stage">
          {cameraError && <div className="camera-error">{cameraError}</div>}
          {!captured && <video ref={videoRef} autoPlay playsInline muted className="camera-video" />}
          {captured && <img src={captured} alt="" className="camera-preview" />}
          <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>
        <div className="camera-controls">
          {!captured ? (
            <button className="shutter-btn" onClick={takeShot} disabled={!hasStream}><span className="shutter-inner"></span></button>
          ) : (
            <><button className="btn-ghost" onClick={() => setCaptured(null)}>Retake</button><button className="btn-primary" onClick={() => { onCapture(captured); onClose(); }}>Use photo</button></>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
// ─── SUBSCRIPTION HELPERS ─────────────────────────────────────────────────────
const TRIAL_DAYS = 14;

function getAccessStatus(profile) {
  if (!profile) return "trial";
  const status = profile.subscription_status;
  if (status === "active" || status === "promo") return "active";
  const trialStart = profile.trial_started_at ? new Date(profile.trial_started_at) : null;
  if (trialStart) {
    const daysSince = Math.floor((Date.now() - trialStart) / (1000 * 60 * 60 * 24));
    if (daysSince < TRIAL_DAYS) return "trial";
  }
  return "expired";
}

function trialDaysLeft(profile) {
  if (!profile?.trial_started_at) return TRIAL_DAYS;
  const daysSince = Math.floor((Date.now() - new Date(profile.trial_started_at)) / (1000 * 60 * 60 * 24));
  return Math.max(0, TRIAL_DAYS - daysSince);
}

function App() {
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [tab, setTab] = useState("wardrobe");
  const [wardrobe, setWardrobe] = useState([]);
  const [wardrobeLoading, setWardrobeLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [profile, setProfile] = useState(null);
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [offline, setOffline] = useState(typeof navigator !== "undefined" ? !navigator.onLine : false);

  const showNotification = (msg) => { setNotification(msg); setTimeout(() => setNotification(null), 3500); };
  const accessStatus = getAccessStatus(profile);
  // iOS cannot sell digital subscriptions through Stripe. Keep the trial usable
  // until Apple In-App Purchase is configured in App Store Connect.
  const native = isNativeApp();
  const hasAccess = native || DEMO_MODE || accessStatus === "trial" || accessStatus === "active";

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => { window.removeEventListener("online", onOnline); window.removeEventListener("offline", onOffline); };
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => { setSession(session); setAuthChecking(false); }).catch(() => setAuthChecking(false));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setSession(session); });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (code && (state === "thelewk_calendar" || state === "vestis_calendar" || state === "thelwk_calendar") && session?.user?.id) {
      (async () => {
        try {
          const redirectUri = `${window.location.origin}/`;
          const tokenData = await apiFetch("/api/google-token", { body: { code, redirect_uri: redirectUri } });
          const expiresAt = new Date(Date.now() + (tokenData.expires_in || 3600) * 1000).toISOString();
          const { error } = await supabase.from("google_tokens").upsert({ user_id: session.user.id, access_token: tokenData.access_token, refresh_token: tokenData.refresh_token, expires_at: expiresAt, scope: tokenData.scope });
          if (error) throw error;
          showNotification("Google Calendar connected");
        } catch (err) { showNotification("Calendar connect failed: " + err.message); }
        finally { window.history.replaceState({}, "", window.location.pathname); setTab("pack"); }
      })();
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session) { setWardrobe([]); setProfile(null); return; }
    loadWardrobe(); loadProfile();
  }, [session?.user?.id]);

  const loadProfile = async () => {
    try {
      let { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
      if (!data) {
        const created = await supabase.from("profiles").insert({ id: session.user.id, trial_started_at: new Date().toISOString(), subscription_status: "trial", keep_selfies: true, enhance_photos_default: true }).select().single();
        data = created.data;
      }
      setProfile(data);
      if (!data || !data.style_preference || data.style_preference === "both") setShowStyleModal(true);
    } catch (err) { console.error("Profile load error:", err); }
  };

  const saveStylePreference = async (pref) => {
    try {
      const { data, error } = await supabase.from("profiles").update({ style_preference: pref }).eq("id", session.user.id).select().single();
      if (error) throw error;
      setProfile(data); setShowStyleModal(false); showNotification("Preference saved");
    } catch (err) { showNotification("Failed to save: " + err.message); }
  };

  const updateProfile = async (updates) => {
    try {
      const { data, error } = await supabase.from("profiles").update(updates).eq("id", session.user.id).select().single();
      if (error) throw error;
      setProfile(data); return data;
    } catch (err) { showNotification("Couldn't save: " + err.message); return null; }
  };

  const loadWardrobe = async () => {
    setWardrobeLoading(true);
    try {
      const { data, error } = await supabase.from("wardrobe_items").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      if (data.length === 0) {
        const starterRows = STARTER_WARDROBE.map(item => ({ ...item, user_id: session.user.id, is_starter: true }));
        const { data: seeded, error: seedErr } = await supabase.from("wardrobe_items").insert(starterRows).select();
        if (seedErr) throw seedErr;
        setWardrobe(seeded || []);
      } else { setWardrobe(data); }
    } catch (err) { showNotification("Failed to load wardrobe: " + err.message); }
    finally { setWardrobeLoading(false); }
  };

  const handleSignOut = async () => { await supabase.auth.signOut(); setWardrobe([]); setTab("wardrobe"); };

  const addItem = async (item) => {
    try {
      const { data, error } = await supabase.from("wardrobe_items").insert({ ...item, user_id: session.user.id, is_starter: false }).select().single();
      if (error) throw error;
      setWardrobe(prev => [data, ...prev]);
      showNotification("Added to wardrobe");
      return data;
    } catch (err) { showNotification("Failed to add: " + err.message); throw err; }
  };

  const removeItem = async (id) => {
    try {
      const { error } = await supabase.from("wardrobe_items").delete().eq("id", id);
      if (error) throw error;
      setWardrobe(prev => prev.filter(i => i.id !== id));
      showNotification("Removed from wardrobe");
    } catch (err) { showNotification("Failed to remove: " + err.message); }
  };

  const updateItem = async (id, updates) => {
    try {
      const { data, error } = await supabase.from("wardrobe_items").update(updates).eq("id", id).select().single();
      if (error) throw error;
      setWardrobe(prev => prev.map(i => i.id === id ? data : i));
      showNotification("Item updated"); return data;
    } catch (err) { showNotification("Failed to update: " + err.message); return null; }
  };

  if (!DEMO_MODE && !HAS_SUPABASE) return <SetupScreen />;
  if (authChecking) return <div className="loading-screen"><div className="loading-pulse">The Lewk</div></div>;
  if (!session) return <AuthScreen onAuthSuccess={setSession} />;

  // Show paywall if trial expired and no active subscription
  if (!hasAccess || showPaywall) {
    return <PaywallScreen session={session} profile={profile} onAccess={(updatedProfile) => { setProfile(updatedProfile); setShowPaywall(false); }} onSignOut={handleSignOut} />;
  }

  const daysLeft = trialDaysLeft(profile);
  const showTrialBanner = accessStatus === "trial" && daysLeft <= 7;

  return (
    <div className="app-shell">
      {notification && <div className="notification">{notification}</div>}
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">V</div>
          <h1 className="brand-name">The Lewk</h1>
        </div>
        <div className="header-actions">
          <button className="pref-btn" onClick={() => setShowStyleModal(true)} title="Change style preference">
            {profile?.style_preference === "mens" && "Men's"}
            {profile?.style_preference === "womens" && "Women's"}
            {!profile?.style_preference && "Set style"}
          </button>
          <button className="feedback-btn" onClick={() => setShowFeedbackModal(true)} title="Send feedback">Feedback</button>
          <span className="user-email">{session.user.email}</span>
          <button className="signout-btn" onClick={() => setShowSettings(true)} title="Settings">⚙</button>
        </div>
      </header>

      {offline && <div className="offline-banner">You're offline. Wardrobe changes and AI features will resume when you reconnect.</div>}
      {DEMO_MODE && <div className="offline-banner">Preview mode — sample data only. Production builds use your Supabase and API keys.</div>}

      {showTrialBanner && (
        <div className="trial-banner">
          <span>{daysLeft === 0 ? "Your trial ends today." : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left in your free trial.`}</span>
          <button className="trial-banner-btn" onClick={() => setShowPaywall(true)}>Subscribe or enter code</button>
        </div>
      )}

      <nav className="tab-nav">
        {[
          { id: "wardrobe", label: "Wardrobe", icon: Icon.Hanger },
          { id: "dna", label: "DNA", icon: Icon.DNA },
          { id: "style", label: "Style Me", icon: Icon.Sparkle },
          { id: "tryon", label: "Try On", icon: Icon.Sparkle },
          { id: "pack", label: "Pack Smart", icon: Icon.Suitcase },
        ].map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? "tab-active" : ""}`} onClick={() => setTab(t.id)}>
            <t.icon /> <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <main className="app-main">
        {tab === "wardrobe" && <WardrobeTab wardrobe={wardrobe} loading={wardrobeLoading} session={session} profile={profile} onAdd={addItem} onRemove={removeItem} onUpdate={updateItem} onUpdateProfile={updateProfile} showNotification={showNotification} />}
        {tab === "style" && <StyleTab wardrobe={wardrobe} profile={profile} showNotification={showNotification} />}
        {tab === "dna" && <DNATab wardrobe={wardrobe} session={session} profile={profile} showNotification={showNotification} />}
        {tab === "tryon" && <TryOnTab wardrobe={wardrobe} session={session} showNotification={showNotification} compressImage={compressImage} Icon={Icon} HelpTip={HelpTip} />}
        {tab === "pack" && <PackTab wardrobe={wardrobe} session={session} profile={profile} showNotification={showNotification} />}
      </main>

      {tab === "wardrobe" && wardrobe.length > 0 && (
        <SelfieLogger wardrobe={wardrobe} session={session} profile={profile}
          onLogged={(updates) => { updates.forEach(u => { setWardrobe(prev => prev.map(i => i.id === u.id ? { ...i, ...u.changes } : i)); }); }}
          showNotification={showNotification} />
      )}

      {showStyleModal && <StylePreferenceModal onSave={saveStylePreference} onClose={() => setShowStyleModal(false)} allowClose={profile?.style_preference === "mens" || profile?.style_preference === "womens"} />}
      {showFeedbackModal && <FeedbackModal session={session} tab={tab} onClose={() => setShowFeedbackModal(false)} showNotification={showNotification} />}
      {showSettings && <SettingsSheet session={session} profile={profile} onClose={() => setShowSettings(false)} onSignOut={handleSignOut} onUpdateProfile={updateProfile} showNotification={showNotification} Icon={Icon} />}
    </div>
  );
}

// ─── PAYWALL SCREEN ───────────────────────────────────────────────────────────
function PaywallScreen({ session, profile, onAccess, onSignOut }) {
  const [promoCode, setPromoCode] = useState("");
  const [showPromo, setShowPromo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isExpired = getAccessStatus(profile) === "expired";

  const redeemPromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) return;
    setLoading(true); setError(null);
    try {
      const { data: codeRow, error: codeErr } = await supabase
        .from("promo_codes").select("*").eq("code", code).eq("active", true).maybeSingle();
      if (codeErr) throw codeErr;
      if (!codeRow) { setError("That code isn't valid. Check the spelling and try again."); return; }
      const usedBy = codeRow.used_by || [];
      if (usedBy.includes(session.user.id)) { setError("You've already used this code."); return; }
      await supabase.from("promo_codes").update({ used_by: [...usedBy, session.user.id] }).eq("code", code);
      const { data: updatedProfile, error: profErr } = await supabase
        .from("profiles").update({ subscription_status: "promo", promo_code_used: code })
        .eq("id", session.user.id).select().single();
      if (profErr) throw profErr;
      onAccess(updatedProfile);
    } catch (err) { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <div className="paywall-wrap">
      <div className="paywall-content">
        <div className="auth-mark" style={{ marginBottom: "1.5rem" }}>V</div>
        <h1 className="auth-wordmark-v2" style={{ marginBottom: "0.5rem" }}>The Lewk</h1>
        <div className="auth-divider-v2"></div>
        {isExpired ? (
          <p className="paywall-headline">Your free trial has ended.</p>
        ) : (
          <p className="paywall-headline">Continue with The Lewk.</p>
        )}
        <p className="paywall-sub">Your wardrobe, your style, your AI stylist — always on call.</p>
        <div className="paywall-card">
          <div className="paywall-plan-label">The Lewk Plus</div>
          <div className="paywall-price"><span className="paywall-price-amount">$4.99</span><span className="paywall-price-period">/month</span></div>
          <ul className="paywall-features">
            <li>Unlimited AI outfit recommendations</li>
            <li>Wardrobe DNA analysis</li>
            <li>Smart packing with live weather</li>
            <li>Selfie wear tracking</li>
            <li>Virtual try-on</li>
          </ul>
          {isNativeApp() ? (
            <>
              <p className="paywall-stripe-note">On iPhone, The Lewk Plus will be billed through Apple. Until In-App Purchase is enabled in App Store Connect, you can keep using the app with a promo code.</p>
            </>
          ) : (
            <>
              <a href={STRIPE_PAYMENT_LINK} className="btn-primary btn-large btn-full"
                style={{ textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                Subscribe for $4.99/month
              </a>
              <p className="paywall-stripe-note">Secure payment via Stripe · Cancel anytime</p>
            </>
          )}
        </div>
        {!showPromo ? (
          <button className="paywall-promo-link" onClick={() => setShowPromo(true)}>Have a promo code?</button>
        ) : (
          <div className="paywall-promo-box">
            <p className="paywall-promo-label">Enter your promo code</p>
            <div className="paywall-promo-row">
              <input className="auth-input-v2" value={promoCode}
                onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setError(null); }}
                placeholder="THELEWK2026" style={{ flex: 1, textTransform: "uppercase", letterSpacing: "0.1em" }}
                onKeyDown={(e) => e.key === "Enter" && redeemPromo()} autoFocus />
              <button className="btn-primary" onClick={redeemPromo} disabled={loading || !promoCode.trim()}>
                {loading ? "..." : "Apply"}
              </button>
            </div>
            {error && <div className="auth-error-v2" style={{ marginTop: "0.5rem" }}>{error}</div>}
          </div>
        )}
        <button className="paywall-signout" onClick={onSignOut}>Sign out</button>
      </div>
    </div>
  );
}

// ─── STYLE PREFERENCE MODAL ───────────────────────────────────────────────────
function StylePreferenceModal({ onSave, onClose, allowClose }) {
  const [selected, setSelected] = useState(null);
  const options = [
    { id: "mens", label: "Men's", desc: "Suits, shirts, ties, oxfords" },
    { id: "womens", label: "Women's", desc: "Dresses, skirts, blouses, heels" },
  ];
  return (
    <div className="modal-overlay" onClick={allowClose ? onClose : undefined}>
      <div className="detail-modal style-pref-modal" onClick={(e) => e.stopPropagation()}>
        {allowClose && <button className="modal-close" onClick={onClose}><Icon.X /></button>}
        <h3 className="detail-name" style={{ marginTop: 0 }}>Welcome to The Lewk</h3>
        <p style={{ color: "var(--ink-muted)", fontSize: "0.9375rem", marginBottom: "1.5rem" }}>To give you better styling recommendations, which clothing categories should I focus on?</p>
        <div className="style-pref-options">
          {options.map(opt => (
            <button key={opt.id} className={`style-pref-card ${selected === opt.id ? "style-pref-selected" : ""}`} onClick={() => setSelected(opt.id)}>
              <div><div className="style-pref-label">{opt.label}</div><div className="style-pref-desc">{opt.desc}</div></div>
            </button>
          ))}
        </div>
        <button className="btn-primary btn-large btn-full" style={{ marginTop: "1.5rem" }} onClick={() => selected && onSave(selected)} disabled={!selected}>Continue</button>
        <p style={{ fontSize: "0.75rem", color: "var(--ink-muted)", textAlign: "center", marginTop: "0.875rem" }}>You can change this anytime from the header.</p>
      </div>
    </div>
  );
}

// ─── FEEDBACK MODAL ───────────────────────────────────────────────────────────
function FeedbackModal({ session, tab, onClose, showNotification }) {
  const [kind, setKind] = useState("feedback");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      const context = { current_tab: tab, viewport: `${window.innerWidth}x${window.innerHeight}`, user_agent: navigator.userAgent.slice(0, 200), url: window.location.pathname };
      const { error } = await supabase.from("feedback").insert({ user_id: session?.user?.id || null, user_email: session?.user?.email || null, kind, message: message.trim(), context });
      if (error) throw error;
      setSubmitted(true);
      setTimeout(() => { onClose(); }, 1800);
    } catch (err) { showNotification("Couldn't send: " + err.message); }
    finally { setSubmitting(false); }
  };

  if (submitted) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="detail-modal feedback-modal feedback-submitted" onClick={(e) => e.stopPropagation()}>
          <div className="feedback-check">✓</div>
          <h3 className="detail-name" style={{ marginTop: "1rem", textAlign: "center" }}>Thank you</h3>
          <p style={{ textAlign: "center", color: "var(--ink-soft)", marginTop: "0.5rem" }}>{kind === "bug" ? "Bug report received — we'll look into it." : "Your feedback means a lot. We read every note."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="detail-modal feedback-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><Icon.X /></button>
        <h3 className="detail-name" style={{ marginTop: 0 }}>Help us shape The Lewk</h3>
        <p style={{ color: "var(--ink-muted)", fontSize: "0.9375rem", marginBottom: "1.25rem" }}>Found something broken? Have a thought? Tell us — we read everything.</p>
        <div className="feedback-kind-row">
          <button type="button" className={`feedback-kind-btn ${kind === "feedback" ? "feedback-kind-active" : ""}`} onClick={() => setKind("feedback")}>
            <div className="feedback-kind-title">Share feedback</div><div className="feedback-kind-sub">Ideas, thoughts, what's confusing</div>
          </button>
          <button type="button" className={`feedback-kind-btn ${kind === "bug" ? "feedback-kind-active" : ""}`} onClick={() => setKind("bug")}>
            <div className="feedback-kind-title">Report a bug</div><div className="feedback-kind-sub">Something not working right</div>
          </button>
        </div>
        <label className="auth-label">
          {kind === "bug" ? "What happened?" : "What's on your mind?"}
          <textarea className="auth-input" rows={6} value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder={kind === "bug" ? "Something wasn't working right..." : "I wish I could favorite items..."} autoFocus />
        </label>
        {kind === "bug" && <div className="feedback-meta-row"><span className="feedback-meta-label">We'll include:</span><span className="feedback-meta-value">current tab, browser info</span></div>}
        <div style={{ display: "flex", gap: "0.625rem", marginTop: "1rem" }}>
          <button className="btn-ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={submitting || !message.trim()} style={{ flex: 2 }}>{submitting ? "Sending..." : "Send"}</button>
        </div>
        <p style={{ fontSize: "0.6875rem", color: "var(--ink-muted)", textAlign: "center", marginTop: "1rem", letterSpacing: "0.05em" }}>Submitted as {session?.user?.email || "anonymous"}</p>
      </div>
    </div>
  );
}

// ─── SELFIE LOGGER ────────────────────────────────────────────────────────────
function SelfieLogger({ wardrobe, session, profile, onLogged, showNotification }) {
  const [stage, setStage] = useState("idle");
  const [selfieDataUrl, setSelfieDataUrl] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [confirmedIds, setConfirmedIds] = useState([]);
  const fileRef = useRef();

  const open = () => fileRef.current?.click();
  const close = () => { setStage("idle"); setSelfieDataUrl(null); setAnalysis(null); setConfirmedIds([]); };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      const compressed = await compressImage(file);
      setSelfieDataUrl(compressed);
      analyzeSelfie(compressed);
    } catch (err) { showNotification("Couldn't read photo: " + err.message); }
  };

  const analyzeSelfie = async (dataUrl) => {
    setStage("analyzing");
    try {
      const wardrobeText = wardrobe.map(i => `[id:${i.id}] ${i.name} (${i.category}, ${i.color}, ${i.style}${i.details ? ", " + i.details : ""})`).join("\n");
      const mimeMatch = dataUrl.match(/^data:(image\/[a-z+]+);base64,(.+)$/i);
      const mediaType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      const base64 = mimeMatch ? mimeMatch[2] : dataUrl.split(",")[1];
      const response = await apiResponse("/api/claude", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-5", max_tokens: 1500,
          messages: [{ role: "user", content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
            { type: "text", text: `You're analyzing an outfit photo to identify which items from the user's wardrobe they're wearing.\n\nUSER'S WARDROBE:\n${wardrobeText}\n\nFor each garment visible in the photo, find the BEST match from the wardrobe (use the item's id). Score your confidence honestly.\n\nConfidence guide:\n- 95+ : unmistakable match\n- 80-94 : very likely match\n- 60-79 : probable but uncertain\n- below 60 : list as unmatched\n\nRespond ONLY with valid JSON:\n{"detected_items":[{"wardrobe_id":"the id","wardrobe_name":"name","confidence":95,"reason":"brief why"}],"unmatched_items":["description of any visible garment not in wardrobe"],"outfit_summary":"one-line description of the look"}` }
          ]}]
        })
      });
      const data = await response.json();
      if (!response.ok || !data.content || !data.content[0]) throw new Error(data.error || data.detail?.error?.message || "Analysis failed");
      const text = data.content[0].text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(text);
      const validIds = new Set(wardrobe.map(i => i.id));
      parsed.detected_items = (parsed.detected_items || []).filter(d => validIds.has(d.wardrobe_id));
      setAnalysis(parsed);
      const allPerfect = parsed.detected_items.length > 0 && parsed.detected_items.every(d => d.confidence >= 95) && (parsed.unmatched_items?.length || 0) === 0;
      if (allPerfect) { await commitLog(parsed.detected_items.map(d => d.wardrobe_id), parsed, dataUrl, true); }
      else { setConfirmedIds(parsed.detected_items.filter(d => d.confidence >= 80).map(d => d.wardrobe_id)); setStage("confirm"); }
    } catch (err) { showNotification("Couldn't read selfie: " + err.message); close(); }
  };

  const toggleId = (id) => { setConfirmedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]); };

  const commitLog = async (ids, parsedAnalysis, dataUrl, autoSilent = false) => {
    if (ids.length === 0) { showNotification("Nothing logged"); close(); return; }
    try {
      let selfieUrl = null;
      if (profile?.keep_selfies !== false && dataUrl) {
        try {
          const blob = await (await fetch(dataUrl)).blob();
          const path = `${session.user.id}/${Date.now()}.jpg`;
          const { error: upErr } = await supabase.storage.from("outfit-selfies").upload(path, blob, { contentType: blob.type || "image/jpeg" });
          if (!upErr) { const { data: urlData } = supabase.storage.from("outfit-selfies").getPublicUrl(path); selfieUrl = urlData?.publicUrl || null; }
        } catch {}
      }
      await supabase.from("outfit_logs").insert({ user_id: session.user.id, selfie_url: selfieUrl, detected_items: parsedAnalysis.detected_items.filter(d => ids.includes(d.wardrobe_id)), unmatched_items: parsedAnalysis.unmatched_items || [], worn_date: new Date().toISOString().split("T")[0] });
      const today = new Date().toISOString();
      const updates = [];
      for (const id of ids) {
        const item = wardrobe.find(i => i.id === id);
        if (!item) continue;
        const newCount = (item.wear_count || 0) + 1;
        await supabase.from("wardrobe_items").update({ last_worn_date: today, wear_count: newCount }).eq("id", id);
        updates.push({ id, changes: { last_worn_date: today, wear_count: newCount } });
      }
      if (onLogged) onLogged(updates);
      showNotification(autoSilent ? `Logged ${ids.length} ${ids.length === 1 ? "item" : "items"} ✓` : `Logged ${ids.length} ${ids.length === 1 ? "item" : "items"}`);
      close();
    } catch (err) { showNotification("Save failed: " + err.message); }
  };

  return (
    <>
      <div className="selfie-fab-wrap">
        <span className="selfie-fab-help">
          <HelpTip label="How Log fit works">
            <strong>Tap after you get dressed.</strong> Snap a mirror selfie or outfit photo. The Lewk matches it to your wardrobe and logs what you wore — no manual tracking needed.
          </HelpTip>
        </span>
        <button className="selfie-fab" onClick={open} title="Log what I'm wearing" disabled={stage === "analyzing"}>
          {stage === "analyzing" ? <div className="fab-spinner" /> : <Icon.Camera />}
          <span className="fab-label">Log fit</span>
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} hidden />
      {stage === "analyzing" && (
        <div className="modal-overlay">
          <div className="selfie-analyzing-modal">
            <div className="fab-spinner big" />
            <h3 className="detail-name" style={{ marginTop: "1rem" }}>Reading your fit...</h3>
            <p style={{ color: "var(--ink-muted)", fontSize: "0.875rem" }}>Matching to your wardrobe</p>
          </div>
        </div>
      )}
      {stage === "confirm" && analysis && (
        <div className="modal-overlay" onClick={close}>
          <div className="detail-modal selfie-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={close}><Icon.X /></button>
            <h3 className="detail-name" style={{ marginTop: 0 }}>Confirm what you wore</h3>
            {analysis.outfit_summary && <p style={{ color: "var(--ink-soft)", fontStyle: "italic", marginBottom: "1rem" }}>"{analysis.outfit_summary}"</p>}
            {selfieDataUrl && <img src={selfieDataUrl} alt="Your fit" className="selfie-thumb" />}
            <p style={{ color: "var(--ink-muted)", fontSize: "0.8125rem", marginTop: "1rem" }}>Tap to confirm or remove. We'll log only what you confirm.</p>
            <div className="confirm-list">
              {analysis.detected_items.map(d => {
                const item = wardrobe.find(i => i.id === d.wardrobe_id);
                if (!item) return null;
                const checked = confirmedIds.includes(d.wardrobe_id);
                return (
                  <button key={d.wardrobe_id} type="button" className={`confirm-row ${checked ? "confirm-checked" : ""}`} onClick={() => toggleId(d.wardrobe_id)}>
                    <div className="confirm-thumb">{item.image_url ? <img src={item.image_url} alt={item.name} /> : <span>{CATEGORY_EMOJI[item.category] || "✨"}</span>}</div>
                    <div className="confirm-info">
                      <div className="confirm-name">{item.name}</div>
                      <div className="confirm-meta">
                        <span className={`confirm-badge confirm-${d.confidence >= 95 ? "high" : d.confidence >= 80 ? "med" : "low"}`}>{d.confidence}% match</span>
                        <span className="confirm-reason">{d.reason}</span>
                      </div>
                    </div>
                    <div className="confirm-check">{checked ? "✓" : ""}</div>
                  </button>
                );
              })}
            </div>
            {analysis.unmatched_items && analysis.unmatched_items.length > 0 && (
              <div className="unmatched-block">
                <div className="unmatched-label">Couldn't match these:</div>
                <ul className="unmatched-list">{analysis.unmatched_items.map((u, i) => <li key={i}>{u}</li>)}</ul>
                <p className="unmatched-hint">Tip: photograph these to add them to your wardrobe.</p>
              </div>
            )}
            <div style={{ display: "flex", gap: "0.625rem", marginTop: "1.25rem" }}>
              <button className="btn-ghost" onClick={close} style={{ flex: 1 }}>Cancel</button>
              <button className="btn-primary" onClick={() => commitLog(confirmedIds, analysis, selfieDataUrl, false)} style={{ flex: 1 }} disabled={confirmedIds.length === 0}>
                Log {confirmedIds.length > 0 ? `${confirmedIds.length} ${confirmedIds.length === 1 ? "item" : "items"}` : "items"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── MULTI-GARMENT SCANNER ────────────────────────────────────────────────────
function MultiGarmentScanner({ onAdd, showNotification }) {
  const [stage, setStage] = useState("idle");
  const [detectedItems, setDetectedItems] = useState([]);
  const [checkedIds, setCheckedIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const CATEGORY_MAP = { "Top": "Tops", "Bottom": "Bottoms", "Outerwear": "Outerwear", "Handbag": "Accessories" };
  const DETECTED_EMOJI = { "Top": "👔", "Bottom": "👖", "Outerwear": "🧥", "Handbag": "👜" };

  const open = () => fileRef.current?.click();
  const close = () => { setStage("idle"); setDetectedItems([]); setCheckedIds([]); };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try { const compressed = await compressImage(file); analyzeOutfit(compressed); }
    catch (err) { showNotification("Couldn't read photo: " + err.message); }
  };

  const analyzeOutfit = async (dataUrl) => {
    setStage("analyzing");
    try {
      const mimeMatch = dataUrl.match(/^data:(image\/[a-z+]+);base64,(.+)$/i);
      const mediaType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      const base64 = mimeMatch ? mimeMatch[2] : dataUrl.split(",")[1];
      const response = await apiResponse("/api/claude", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-5", max_tokens: 2000,
          messages: [{ role: "user", content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
            { type: "text", text: `You are an expert clothing analyst. Analyze this outfit photo and identify each visible garment across these specific categories: Top, Bottom, Outerwear, Handbag.\n\nRules:\n- Only return a category if that garment is clearly visible in the photo\n- Top: shirt, blouse, sweater, tee, or similar upper-body garment\n- Bottom: trousers, jeans, skirt, shorts, or similar lower-body garment\n- Outerwear: blazer, jacket, coat, or cardigan worn over a top\n- Handbag: any bag, clutch, tote, or purse being carried\n- Maximum one item per category\n- Do NOT include shoes, belts, or other accessories\n- If a category is not visible, omit it entirely\n- Be precise about color (Navy not dark blue, Burgundy not dark red, Charcoal not dark gray)\n\nRespond ONLY with valid JSON, no markdown:\n{"detected":[{"detected_category":"Top","name":"descriptive name e.g. Navy Linen Shirt","color":"specific color","style":"one of: Casual, Smart Casual, Formal, Refined, Classic, Athletic","season":"one of: Spring/Summer, Fall/Winter, All Seasons","details":"brief: fabric, fit, key features","pairs_with":"what this pairs well with"}],"scene_note":"one-line description of the overall outfit vibe"}` }
          ]}]
        })
      });
      const data = await response.json();
      if (!response.ok || !data.content || !data.content[0]) throw new Error(data.error || data.detail?.error?.message || "Analysis failed");
      const text = data.content[0].text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(text);
      const items = (parsed.detected || []).map((item, i) => ({ ...item, _id: `detected_${i}_${Date.now()}`, category: CATEGORY_MAP[item.detected_category] || "Other" }));
      if (items.length === 0) { showNotification("No garments detected — try a clearer photo"); setStage("idle"); return; }
      setDetectedItems(items);
      setCheckedIds(items.map(i => i._id));
      setStage("review");
    } catch (err) { showNotification("Scan failed: " + err.message); setStage("idle"); }
  };

  const toggleItem = (id) => { setCheckedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]); };

  const saveItems = async () => {
    const toSave = detectedItems.filter(i => checkedIds.includes(i._id));
    if (toSave.length === 0) { close(); return; }
    setSaving(true);
    try {
      for (const item of toSave) {
        const { _id, detected_category, ...rest } = item;
        await onAdd(rest);
      }
      showNotification(`Added ${toSave.length} ${toSave.length === 1 ? "item" : "items"} to wardrobe`);
      close();
    } catch (err) { showNotification("Save failed: " + err.message); }
    finally { setSaving(false); }
  };

  return (
    <>
      <button className="upload-card upload-card-scan" onClick={open} disabled={stage === "analyzing"} title="Scan an outfit photo to detect multiple items at once">
        <Icon.Sparkle />
        <div>
          <div className="upload-title">{stage === "analyzing" ? "Scanning outfit..." : "Scan outfit"}</div>
          <div className="upload-sub">Detect top, bottom, outerwear & bag</div>
        </div>
      </button>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} hidden />
      {stage === "analyzing" && (
        <div className="modal-overlay">
          <div className="selfie-analyzing-modal">
            <div className="fab-spinner big" />
            <h3 className="detail-name" style={{ marginTop: "1rem" }}>Scanning outfit...</h3>
            <p style={{ color: "var(--ink-muted)", fontSize: "0.875rem" }}>Detecting top, bottom, outerwear & bag</p>
          </div>
        </div>
      )}
      {stage === "review" && (
        <div className="modal-overlay" onClick={close}>
          <div className="detail-modal selfie-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={close}><Icon.X /></button>
            <h3 className="detail-name" style={{ marginTop: 0 }}>{detectedItems.length === 1 ? "1 item detected" : `${detectedItems.length} items detected`}</h3>
            <p style={{ color: "var(--ink-muted)", fontSize: "0.875rem", marginBottom: "1rem" }}>Select the items you want to add to your wardrobe.</p>
            <div className="confirm-list">
              {detectedItems.map(item => {
                const checked = checkedIds.includes(item._id);
                return (
                  <button key={item._id} type="button" className={`confirm-row ${checked ? "confirm-checked" : ""}`} onClick={() => toggleItem(item._id)}>
                    <div className="confirm-thumb" style={{ fontSize: "1.75rem" }}>{DETECTED_EMOJI[item.detected_category] || "✨"}</div>
                    <div className="confirm-info">
                      <div className="confirm-name">{item.name}</div>
                      <div className="confirm-meta">
                        <span className="confirm-badge confirm-high">{item.detected_category}</span>
                        <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>{item.color} · {item.style}</span>
                      </div>
                      {item.details && <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)", marginTop: "0.25rem", fontStyle: "italic" }}>{item.details}</div>}
                    </div>
                    <div className="confirm-check">{checked ? "✓" : ""}</div>
                  </button>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: "0.625rem", marginTop: "1.25rem" }}>
              <button className="btn-ghost" onClick={close} style={{ flex: 1 }} disabled={saving}>Cancel</button>
              <button className="btn-primary" onClick={saveItems} style={{ flex: 1 }} disabled={checkedIds.length === 0 || saving}>
                {saving ? "Adding..." : `Add ${checkedIds.length > 0 ? `${checkedIds.length} ` : ""}${checkedIds.length === 1 ? "item" : "items"}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── WARDROBE TAB ─────────────────────────────────────────────────────────────
function WardrobeTab({ wardrobe, loading, session, profile, onAdd, onRemove, onUpdate, onUpdateProfile, showNotification }) {
  const [filter, setFilter] = useState("All");
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingStatus, setAnalyzingStatus] = useState("Analyzing...");
  const [enhanceNext, setEnhanceNext] = useState(profile?.enhance_photos_default ?? true);
  const [detail, setDetail] = useState(null);
  const fileInputRef = useRef();

  useEffect(() => { if (profile?.enhance_photos_default !== undefined) setEnhanceNext(profile.enhance_photos_default); }, [profile?.enhance_photos_default]);

  const categories = ["All", ...new Set(wardrobe.map(i => i.category))];
  const wearFilters = ["Recently worn", "Dormant 30+", "Dormant 60+", "Dormant 90+", "Never worn"];

  let filtered;
  if (filter === "All") { filtered = wardrobe; }
  else if (filter === "Recently worn") { filtered = wardrobe.filter(i => { const d = daysSince(i.last_worn_date); return d !== null && d <= 7; }); }
  else if (filter === "Dormant 30+") { filtered = wardrobe.filter(i => { const d = daysSince(i.last_worn_date); return d !== null && d >= 30; }); }
  else if (filter === "Dormant 60+") { filtered = wardrobe.filter(i => { const d = daysSince(i.last_worn_date); return d !== null && d >= 60; }); }
  else if (filter === "Dormant 90+") { filtered = wardrobe.filter(i => { const d = daysSince(i.last_worn_date); return d !== null && d >= 90; }); }
  else if (filter === "Never worn") { filtered = wardrobe.filter(i => !i.last_worn_date); }
  else { filtered = wardrobe.filter(i => i.category === filter); }

  const analyzePhoto = async (dataUrl) => {
    setAnalyzing(true);
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const fileName = `${session.user.id}/${Date.now()}.jpg`;
      const { error: uploadErr } = await supabase.storage.from("wardrobe-photos").upload(fileName, blob, { contentType: "image/jpeg" });
      if (uploadErr) throw uploadErr;
      const { data: urlData } = supabase.storage.from("wardrobe-photos").getPublicUrl(fileName);
      const imageUrl = urlData.publicUrl;
      const mimeMatch = dataUrl.match(/^data:(image\/[a-z+]+);base64,(.+)$/i);
      const mediaType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      const base64 = mimeMatch ? mimeMatch[2] : dataUrl.split(",")[1];
      const response = await apiResponse("/api/claude", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 1000, messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
          { type: "text", text: `You are an expert clothing analyst. Analyze this garment carefully.\n\nCRITICAL — COLOR ACCURACY:\n- Photo lighting often makes colors appear darker/duller. Look closely for color tints.\n- If you see ANY blue tint, it's likely Navy or Indigo (NOT black).\n- Common denim colors: Indigo, Dark Wash, Medium Wash, Light Wash, Black Denim.\n- Be specific: "Navy" not "dark blue", "Burgundy" not "dark red", "Charcoal" not "dark gray".\n\nRespond ONLY with valid JSON, no markdown:\n{"name":"concise descriptive name","category":"one of: Tops, Bottoms, Outerwear, Shoes, Accessories, Suits, Dresses, Other","color":"specific primary color","color_alternatives":["2-3 plausible alternative colors"],"style":"one of: Casual, Smart Casual, Formal, Refined, Classic, Athletic","season":"one of: Spring/Summer, Fall/Winter, All Seasons","details":"brief description of fabric, fit, notable features","pairs_with":"what this pairs well with"}` }
        ]}]})
      });
      const data = await response.json();
      if (!response.ok || !data.content || !data.content[0]) throw new Error(data.error || data.detail?.error?.message || JSON.stringify(data).slice(0, 300));
      const text = data.content[0].text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(text);
      await onAdd({ ...parsed, image_url: imageUrl });
    } catch (err) { showNotification("Analysis failed: " + err.message); }
    finally { setAnalyzing(false); }
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      setAnalyzingStatus("Reading photo...");
      let processed = await compressImage(file);
      if (enhanceNext) {
        setAnalyzing(true);
        try { processed = await enhanceImage(processed, { onProgress: (msg) => setAnalyzingStatus(msg) }); }
        catch (err) { console.warn("Enhancement failed, using original:", err); showNotification("Enhancement skipped — using original photo"); }
      }
      setAnalyzingStatus("Analyzing...");
      analyzePhoto(processed);
    } catch (err) { showNotification("Couldn't read photo: " + err.message); setAnalyzing(false); }
  };

  const dashStats = (() => {
    const total = wardrobe.length;
    const dormantCount = wardrobe.filter(i => { const d = daysSince(i.last_worn_date); return d !== null && d >= 60; }).length;
    const recentCount = wardrobe.filter(i => { const d = daysSince(i.last_worn_date); return d !== null && d <= 7; }).length;
    const neverCount = wardrobe.filter(i => !i.last_worn_date).length;
    const mostRecent = wardrobe.filter(i => i.last_worn_date).sort((a, b) => new Date(b.last_worn_date) - new Date(a.last_worn_date))[0];
    return { total, dormantCount, recentCount, neverCount, mostRecent };
  })();

  const insightMessage = (() => {
    if (dashStats.total === 0) return null;
    if (dashStats.dormantCount >= 5) return `You have ${dashStats.dormantCount} pieces dormant 60+ days. Try rotating one in this week.`;
    if (dashStats.recentCount >= 5) return `You've worn ${dashStats.recentCount} pieces this week. Your wardrobe is working hard.`;
    if (dashStats.neverCount >= 3) return `${dashStats.neverCount} pieces in your wardrobe are still unworn. They're waiting for the right occasion.`;
    if (dashStats.mostRecent) {
      const days = daysSince(dashStats.mostRecent.last_worn_date);
      if (days === 0) return `You wore your ${dashStats.mostRecent.name.toLowerCase()} today. Tomorrow's a fresh canvas.`;
      if (days <= 3) return `Your ${dashStats.mostRecent.name.toLowerCase()} is on rotation — last worn ${days === 1 ? "yesterday" : `${days} days ago`}.`;
    }
    return "Your wardrobe is ready when you are.";
  })();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const userName = (session?.user?.email || "").split("@")[0].split(".")[0];
  const displayName = userName.charAt(0).toUpperCase() + userName.slice(1);

  return (
    <div className="tab-content">
      {wardrobe.length > 0 && (<div className="dash-greeting"><div className="dash-greeting-eyebrow">{greeting}</div><h2 className="dash-greeting-name">Welcome back, <i>{displayName}</i></h2></div>)}
      {wardrobe.length > 0 && insightMessage && (<div className="dash-insight-card"><div className="dash-insight-mark">V</div><div className="dash-insight-content"><div className="dash-insight-label">The Lewk Insight</div><div className="dash-insight-text">{insightMessage}</div></div></div>)}
      {wardrobe.length > 0 && (
        <div className="dash-stats">
          <div className="dash-stat"><div className="dash-stat-label">Pieces</div><div className="dash-stat-num">{dashStats.total}</div></div>
          <div className="dash-stat"><div className="dash-stat-label">Worn this week</div><div className="dash-stat-num">{dashStats.recentCount}</div></div>
          <div className="dash-stat dash-stat-warn"><div className="dash-stat-label">Dormant 60+</div><div className="dash-stat-num">{dashStats.dormantCount}</div></div>
          <div className="dash-stat"><div className="dash-stat-label">Never worn</div><div className="dash-stat-num">{dashStats.neverCount}</div></div>
        </div>
      )}
      <div className="section-header" style={{ marginTop: wardrobe.length > 0 ? "1rem" : "0" }}>
        <div>
          <h2 className="section-title">{wardrobe.length === 0 ? "Your Wardrobe" : "All Items"}<HelpTip label="How adding photos works"><strong>For best results:</strong> plain background, good lighting, just the garment laid flat or hung up. The Lewk auto-tags color, style, and category.</HelpTip></h2>
          {wardrobe.length === 0 && <p className="section-sub">Start by adding a piece — The Lewk does the rest.</p>}
        </div>
      </div>
      <div className="upload-row">
        <button className="upload-card upload-card-primary" onClick={() => fileInputRef.current?.click()} disabled={analyzing}>
          <Icon.Camera />
          <div><div className="upload-title">{analyzing ? analyzingStatus : "Add a photo"}</div><div className="upload-sub">Camera, library, or website</div></div>
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFile} hidden />
        <MultiGarmentScanner onAdd={onAdd} showNotification={showNotification} />
      </div>
      <div className="enhance-toggle-row">
        <label className="enhance-toggle">
          <input type="checkbox" checked={enhanceNext} onChange={(e) => setEnhanceNext(e.target.checked)} disabled={analyzing} />
          <span className="enhance-toggle-track"><span className="enhance-toggle-dot" /></span>
          <span className="enhance-toggle-text"><span className="enhance-toggle-label">Enhance photo</span><span className="enhance-toggle-sub">Auto-removes background for a clean catalog look</span></span>
        </label>
        {profile && (
          <button type="button" className="enhance-default-btn" onClick={async () => {
            const newDefault = !profile.enhance_photos_default;
            if (onUpdateProfile) { await onUpdateProfile({ enhance_photos_default: newDefault }); showNotification(newDefault ? "Will enhance new photos by default" : "Won't enhance new photos by default"); }
          }} title="Change the default for all future uploads">
            {profile.enhance_photos_default ? "Default: On" : "Default: Off"}
          </button>
        )}
      </div>
      <div className="filter-row">{categories.map(c => <button key={c} className={`filter-chip ${filter === c ? "filter-active" : ""}`} onClick={() => setFilter(c)}>{c}</button>)}</div>
      <div className="filter-row filter-row-wear">{wearFilters.map(c => <button key={c} className={`filter-chip filter-chip-wear ${filter === c ? "filter-active" : ""}`} onClick={() => setFilter(c)}>{c}</button>)}</div>
      {loading ? <div className="empty-state">Loading wardrobe...</div> : (
        <div className="wardrobe-grid">
          {filtered.map(item => (
            <button key={item.id} className={`item-card ${item.is_starter ? "item-starter" : ""}`} onClick={() => setDetail(item)}>
              <div className="item-visual">{item.image_url ? <img src={item.image_url} alt={item.name} /> : (<><div className="item-emoji">{CATEGORY_EMOJI[item.category] || "✨"}</div><div className="item-swatch" style={{ background: colorToCSS(item.color) }}></div></>)}</div>
              <div className="item-info">
                <div className="item-name">{item.name}</div>
                <div className="item-meta">{item.category} · {item.color}{item.last_worn_date && daysSince(item.last_worn_date) >= 30 && <span className={`dormancy-dot ${getDormancyClass(item.last_worn_date)}`} title={`Last worn ${formatLastWorn(item.last_worn_date)}`}></span>}</div>
              </div>
              {item.is_starter && !item.image_url && <div className="starter-badge">Add your photo</div>}
            </button>
          ))}
        </div>
      )}
      {detail && <ItemDetail item={detail} onClose={() => setDetail(null)} onRemove={() => { onRemove(detail.id); setDetail(null); }} onUpdate={async (updates) => { const updated = await onUpdate(detail.id, updates); if (updated) setDetail(updated); }} />}
    </div>
  );
}

function ItemDetail({ item, onClose, onRemove, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name || "");
  const [category, setCategory] = useState(item.category || "Other");
  const [color, setColor] = useState(item.color || "");
  const [style, setStyle] = useState(item.style || "Casual");
  const [season, setSeason] = useState(item.season || "All Seasons");
  const [details, setDetails] = useState(item.details || "");
  const [pairsWith, setPairsWith] = useState(item.pairs_with || "");
  const [saving, setSaving] = useState(false);
  const colorAlternatives = item.color_alternatives || [];
  const handleSave = async () => { setSaving(true); await onUpdate({ name, category, color, style, season, details, pairs_with: pairsWith }); setSaving(false); setEditing(false); };
  const handleCancel = () => { setName(item.name || ""); setCategory(item.category || "Other"); setColor(item.color || ""); setStyle(item.style || "Casual"); setSeason(item.season || "All Seasons"); setDetails(item.details || ""); setPairsWith(item.pairs_with || ""); setEditing(false); };
  const CATEGORIES = ["Tops", "Bottoms", "Outerwear", "Shoes", "Accessories", "Suits", "Dresses", "Other"];
  const STYLES = ["Casual", "Smart Casual", "Formal", "Refined", "Classic", "Athletic"];
  const SEASONS = ["Spring/Summer", "Fall/Winter", "All Seasons"];
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><Icon.X /></button>
        <div className="detail-visual">{item.image_url ? <img src={item.image_url} alt={item.name} /> : <div className="detail-emoji">{CATEGORY_EMOJI[item.category] || "✨"}</div>}</div>
        {!editing ? (
          <>
            <div className="detail-header-row"><h3 className="detail-name">{item.name}</h3><button className="edit-btn" onClick={() => setEditing(true)}>Edit</button></div>
            <div className="detail-meta"><span>{item.category}</span> · <span>{item.color}</span> · <span>{item.style}</span></div>
            <div className="wear-block">
              <div className="wear-stats">
                <div className="wear-stat"><span className="wear-stat-label">Last worn</span><span className={`wear-stat-value ${getDormancyClass(item.last_worn_date)}`}>{formatLastWorn(item.last_worn_date)}</span></div>
                <div className="wear-stat"><span className="wear-stat-label">Times worn</span><span className="wear-stat-value">{item.wear_count || 0}</span></div>
              </div>
              <button className="wore-today-btn" onClick={async () => { await onUpdate({ last_worn_date: new Date().toISOString(), wear_count: (item.wear_count || 0) + 1 }); }}>✓ I wore this today</button>
            </div>
            <div className="detail-grid">
              <div><label>Season</label><p>{item.season}</p></div>
              <div><label>Details</label><p>{item.details}</p></div>
              <div><label>Pairs with</label><p>{item.pairs_with}</p></div>
            </div>
            <button className="btn-danger" onClick={onRemove}><Icon.Trash /> Remove from wardrobe</button>
          </>
        ) : (
          <>
            <h3 className="detail-name" style={{ marginBottom: "1rem" }}>Edit item</h3>
            <div className="edit-form">
              <label className="auth-label">Name<input className="auth-input" value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label className="auth-label">Category<select className="auth-input" value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
              <label className="auth-label">Color<input className="auth-input" value={color} onChange={(e) => setColor(e.target.value)} placeholder="e.g. Navy, Indigo, Burgundy" />
                {colorAlternatives.length > 0 && <div className="color-alts"><span className="color-alts-label">AI suggestions:</span>{colorAlternatives.filter(c => c !== color).map(alt => <button key={alt} type="button" className="color-alt-chip" onClick={() => setColor(alt)}>{alt}</button>)}</div>}
              </label>
              <label className="auth-label">Style<select className="auth-input" value={style} onChange={(e) => setStyle(e.target.value)}>{STYLES.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
              <label className="auth-label">Season<select className="auth-input" value={season} onChange={(e) => setSeason(e.target.value)}>{SEASONS.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
              <label className="auth-label">Details<textarea className="auth-input" rows={2} value={details} onChange={(e) => setDetails(e.target.value)} /></label>
              <label className="auth-label">Pairs with<textarea className="auth-input" rows={2} value={pairsWith} onChange={(e) => setPairsWith(e.target.value)} /></label>
            </div>
            <div style={{ display: "flex", gap: "0.625rem", marginTop: "1rem" }}>
              <button className="btn-ghost" onClick={handleCancel} disabled={saving} style={{ flex: 1 }}>Cancel</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1 }}>{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── DNA TAB ──────────────────────────────────────────────────────────────────
function DNATab({ wardrobe, session, profile, showNotification }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [dna, setDna] = useState(null);
  const [lastComputedCount, setLastComputedCount] = useState(0);

  useEffect(() => {
    if (profile?.wardrobe_dna) {
      try {
        const cached = typeof profile.wardrobe_dna === "string" ? JSON.parse(profile.wardrobe_dna) : profile.wardrobe_dna;
        setDna(cached); setLastComputedCount(cached.computed_at_count || 0);
      } catch {}
    }
  }, [profile?.wardrobe_dna]);

  const itemsAddedSince = wardrobe.length - lastComputedCount;
  const isStale = dna && itemsAddedSince >= 5;
  const hasMinimum = wardrobe.length >= 5;

  const computeDNA = async () => {
    if (!hasMinimum) { showNotification("Add at least 5 items first"); return; }
    setAnalyzing(true);
    try {
      const wardrobeText = wardrobe.map(i => `- ${i.name} (Category: ${i.category}, Color: ${i.color}, Style: ${i.style}${i.season ? ", Season: " + i.season : ""}${i.details ? ", Details: " + i.details : ""})`).join("\n");
      const styleNote = profile?.style_preference === "mens" ? "User prefers men's clothing." : profile?.style_preference === "womens" ? "User prefers women's clothing." : "";
      const response = await apiResponse("/api/claude", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 2500, messages: [{ role: "user", content: `You are a personal wardrobe analyst. Analyze this person's wardrobe and produce their "Wardrobe DNA".\n\n${styleNote}\n\nWARDROBE (${wardrobe.length} items):\n${wardrobeText}\n\nRespond ONLY with valid JSON, no markdown:\n{"headline":"one-line distinctive characterization","style_breakdown":[{"style":"Classic","percent":45,"evidence":"brief note"}],"palette":[{"color":"Navy","percent":28,"role":"primary anchor"}],"formality":{"tailored_percent":25,"smart_casual_percent":45,"casual_percent":25,"athletic_percent":5,"summary":"summary"},"gaps":[{"gap":"gap description","suggestion":"what would help"}],"signature_pieces":["3-5 keystone items"],"rare_combinations":"one unexpected combination observation","personality_summary":"2-3 sentence sharp stylist portrait"}` }] })
      });
      const data = await response.json();
      if (!response.ok || !data.content || !data.content[0]) throw new Error(data.error || data.detail?.error?.message || "Analysis failed");
      const text = data.content[0].text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(text);
      parsed.computed_at = new Date().toISOString();
      parsed.computed_at_count = wardrobe.length;
      const { error } = await supabase.from("profiles").update({ wardrobe_dna: parsed }).eq("id", session.user.id);
      if (error) throw error;
      setDna(parsed); setLastComputedCount(wardrobe.length);
      showNotification("Wardrobe DNA computed");
    } catch (err) { showNotification("DNA failed: " + err.message); }
    finally { setAnalyzing(false); }
  };

  return (
    <div className="tab-content">
      <div className="section-header"><div>
        <h2 className="section-title">Wardrobe DNA<HelpTip label="What is Wardrobe DNA?"><strong>Your style profile, decoded.</strong> AI analyzes every item and shows you who you are by what you own — style breakdown, color palette, formality lean, and gaps worth filling.</HelpTip></h2>
        <p className="section-sub">Who you are, decoded from what you wear</p>
      </div></div>
      {!hasMinimum && <div className="dna-empty"><h3 className="dna-empty-title">Add 5+ items to unlock your DNA</h3><p className="dna-empty-sub">The Lewk needs a baseline before the analysis is meaningful. You currently have <strong>{wardrobe.length}</strong> {wardrobe.length === 1 ? "item" : "items"}.</p></div>}
      {hasMinimum && !dna && <div className="dna-empty"><h3 className="dna-empty-title">Decode your wardrobe</h3><p className="dna-empty-sub">Run analysis on your {wardrobe.length} items. Takes about 15 seconds.</p><button className="btn-primary btn-large" onClick={computeDNA} disabled={analyzing}>{analyzing ? "Analyzing..." : <><Icon.Sparkle /> Compute my DNA</>}</button></div>}
      {dna && (
        <>
          {isStale && <div className="dna-stale-banner"><span>You've added {itemsAddedSince} items since last analysis.</span><button className="btn-ghost btn-small" onClick={computeDNA} disabled={analyzing}>{analyzing ? "Refreshing..." : "Refresh DNA"}</button></div>}
          <div className="dna-hero"><div className="dna-hero-mark">V</div><div className="dna-hero-content"><div className="dna-hero-label">Your Wardrobe DNA</div><h3 className="dna-hero-headline">{dna.headline}</h3></div></div>
          {dna.personality_summary && <div className="dna-summary"><p>{dna.personality_summary}</p></div>}
          {dna.style_breakdown && dna.style_breakdown.length > 0 && (
            <div className="dna-section"><h4 className="dna-section-title">Style breakdown</h4>
              <div className="dna-bars">{dna.style_breakdown.map((s, i) => (<div key={i} className="dna-bar-row"><div className="dna-bar-label-row"><span className="dna-bar-label">{s.style}</span><span className="dna-bar-percent">{s.percent}%</span></div><div className="dna-bar-track"><div className="dna-bar-fill" style={{ width: `${Math.min(100, s.percent)}%` }} /></div>{s.evidence && <div className="dna-bar-evidence">{s.evidence}</div>}</div>))}</div>
            </div>
          )}
          {dna.palette && dna.palette.length > 0 && (
            <div className="dna-section"><h4 className="dna-section-title">Your palette</h4>
              <div className="dna-palette">{dna.palette.map((p, i) => (<div key={i} className="dna-palette-item"><div className="dna-palette-swatch" style={{ background: colorToCSS(p.color) }} /><div className="dna-palette-info"><div className="dna-palette-color">{p.color}</div><div className="dna-palette-percent">{p.percent}%</div>{p.role && <div className="dna-palette-role">{p.role}</div>}</div></div>))}</div>
            </div>
          )}
          {dna.formality && (
            <div className="dna-section"><h4 className="dna-section-title">Formality lean</h4>
              <div className="dna-formality-stack"><div className="dna-formality-bar">
                {dna.formality.tailored_percent > 0 && <div className="dna-formality-segment dna-tailored" style={{ width: `${dna.formality.tailored_percent}%` }}>{dna.formality.tailored_percent >= 12 && `Tailored ${dna.formality.tailored_percent}%`}</div>}
                {dna.formality.smart_casual_percent > 0 && <div className="dna-formality-segment dna-smart-casual" style={{ width: `${dna.formality.smart_casual_percent}%` }}>{dna.formality.smart_casual_percent >= 12 && `Smart Casual ${dna.formality.smart_casual_percent}%`}</div>}
                {dna.formality.casual_percent > 0 && <div className="dna-formality-segment dna-casual" style={{ width: `${dna.formality.casual_percent}%` }}>{dna.formality.casual_percent >= 12 && `Casual ${dna.formality.casual_percent}%`}</div>}
                {dna.formality.athletic_percent > 0 && <div className="dna-formality-segment dna-athletic" style={{ width: `${dna.formality.athletic_percent}%` }}>{dna.formality.athletic_percent >= 12 && `Athletic ${dna.formality.athletic_percent}%`}</div>}
              </div>{dna.formality.summary && <p className="dna-formality-summary">{dna.formality.summary}</p>}</div>
            </div>
          )}
          {dna.signature_pieces && dna.signature_pieces.length > 0 && (
            <div className="dna-section"><h4 className="dna-section-title">Signature pieces</h4><p className="dna-section-sub">The keystones — items that define your wardrobe.</p>
              <div className="dna-signature-list">{dna.signature_pieces.map((piece, i) => (<div key={i} className="dna-signature-item"><span className="dna-signature-marker">{String(i + 1).padStart(2, "0")}</span><span>{piece}</span></div>))}</div>
            </div>
          )}
          {dna.rare_combinations && <div className="dna-section dna-callout"><h4 className="dna-callout-label">A thing we noticed</h4><p className="dna-callout-text">{dna.rare_combinations}</p></div>}
          {dna.gaps && dna.gaps.length > 0 && (
            <div className="dna-section"><h4 className="dna-section-title">Wardrobe gaps</h4><p className="dna-section-sub">Worth filling — these add real outfit options.</p>
              <div className="dna-gaps-list">{dna.gaps.map((g, i) => (<div key={i} className="dna-gap-row"><div className="dna-gap-name">{g.gap}</div>{g.suggestion && <div className="dna-gap-suggestion">{g.suggestion}</div>}</div>))}</div>
            </div>
          )}
          <div className="dna-footer"><span>Last computed {dna.computed_at ? new Date(dna.computed_at).toLocaleDateString() : "—"}</span><button className="btn-ghost btn-small" onClick={computeDNA} disabled={analyzing}>{analyzing ? "Refreshing..." : "Refresh"}</button></div>
        </>
      )}
    </div>
  );
}

// ─── STYLE TAB ────────────────────────────────────────────────────────────────
// Weather is fetched silently via geolocation when the tab loads.
// It's injected into the Claude prompt automatically — the user just types the occasion.
function StyleTab({ wardrobe, profile, showNotification }) {
  const [mode, setMode] = useState("ask");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [outfit, setOutfit] = useState(null);
  const [selected, setSelected] = useState([]);
  const [inspirationPhoto, setInspirationPhoto] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [lookAnalysis, setLookAnalysis] = useState(null);
  const inspirationFileRef = useRef();

  // ── Weather state ──────────────────────────────────────────────────────────
  const [weather, setWeather] = useState(null); // { city, temp, conditions, temp_unit }
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Silently fetch weather on mount using browser geolocation
  useEffect(() => {
    if (!navigator.geolocation) return;
    setWeatherLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          // Pass coordinates directly — no reverse geocoding, no city name ambiguity
          const wj = await apiFetch("/api/weather", { body: { lat: latitude, lon: longitude } });
          if (wj.days && wj.days.length > 0) {
            const today = wj.days[0];
            setWeather({
              city: wj.location,
              temp: today.temp_high,
              temp_low: today.temp_low,
              conditions: today.conditions,
              rain: today.rain_mm > 0,
            });
          }
        } catch {
          // Weather is non-critical — fail silently
        } finally {
          setWeatherLoading(false);
        }
      },
      () => { setWeatherLoading(false); }, // User denied location — silent fail
      { timeout: 8000 }
    );
  }, []);

  const toggle = (id) => { setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]); };

  const getOutfit = async () => {
    if (!prompt.trim() && selected.length === 0) return;
    setLoading(true);
    try {
      const wardrobeText = wardrobe.map(i => `- ${i.name} (${i.category}, ${i.color}, ${i.style})`).join("\n");
      const anchorText = selected.length > 0 ? `\n\nMust include these pieces: ${selected.map(id => wardrobe.find(i => i.id === id)?.name).filter(Boolean).join(", ")}` : "";
      const userPrompt = prompt || "an outfit for today";
      const styleNote = profile?.style_preference === "mens" ? "\n\nThe person prefers men's clothing categories." : profile?.style_preference === "womens" ? "\n\nThe person prefers women's clothing categories." : "";

      // Build weather context string if available
      const weatherNote = weather
        ? `\n\nCURRENT WEATHER (${weather.city}): ${weather.temp_low}–${weather.temp}°F, ${weather.conditions}${weather.rain ? ", rain expected" : ""}. Factor this into your outfit recommendation — suggest layers, waterproofing, or weather-appropriate fabrics as needed.`
        : "";

      const response = await apiResponse("/api/claude", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 1500, messages: [{ role: "user", content: `You are a personal stylist. Build an outfit from this wardrobe for: ${userPrompt}${anchorText}${styleNote}${weatherNote}\n\nWARDROBE:\n${wardrobeText}\n\nRespond ONLY with valid JSON:\n{"outfit_name":"evocative name","pieces":[{"name":"item","role":"top/bottom/shoes/etc"}],"reasoning":"why these work","stylist_note":"pro tip"}` }] })
      });
      const data = await response.json();
      if (!response.ok || !data.content || !data.content[0]) throw new Error(data.error || data.detail?.error?.message || JSON.stringify(data).slice(0, 300));
      setOutfit(JSON.parse(data.content[0].text.replace(/```json|```/g, "").trim()));
    } catch (err) { showNotification("Styling failed: " + err.message); }
    finally { setLoading(false); }
  };

  const handleInspirationFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try { const compressed = await compressImage(file); setInspirationPhoto(compressed); setLookAnalysis(null); }
    catch (err) { showNotification("Couldn't read photo: " + err.message); }
  };

  const analyzeInspiration = async () => {
    if (!inspirationPhoto) return;
    setAnalyzing(true);
    try {
      const wardrobeText = wardrobe.map(i => `- ${i.name} (${i.category}, color: ${i.color}, style: ${i.style}${i.details ? `, ${i.details}` : ""})`).join("\n");
      const styleNote = profile?.style_preference === "mens" ? "The user prefers men's clothing." : profile?.style_preference === "womens" ? "The user prefers women's clothing." : "The user wears a mix of styles.";
      const mimeMatch = inspirationPhoto.match(/^data:(image\/[a-z+]+);base64,(.+)$/i);
      const mediaType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      const base64 = mimeMatch ? mimeMatch[2] : inspirationPhoto.split(",")[1];
      const response = await apiResponse("/api/claude", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 2500, messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
          { type: "text", text: `You're a personal stylist analyzing an inspiration photo to help recreate the outfit from the user's existing wardrobe.\n\n${styleNote}\n\nTHE USER'S WARDROBE (${wardrobe.length} items):\n${wardrobeText}\n\nRespond ONLY with valid JSON:\n{"look_name":"evocative name","vibe_description":"2-3 sentences","outfit_breakdown":[{"garment_in_photo":"what you see","role":"top/bottom/outerwear/shoes/accessory","wardrobe_match":"exact name or null","match_quality":"perfect/close/loose/none","match_reason":"brief","shopping_suggestion":"if no match"}],"recreation_outfit":["wardrobe item names"],"shopping_gaps":["items to buy"],"styling_notes":"how to style"}` }
        ]}] })
      });
      const data = await response.json();
      if (!response.ok || !data.content || !data.content[0]) throw new Error(data.error || data.detail?.error?.message || JSON.stringify(data).slice(0, 300));
      setLookAnalysis(JSON.parse(data.content[0].text.replace(/```json|```/g, "").trim()));
    } catch (err) { showNotification("Analysis failed: " + err.message); }
    finally { setAnalyzing(false); }
  };

  const resetLook = () => { setInspirationPhoto(null); setLookAnalysis(null); };

  return (
    <div className="tab-content">
      <div className="section-header"><h2 className="section-title">Style Me</h2><p className="section-sub">Your AI stylist, always on call</p></div>
      <div className="style-mode-tabs">
        <button className={`style-mode-btn ${mode === "ask" ? "style-mode-active" : ""}`} onClick={() => setMode("ask")}>💬 Ask the Stylist</button>
        <button className={`style-mode-btn ${mode === "look" ? "style-mode-active" : ""}`} onClick={() => setMode("look")}>📸 Get the Look</button>
      </div>

      {mode === "ask" && (
        <>
          {/* Weather pill — shows when weather is available */}
          {weather && (
            <div className="weather-pill">
              <span className="weather-pill-icon">{weather.rain ? "🌧" : weather.temp < 50 ? "🧥" : weather.temp < 65 ? "🌤" : "☀️"}</span>
              <span className="weather-pill-text">{weather.city} · {weather.temp_low}–{weather.temp}°F, {weather.conditions}</span>
            </div>
          )}
          <div className="style-input">
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="What's the occasion? e.g. 'first date at a wine bar' or 'casual but put-together for a museum'" rows={3} className="style-textarea" />
            {selected.length > 0 && <div className="anchor-pills"><span className="anchor-label">Anchored to:</span>{selected.map(id => { const item = wardrobe.find(i => i.id === id); return item ? <span key={id} className="anchor-pill">{item.name} <button onClick={() => toggle(id)}>×</button></span> : null; })}</div>}
            <button className="btn-primary btn-large" onClick={getOutfit} disabled={loading}>{loading ? "Styling..." : <><Icon.Sparkle /> Get my outfit</>}</button>
          </div>
          {outfit && (
            <div className="outfit-result">
              <div className="outfit-header"><h3 className="outfit-title">{outfit.outfit_name}</h3></div>
              <div className="outfit-pieces">{outfit.pieces.map((p, i) => <div key={i} className="outfit-piece"><span className="piece-role">{p.role}</span><span className="piece-name">{p.name}</span></div>)}</div>
              <div className="outfit-reasoning"><p>{outfit.reasoning}</p></div>
              <div className="stylist-note"><span className="note-label">Stylist's note</span><p>{outfit.stylist_note}</p></div>
            </div>
          )}
          <div className="anchor-section">
            <h3 className="anchor-heading">Or anchor an outfit around specific pieces</h3>
            <div className="anchor-grid">
              {wardrobe.map(item => (
                <button key={item.id} className={`anchor-card ${selected.includes(item.id) ? "anchor-selected" : ""}`} onClick={() => toggle(item.id)}>
                  <div className="anchor-visual">{item.image_url ? <img src={item.image_url} alt={item.name} /> : <div className="anchor-emoji">{CATEGORY_EMOJI[item.category] || "✨"}</div>}</div>
                  <div className="anchor-name">{item.name}</div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {mode === "look" && (
        <>
          <div className="look-input">
            {!inspirationPhoto ? (
              <>
                <div className="look-prompt"><h3 className="look-title">Upload an inspiration photo</h3><p className="look-sub">Saw an outfit you love on Pinterest, Instagram, or anywhere else? Upload it and I'll match it to your wardrobe — and tell you what you're missing.</p></div>
                <button className="upload-card upload-card-primary" onClick={() => inspirationFileRef.current?.click()}><Icon.Camera /><div><div className="upload-title">Add inspiration photo</div><div className="upload-sub">Camera, photo library, or screenshot</div></div></button>
                <input ref={inspirationFileRef} type="file" accept="image/*" onChange={handleInspirationFile} hidden />
              </>
            ) : (
              <>
                <div className="inspiration-preview"><img src={inspirationPhoto} alt="Inspiration" /><button className="btn-ghost" onClick={resetLook}>Use a different photo</button></div>
                {!lookAnalysis && <button className="btn-primary btn-large btn-full" onClick={analyzeInspiration} disabled={analyzing}>{analyzing ? "Analyzing the look... (15-30s)" : <><Icon.Sparkle /> Get the Look</>}</button>}
              </>
            )}
          </div>
          {lookAnalysis && (
            <div className="look-result">
              <div className="look-header"><h3 className="outfit-title">{lookAnalysis.look_name}</h3><p className="look-vibe">{lookAnalysis.vibe_description}</p></div>
              <h4 className="look-section-heading">The breakdown</h4>
              <div className="look-breakdown">
                {lookAnalysis.outfit_breakdown.map((item, i) => (
                  <div key={i} className={`breakdown-row breakdown-${item.match_quality}`}>
                    <div className="breakdown-role">{item.role}</div>
                    <div className="breakdown-content">
                      <div className="breakdown-photo"><span className="breakdown-label">In the photo:</span> {item.garment_in_photo}</div>
                      {item.wardrobe_match ? (
                        <div className="breakdown-match">
                          <span className={`match-badge match-${item.match_quality}`}>{item.match_quality === "perfect" && "✓ Perfect match"}{item.match_quality === "close" && "≈ Close match"}{item.match_quality === "loose" && "~ Loose match"}</span>
                          <span className="match-name">{item.wardrobe_match}</span>
                          {item.match_reason && <p className="match-reason">{item.match_reason}</p>}
                        </div>
                      ) : (
                        <div className="breakdown-shop"><span className="shop-badge">Shopping gap</span><p className="shop-suggestion">{item.shopping_suggestion}</p></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {lookAnalysis.recreation_outfit && lookAnalysis.recreation_outfit.length > 0 && (<><h4 className="look-section-heading">Recreate from your wardrobe</h4><div className="recreation-pieces">{lookAnalysis.recreation_outfit.map((name, i) => <div key={i} className="outfit-piece"><span className="piece-name">{name}</span></div>)}</div></>)}
              {lookAnalysis.shopping_gaps && lookAnalysis.shopping_gaps.length > 0 && (<><h4 className="look-section-heading">To complete this look</h4><ul className="shopping-list">{lookAnalysis.shopping_gaps.map((gap, i) => <li key={i}>{gap}</li>)}</ul></>)}
              {lookAnalysis.styling_notes && <div className="stylist-note"><span className="note-label">Styling notes</span><p>{lookAnalysis.styling_notes}</p></div>}
              <button className="btn-ghost btn-full" onClick={resetLook} style={{ marginTop: "1.5rem" }}>Try another look</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── PACK TAB ─────────────────────────────────────────────────────────────────
const TRANSPORTATION_OPTIONS = [
  { id: "flying", emoji: "✈️", label: "Flying" }, { id: "driving", emoji: "🚗", label: "Driving" },
  { id: "train", emoji: "🚆", label: "Train" }, { id: "cruise", emoji: "🚢", label: "Cruise" },
  { id: "other", emoji: "🤷", label: "Other" },
];
const BAG_OPTIONS = [
  { id: "personal", emoji: "🎒", label: "Personal item only", desc: "Fits under seat" },
  { id: "carryon", emoji: "🧳", label: "Carry-on", desc: "Overhead bin, no checked" },
  { id: "carryon_checked", emoji: "🧳➕", label: "Carry-on + checked", desc: "More room to pack" },
  { id: "multiple_checked", emoji: "🧳🧳", label: "Multiple checked bags", desc: "No constraints" },
];
const SPECIAL_EVENT_OPTIONS = [
  { id: "in_da_club", emoji: "🪩", label: "In Da Club", desc: "Bar / nightlife" },
  { id: "date_night", emoji: "💕", label: "Date night", desc: "Romantic dinner" },
  { id: "fancy_dinner", emoji: "🥂", label: "Fancy dinner", desc: "Upscale restaurant" },
  { id: "black_tie", emoji: "🎩", label: "Black tie event", desc: "Formal gala, wedding" },
  { id: "presentation", emoji: "💼", label: "Big presentation", desc: "Interview, pitch, meeting" },
  { id: "photo_op", emoji: "📸", label: "Photo opportunity", desc: "Family photos, milestone" },
];

function PackTab({ wardrobe, session, profile, showNotification }) {
  const [trips, setTrips] = useState([]);
  const [view, setView] = useState("list");
  const [currentTrip, setCurrentTrip] = useState(null);
  const [calendarConnected, setCalendarConnected] = useState(false);

  useEffect(() => { if (!session?.user?.id) return; loadTrips(); checkCalendar(); }, [session?.user?.id]);

  const loadTrips = async () => { const { data } = await supabase.from("trips").select("*").order("start_date", { ascending: false }); if (data) setTrips(data); };
  const checkCalendar = async () => { const { data } = await supabase.from("google_tokens").select("user_id").eq("user_id", session.user.id).maybeSingle(); setCalendarConnected(!!data); };
  const connectCalendar = () => {
    if (!GOOGLE_CLIENT_ID) { showNotification("Google Calendar isn't configured yet."); return; }
    const redirectUri = `${window.location.origin}/`;
    const scope = "https://www.googleapis.com/auth/calendar.readonly";
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(GOOGLE_CLIENT_ID)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent&state=thelewk_calendar`;
    window.location.href = url;
  };
  const disconnectCalendar = async () => {
    const { error } = await supabase.from("google_tokens").delete().eq("user_id", session.user.id);
    if (error) { showNotification("Disconnect failed: " + error.message); return; }
    setCalendarConnected(false); showNotification("Calendar disconnected");
  };

  const newTrip = () => { const start = new Date(); const end = new Date(); end.setDate(start.getDate() + 3); const iso = (d) => d.toISOString().slice(0, 10); setCurrentTrip({ destination: "", start_date: iso(start), end_date: iso(end), transportation: null, bag_setup: null, days: [], special_events: [], manual_notes: "" }); setView("wizard"); };
  const editTrip = (trip) => { setCurrentTrip(trip); setView("wizard"); };
  const viewPlan = (trip) => { setCurrentTrip(trip); setView("plan"); };
  const deleteTrip = async (id) => { if (!confirm("Delete this trip?")) return; await supabase.from("trips").delete().eq("id", id); setTrips(prev => prev.filter(t => t.id !== id)); showNotification("Trip deleted"); };

  const saveTrip = async (trip) => {
    if (trip.id) { const { data } = await supabase.from("trips").update(trip).eq("id", trip.id).select().single(); if (data) { setTrips(prev => prev.map(t => t.id === data.id ? data : t)); return data; } }
    else { const { data } = await supabase.from("trips").insert({ ...trip, user_id: session.user.id }).select().single(); if (data) { setTrips(prev => [data, ...prev]); return data; } }
    return trip;
  };

  if (view === "wizard") return <TripWizard trip={currentTrip} wardrobe={wardrobe} profile={profile} session={session} calendarConnected={calendarConnected} onSave={saveTrip} onDone={(savedTrip) => { setCurrentTrip(savedTrip); setView("plan"); }} onCancel={() => setView("list")} showNotification={showNotification} />;
  if (view === "plan" && currentTrip) return <TripPlanView trip={currentTrip} onEdit={() => setView("wizard")} onBack={() => setView("list")} />;

  return (
    <div className="tab-content">
      <div className="section-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem" }}>
          <div><h2 className="section-title">Pack Smart</h2><p className="section-sub">Build a trip, get a packing plan</p></div>
          <button className="btn-primary btn-large" onClick={newTrip}><Icon.Suitcase /> New trip</button>
        </div>
      </div>
      <div className="calendar-status">
        {calendarConnected ? (
          <><span>Google Calendar connected</span><button className="btn-ghost btn-small" onClick={disconnectCalendar}>Disconnect</button></>
        ) : (
          <><span>Connect Google Calendar to include events in packing plans.</span><button className="btn-ghost btn-small" onClick={connectCalendar}>Connect calendar</button></>
        )}
      </div>
      {trips.length === 0 ? <div className="empty-state"><p style={{ marginBottom: "1rem" }}>No trips yet.</p><button className="btn-primary" onClick={newTrip}>Plan your first trip</button></div> : (
        <div className="trip-list">
          {trips.map(trip => (
            <div key={trip.id} className="trip-card">
              <div className="trip-card-main" onClick={() => trip.generated_plan ? viewPlan(trip) : editTrip(trip)}>
                <div className="trip-card-dest">{trip.destination}</div>
                <div className="trip-card-dates">{formatDate(trip.start_date)} – {formatDate(trip.end_date)}</div>
                <div className="trip-card-meta">
                  {trip.transportation && <span>{TRANSPORTATION_OPTIONS.find(t => t.id === trip.transportation)?.emoji}</span>}
                  {trip.bag_setup && <span>{BAG_OPTIONS.find(b => b.id === trip.bag_setup)?.emoji}</span>}
                  {trip.generated_plan ? <span className="trip-card-badge">✓ Planned</span> : <span className="trip-card-badge trip-draft">Draft</span>}
                </div>
              </div>
              <button className="trip-card-delete" onClick={() => deleteTrip(trip.id)} title="Delete"><Icon.Trash /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ─── TRIP WIZARD ──────────────────────────────────────────────────────────────
function TripWizard({ trip, wardrobe, profile, session, calendarConnected, onSave, onDone, onCancel, showNotification }) {
  const [step, setStep] = useState(1);
  const [destination, setDestination] = useState(trip.destination || "");
  const [startDate, setStartDate] = useState(trip.start_date || "");
  const [endDate, setEndDate] = useState(trip.end_date || "");
  const [transportation, setTransportation] = useState(trip.transportation || null);
  const [bagSetup, setBagSetup] = useState(trip.bag_setup || null);
  const [days, setDays] = useState(trip.days || []);
  const [specialEvents, setSpecialEvents] = useState(trip.special_events || []);
  const [manualNotes, setManualNotes] = useState(trip.manual_notes || "");
  const [generating, setGenerating] = useState(false);
  const totalSteps = 5;
  const isFlying = transportation === "flying";

  useEffect(() => {
    if (startDate && endDate && days.length === 0) {
      const start = new Date(startDate + "T00:00:00");
      const end = new Date(endDate + "T00:00:00");
      const numDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
      if (numDays > 0 && numDays <= 30) {
        const dayObjs = [];
        for (let i = 0; i < numDays; i++) { const d = new Date(start); d.setDate(start.getDate() + i); dayObjs.push({ date: d.toISOString().split("T")[0], mode: "all_day", activities: [], morning: [], afternoon: [], evening: [] }); }
        setDays(dayObjs);
      }
    }
  }, [startDate, endDate]);

  const updateDay = (idx, updater) => { setDays(prev => prev.map((d, i) => i === idx ? { ...d, ...updater } : d)); };
  const toggleDayActivity = (idx, slot, activityId) => { setDays(prev => prev.map((d, i) => { if (i !== idx) return d; const list = d[slot] || []; return { ...d, [slot]: list.includes(activityId) ? list.filter(a => a !== activityId) : [...list, activityId] }; })); };
  const toggleSpecialEvent = (eventId) => { setSpecialEvents(prev => { const existing = prev.find(e => e.id === eventId); return existing ? prev.filter(e => e.id !== eventId) : [...prev, { id: eventId, day: null }]; }); };
  const setSpecialEventDay = (eventId, day) => { setSpecialEvents(prev => prev.map(e => e.id === eventId ? { ...e, day } : e)); };

  const canAdvance = () => {
    if (step === 1) return destination.trim() && startDate && endDate && new Date(endDate) >= new Date(startDate);
    if (step === 2) return !!transportation && (!isFlying || !!bagSetup);
    if (step === 3) return days.length > 0;
    return true;
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      let saved = await onSave({ ...trip, destination, start_date: startDate, end_date: endDate, transportation, bag_setup: bagSetup, days, special_events: specialEvents, manual_notes: manualNotes });
      let weatherData = null;
      try {
        const wj = await apiFetch("/api/weather", { body: { city: destination } });
        const tripDays = (wj.days || []).filter(d => d.date >= startDate && d.date <= endDate); weatherData = { ...wj, days: tripDays.length > 0 ? tripDays : (wj.days || []).slice(0, 5) };
      } catch {}
      let calendarEvents = [];
      if (calendarConnected) {
        try {
          const { data: tokenRow } = await supabase.from("google_tokens").select("*").eq("user_id", session.user.id).single();
          if (tokenRow) {
            const cj = await apiFetch("/api/calendar", { body: { access_token: tokenRow.access_token, refresh_token: tokenRow.refresh_token, time_min: new Date(startDate + "T00:00:00").toISOString(), time_max: new Date(endDate + "T23:59:59").toISOString() } });
            calendarEvents = cj.events || [];
            if (cj.new_access_token) await supabase.from("google_tokens").update({ access_token: cj.new_access_token, expires_at: new Date(Date.now() + (cj.expires_in || 3600) * 1000).toISOString() }).eq("user_id", session.user.id);
          }
        } catch {}
      }
      const wardrobeText = wardrobe.map(i => `- ${i.name} (${i.category}, ${i.color}, ${i.style})`).join("\n");
      const transport = TRANSPORTATION_OPTIONS.find(t => t.id === transportation)?.label || "";
      const bag = BAG_OPTIONS.find(b => b.id === bagSetup);
      const bagNote = bag ? `BAG: ${bag.label} (${bag.desc})` : "";
      const styleNote = profile?.style_preference === "mens" ? "STYLE PREFERENCE: Men's clothing categories" : profile?.style_preference === "womens" ? "STYLE PREFERENCE: Women's clothing categories" : "STYLE PREFERENCE: Mix of styles";
      const weatherSummary = weatherData ? `LOCATION: ${weatherData.location}\nFORECAST:\n${weatherData.days.map(d => `  ${d.date}: ${d.temp_low}-${d.temp_high}°F, ${d.conditions}${d.rain_mm > 0 ? `, ${d.rain_mm}mm rain` : ""}`).join("\n")}` : `LOCATION: ${destination}\nWEATHER: not available`;
      const daysText = days.map((d, i) => {
        const dayNum = i + 1;
        const calForDay = calendarEvents.filter(ev => (ev.start?.dateTime || ev.start?.date || "").slice(0, 10) === d.date).map(ev => ev.summary).filter(Boolean);
        if (d.mode === "split") {
          const m = d.morning?.map(a => ACTIVITY_OPTIONS.find(o => o.id === a)?.label).filter(Boolean).join(", ") || "(none)";
          const a = d.afternoon?.map(a => ACTIVITY_OPTIONS.find(o => o.id === a)?.label).filter(Boolean).join(", ") || "(none)";
          const e = d.evening?.map(a => ACTIVITY_OPTIONS.find(o => o.id === a)?.label).filter(Boolean).join(", ") || "(none)";
          return `Day ${dayNum} (${d.date}):\n  Morning: ${m}\n  Afternoon: ${a}\n  Evening: ${e}${calForDay.length ? `\n  Calendar: ${calForDay.join("; ")}` : ""}`;
        }
        const acts = d.activities?.map(a => ACTIVITY_OPTIONS.find(o => o.id === a)?.label).filter(Boolean).join(", ") || "(unspecified)";
        return `Day ${dayNum} (${d.date}): ${acts}${calForDay.length ? ` | Calendar: ${calForDay.join("; ")}` : ""}`;
      }).join("\n");
      const specialEventsText = specialEvents.length > 0 ? specialEvents.map(e => { const opt = SPECIAL_EVENT_OPTIONS.find(o => o.id === e.id); const dayNote = e.day ? ` (Day ${e.day})` : ""; return `  ★ ${opt?.label}${dayNote}: ${opt?.desc}`; }).join("\n") : "  None";
      const response = await apiResponse("/api/claude", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 3000, messages: [{ role: "user", content: `Build a smart packing plan for this trip.\n\nDESTINATION: ${destination}\nDATES: ${startDate} to ${endDate} (${days.length} days)\nTRANSPORTATION: ${transport}\n${bagNote}\n${styleNote}\n\n${weatherSummary}\n\nDAILY ACTIVITIES:\n${daysText}\n\nSPECIAL EVENTS:\n${specialEventsText}\n\n${manualNotes ? `ADDITIONAL NOTES: ${manualNotes}` : ""}\n\nWARDROBE (${wardrobe.length} items):\n${wardrobeText}\n\nRespond ONLY with valid JSON:\n{"summary":"one-line trip strategy","days":[{"day":1,"date":"YYYY-MM-DD","weather":"brief","activities":"what's happening","outfit":["item names"],"note":"why this works","is_special":false}],"essentials":["pieces to pack"],"skip_list":["items not to pack"],"special_callouts":["special event outfit highlights"]}` }] })
      });
      const data = await response.json();
      if (!response.ok || !data.content || !data.content[0]) throw new Error(data.error || data.detail?.error?.message || "AI generation failed");
      const plan = JSON.parse(data.content[0].text.replace(/```json|```/g, "").trim());
      const finalTrip = await onSave({ ...saved, weather_data: weatherData, calendar_events: calendarEvents, generated_plan: plan });
      onDone(finalTrip);
    } catch (err) { showNotification("Plan failed: " + err.message); }
    finally { setGenerating(false); }
  };

  return (
    <div className="tab-content">
      <div className="wizard-header">
        <button className="btn-ghost" onClick={onCancel}>← Cancel</button>
        <div className="wizard-progress">{[1,2,3,4,5].map(n => <div key={n} className={`wizard-dot ${step >= n ? "wizard-dot-active" : ""} ${step === n ? "wizard-dot-current" : ""}`}>{n}</div>)}</div>
      </div>
      {step === 1 && <div className="wizard-step"><h2 className="wizard-title">Where & when?</h2><p className="wizard-sub">Let's start with the basics.</p>
        <label className="auth-label">Destination<input className="auth-input" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Paris, France" autoFocus /></label>
        <div className="pack-row">
          <label className="auth-label">Start date<input className="auth-input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></label>
          <label className="auth-label">End date<input className="auth-input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></label>
        </div>
      </div>}
      {step === 2 && <div className="wizard-step"><h2 className="wizard-title">How are you getting there?</h2><p className="wizard-sub">This affects packing strategy.</p>
        <div className="transport-grid">{TRANSPORTATION_OPTIONS.map(t => <button key={t.id} type="button" className={`transport-card ${transportation === t.id ? "transport-selected" : ""}`} onClick={() => setTransportation(t.id)}><span className="transport-emoji">{t.emoji}</span><span>{t.label}</span></button>)}</div>
        {isFlying && <div style={{ marginTop: "1.5rem" }}><h3 className="wizard-subtitle">What bag are you bringing?</h3><div className="bag-grid">{BAG_OPTIONS.map(b => <button key={b.id} type="button" className={`bag-card ${bagSetup === b.id ? "bag-selected" : ""}`} onClick={() => setBagSetup(b.id)}><span className="bag-emoji">{b.emoji}</span><div><div className="bag-label">{b.label}</div><div className="bag-desc">{b.desc}</div></div></button>)}</div></div>}
      </div>}
      {step === 3 && <div className="wizard-step"><h2 className="wizard-title">Plan your days</h2><p className="wizard-sub">Pick activities for each day.</p>
        <div className="days-list">{days.map((d, idx) => <DayCard key={idx} day={d} dayNum={idx + 1} onToggleAll={(actId) => { setDays(prev => prev.map((dy, i) => { if (i !== idx) return dy; const list = dy.activities || []; return { ...dy, activities: list.includes(actId) ? list.filter(a => a !== actId) : [...list, actId] }; })); }} onToggleSlot={(slot, actId) => toggleDayActivity(idx, slot, actId)} onSetMode={(mode) => updateDay(idx, { mode })} />)}</div>
      </div>}
      {step === 4 && <div className="wizard-step"><h2 className="wizard-title">Special events?</h2><p className="wizard-sub">Any moments where you want to look extra sharp?</p>
        <div className="special-events-grid">{SPECIAL_EVENT_OPTIONS.map(opt => { const selected = specialEvents.find(e => e.id === opt.id); return (<div key={opt.id} className={`special-event-card ${selected ? "special-selected" : ""}`}><button type="button" className="special-event-button" onClick={() => toggleSpecialEvent(opt.id)}><span className="special-emoji">{opt.emoji}</span><div><div className="special-label">{opt.label}</div><div className="special-desc">{opt.desc}</div></div></button>{selected && days.length > 0 && <div className="special-day-picker"><span className="special-day-label">Which day?</span><select className="special-day-select" value={selected.day || ""} onChange={(e) => setSpecialEventDay(opt.id, e.target.value ? Number(e.target.value) : null)}><option value="">Any / not sure</option>{days.map((d, i) => <option key={i} value={i + 1}>Day {i + 1} — {formatDate(d.date)}</option>)}</select></div>}</div>); })}</div>
      </div>}
      {step === 5 && <div className="wizard-step"><h2 className="wizard-title">Review & generate</h2><p className="wizard-sub">We'll pull live weather and calendar events, then build your plan.</p>
        <div className="review-grid">
          <div className="review-row"><strong>Destination</strong><span>{destination}</span></div>
          <div className="review-row"><strong>Dates</strong><span>{formatDate(startDate)} – {formatDate(endDate)} ({days.length} days)</span></div>
          <div className="review-row"><strong>Transport</strong><span>{TRANSPORTATION_OPTIONS.find(t => t.id === transportation)?.emoji} {TRANSPORTATION_OPTIONS.find(t => t.id === transportation)?.label}</span></div>
          {bagSetup && <div className="review-row"><strong>Bag</strong><span>{BAG_OPTIONS.find(b => b.id === bagSetup)?.label}</span></div>}
          <div className="review-row"><strong>Calendar</strong><span>{calendarConnected ? "✓ Will pull events" : "Not connected"}</span></div>
          <div className="review-row"><strong>Special events</strong><span>{specialEvents.length > 0 ? specialEvents.map(e => SPECIAL_EVENT_OPTIONS.find(o => o.id === e.id)?.emoji).join(" ") : "None"}</span></div>
        </div>
        <label className="auth-label" style={{ marginTop: "1.5rem" }}>Anything else? (optional)<textarea className="auth-input" rows={3} value={manualNotes} onChange={(e) => setManualNotes(e.target.value)} placeholder="Bringing my own toiletries. Don't forget my running shoes." /></label>
        <button className="btn-primary btn-large btn-full" style={{ marginTop: "1rem" }} onClick={handleGenerate} disabled={generating}>{generating ? "Building your plan... (15-30s)" : <><Icon.Sparkle /> Generate packing plan</>}</button>
      </div>}
      <div className="wizard-nav">
        {step > 1 && <button className="btn-ghost" onClick={() => setStep(step - 1)} disabled={generating}>← Back</button>}
        {step < totalSteps && <button className="btn-primary" onClick={() => setStep(step + 1)} disabled={!canAdvance() || generating} style={{ marginLeft: "auto" }}>Next →</button>}
      </div>
    </div>
  );
}

function DayCard({ day, dayNum, onToggleAll, onToggleSlot, onSetMode }) {
  const isSplit = day.mode === "split";
  return (
    <div className="day-card">
      <div className="day-card-header">
        <div className="day-card-title"><span className="day-card-num">Day {dayNum}</span><span className="day-card-date">{formatDate(day.date)}</span></div>
        <button type="button" className="day-card-toggle" onClick={() => onSetMode(isSplit ? "all_day" : "split")}>{isSplit ? "← Single all-day" : "Split into morning/afternoon/evening"}</button>
      </div>
      {!isSplit ? (
        <div className="day-activities">{ACTIVITY_OPTIONS.map(act => <button key={act.id} type="button" className={`activity-chip ${day.activities?.includes(act.id) ? "activity-selected" : ""}`} onClick={() => onToggleAll(act.id)}><span className="activity-emoji">{act.emoji}</span><span className="activity-label">{act.label}</span></button>)}</div>
      ) : (
        ["morning", "afternoon", "evening"].map(slot => (
          <div key={slot} className="day-slot"><div className="day-slot-label">{slot}</div><div className="day-activities">{ACTIVITY_OPTIONS.map(act => <button key={act.id} type="button" className={`activity-chip activity-chip-sm ${day[slot]?.includes(act.id) ? "activity-selected" : ""}`} onClick={() => onToggleSlot(slot, act.id)}><span className="activity-emoji">{act.emoji}</span><span className="activity-label">{act.label}</span></button>)}</div></div>
        ))
      )}
    </div>
  );
}

function TripPlanView({ trip, onEdit, onBack }) {
  const plan = trip.generated_plan;
  if (!plan) return (<div className="tab-content"><button className="btn-ghost" onClick={onBack}>← Back to trips</button><p style={{ marginTop: "2rem" }}>No plan generated yet.</p><button className="btn-primary" onClick={onEdit}>Open trip wizard</button></div>);
  return (
    <div className="tab-content">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.75rem" }}>
        <button className="btn-ghost" onClick={onBack}>← All trips</button><button className="btn-ghost" onClick={onEdit}>Edit trip</button>
      </div>
      <div className="section-header"><h2 className="section-title">{trip.destination}</h2><p className="section-sub">{formatDate(trip.start_date)} – {formatDate(trip.end_date)}</p></div>
      <div className="pack-plan">
        <div className="plan-summary">{plan.summary}</div>
        <h3 className="plan-heading">Day by day</h3>
        {plan.days?.map((d, i) => (<div key={i} className={`plan-day ${d.is_special ? "plan-day-special" : ""}`}><div className="plan-day-num">Day {d.day}{d.is_special && " ✨"}</div><div className="plan-day-body">{d.date && <div className="plan-date">{d.date}{d.weather ? ` · ${d.weather}` : ""}</div>}<div className="plan-event">{d.activities || d.event}</div><div className="plan-outfit">{(d.outfit || []).join(" · ")}</div><div className="plan-note">{d.note}</div></div></div>))}
        {plan.special_callouts && plan.special_callouts.length > 0 && (<><h3 className="plan-heading">✨ Standout moments</h3><ul className="plan-list">{plan.special_callouts.map((s, i) => <li key={i} className="plan-callout">{s}</li>)}</ul></>)}
        <h3 className="plan-heading">Pack these essentials</h3><ul className="plan-list">{plan.essentials?.map((e, i) => <li key={i}>{e}</li>)}</ul>
        {plan.skip_list && plan.skip_list.length > 0 && (<><h3 className="plan-heading">Skip these</h3><ul className="plan-list plan-skip">{plan.skip_list.map((s, i) => <li key={i}>{s}</li>)}</ul></>)}
      </div>
    </div>
  );
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
let _bgRemovalModule = null;
async function enhanceImage(dataUrl, { onProgress } = {}) {
  if (!_bgRemovalModule) { onProgress?.("Loading enhancement engine..."); _bgRemovalModule = await import("@imgly/background-removal"); }
  const removeBackground = _bgRemovalModule.default || _bgRemovalModule.removeBackground;
  onProgress?.("Removing background...");
  const blob = await removeBackground(dataUrl, { output: { format: "image/png", quality: 0.9 }, progress: (key, current, total) => { if (total > 0) { const pct = Math.round((current / total) * 100); onProgress?.(`${key.includes("fetch") ? "Loading model" : "Processing"} ${pct}%`); } } });
  onProgress?.("Polishing...");
  const transparentUrl = await new Promise((res) => { const reader = new FileReader(); reader.onload = () => res(reader.result); reader.readAsDataURL(blob); });
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { const canvas = document.createElement("canvas"); canvas.width = img.width; canvas.height = img.height; const ctx = canvas.getContext("2d"); ctx.fillStyle = "#f5f0e6"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0); resolve(canvas.toDataURL("image/jpeg", 0.9)); };
    img.onerror = () => reject(new Error("Composite failed"));
    img.src = transparentUrl;
  });
}

async function compressImage(file, { maxDim = 1024, quality = 0.85 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) { if (width > height) { height = Math.round(height * (maxDim / width)); width = maxDim; } else { width = Math.round(width * (maxDim / height)); height = maxDim; } }
        const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext("2d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, width, height); ctx.drawImage(img, 0, 0, width, height);
        try { resolve(canvas.toDataURL("image/jpeg", quality)); } catch (err) { reject(err); }
      };
      img.onerror = () => reject(new Error("Image failed to load"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

function daysSince(isoDate) { if (!isoDate) return null; const then = new Date(isoDate); const now = new Date(); return Math.floor((now - then) / (1000 * 60 * 60 * 24)); }

function formatLastWorn(isoDate) {
  if (!isoDate) return "Never worn";
  const days = daysSince(isoDate);
  if (days === 0) return "Today"; if (days === 1) return "Yesterday"; if (days < 7) return `${days} days ago`;
  if (days < 14) return "1 week ago"; if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 60) return "1 month ago"; if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)}+ years ago`;
}

function getDormancyClass(isoDate) {
  if (!isoDate) return "wear-never";
  const days = daysSince(isoDate);
  if (days < 7) return "wear-recent"; if (days < 30) return "wear-active";
  if (days < 60) return "wear-dormant-30"; if (days < 90) return "wear-dormant-60";
  return "wear-dormant-90";
}

function colorToCSS(color) {
  if (!color) return "#d4cfc4";
  const map = { "white": "#f5f0e6", "black": "#1a1a1a", "navy": "#1e2a44", "charcoal": "#3a3a3a", "indigo": "#2b3a55", "camel": "#c19a6b", "olive": "#6b7a3a", "grey": "#8a8a8a", "tan": "#b89968", "cognac": "#834d2c", "khaki": "#b8a778", "blue/white": "#a8b8c8" };
  return map[color.toLowerCase()] || "#d4cfc4";
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter+Tight:wght@300;400;500;600;700&family=Italiana&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --cream: #f5f0e6; --cream-dark: #e8e0d0; --ink: #1a1a1a; --ink-soft: #3a3a3a; --ink-muted: #6b6b6b;
  --accent: #8b6f47; --accent-light: #b8956a; --gold: #c19a6b; --line: rgba(26,26,26,0.08);
  --line-strong: rgba(26,26,26,0.15); --success: #5a7a3a; --error: #a13b3b;
  --shadow: 0 1px 3px rgba(26,26,26,0.04),0 4px 20px rgba(26,26,26,0.06);
  --shadow-lg: 0 4px 12px rgba(26,26,26,0.08),0 20px 60px rgba(26,26,26,0.12);
}
body { font-family:'Inter Tight',-apple-system,sans-serif; background:var(--cream); color:var(--ink); -webkit-font-smoothing:antialiased; }

.loading-screen { position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:var(--cream); }
.loading-pulse { font-family:'Cormorant Garamond',serif;font-size:2.25rem;letter-spacing:0.08em;font-weight:500;animation:pulse 1.5s ease-in-out infinite; }
@keyframes pulse { 0%,100%{opacity:0.4}50%{opacity:1} }

.auth-wrap-v2 { min-height:100vh;background:var(--cream);display:flex;align-items:center;justify-content:center;padding:2rem 1.5rem;position:relative;overflow:hidden; }
.auth-dot-pattern { position:absolute;inset:0;background-image:radial-gradient(circle at 1px 1px,rgba(26,26,26,0.04) 1px,transparent 0);background-size:24px 24px;pointer-events:none;mask-image:radial-gradient(ellipse at center,black 30%,transparent 75%);-webkit-mask-image:radial-gradient(ellipse at center,black 30%,transparent 75%); }
.auth-content { position:relative;z-index:2;width:100%;max-width:320px;display:flex;flex-direction:column;align-items:center;animation:authFadeIn 0.6s ease-out; }
@keyframes authFadeIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }
.auth-mark { width:56px;height:56px;border-radius:50%;background:var(--ink);color:var(--cream);display:flex;align-items:center;justify-content:center;font-family:'Italiana','Cormorant Garamond',serif;font-size:1.625rem;font-weight:400;margin-bottom:2.5rem;box-shadow:0 4px 16px rgba(26,26,26,0.12); }
.auth-wordmark-v2 { font-family:'Italiana','Cormorant Garamond',serif;font-size:2.5rem;font-weight:400;letter-spacing:0.04em;margin:0;color:var(--ink);text-align:center; }
.auth-divider-v2 { width:56px;height:1px;background:var(--gold);margin:0.875rem 0 1.25rem; }
.auth-tagline-v2 { font-family:'Cormorant Garamond',serif;font-size:1.0625rem;font-weight:400;font-style:italic;color:var(--ink-soft);text-align:center;line-height:1.5;margin-bottom:2.5rem;max-width:280px; }
.auth-form-v2 { width:100%;display:flex;flex-direction:column;gap:0.625rem; }
.auth-input-v2 { width:100%;padding:0.875rem 1rem;background:white;border:1px solid var(--line-strong);border-radius:8px;font-family:inherit;font-size:0.9375rem;color:var(--ink);transition:border-color 0.15s,box-shadow 0.15s; }
.auth-input-v2::placeholder { color:var(--ink-muted); }
.auth-input-v2:focus { outline:none;border-color:var(--ink);box-shadow:0 0 0 3px rgba(26,26,26,0.06); }
.auth-submit-v2 { width:100%;padding:0.875rem 1.5rem;margin-top:0.5rem;background:var(--ink);color:var(--cream);border:none;border-radius:8px;font-family:inherit;font-size:0.875rem;font-weight:600;letter-spacing:0.05em;cursor:pointer;transition:background 0.2s,transform 0.1s; }
.auth-submit-v2:hover:not(:disabled){background:var(--ink-soft)} .auth-submit-v2:active:not(:disabled){transform:scale(0.98)} .auth-submit-v2:disabled{opacity:0.6;cursor:wait}
.auth-error-v2 { font-size:0.8125rem;color:#a13b3b;background:rgba(161,59,59,0.06);border-radius:6px;padding:0.5rem 0.75rem;text-align:center; }
.auth-message-v2 { font-size:0.8125rem;color:var(--ink-soft);background:rgba(193,154,107,0.1);border-left:3px solid var(--gold);border-radius:4px;padding:0.625rem 0.875rem; }
.auth-switcher-v2 { margin-top:1.5rem;display:flex;flex-direction:column;gap:0.5rem;align-items:center; }
.auth-link-v2 { background:transparent;border:none;font-family:inherit;font-size:0.8125rem;color:var(--ink-muted);cursor:pointer;padding:0.25rem 0.5rem; }
.auth-link-v2 span { color:var(--ink);text-decoration:underline;text-underline-offset:3px; }
.auth-link-v2:hover span { color:var(--gold); }
.auth-link-subtle-v2 { font-size:0.75rem;opacity:0.7; }
.auth-footer { margin-top:4rem;font-size:0.6875rem;color:var(--ink-muted);letter-spacing:0.05em;display:flex;align-items:center;gap:0.625rem; }
.auth-footer-mark { font-family:'Italiana','Cormorant Garamond',serif;font-size:0.75rem;letter-spacing:0.18em;color:var(--ink); }
.auth-footer-sep { opacity:0.5; }

.dash-greeting { margin-bottom:1.25rem;animation:authFadeIn 0.5s ease-out; }
.dash-greeting-eyebrow { font-size:0.6875rem;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;color:var(--ink-muted);margin-bottom:0.375rem; }
.dash-greeting-name { font-family:'Cormorant Garamond',serif;font-size:2.25rem;font-weight:500;line-height:1.05;margin:0;color:var(--ink); }
.dash-greeting-name i { color:var(--gold);font-style:italic; }
.dash-insight-card { background:var(--ink);color:var(--cream);border-radius:14px;padding:1.125rem 1.25rem;display:flex;align-items:center;gap:1rem;margin-bottom:1rem;box-shadow:0 6px 18px rgba(26,26,26,0.12);animation:authFadeIn 0.5s ease-out 0.1s backwards; }
.dash-insight-mark { width:44px;height:44px;border-radius:50%;background:var(--gold);color:var(--ink);display:flex;align-items:center;justify-content:center;font-family:'Italiana','Cormorant Garamond',serif;font-size:1.375rem;font-weight:400;flex-shrink:0; }
.dash-insight-content { flex:1;min-width:0; }
.dash-insight-label { font-size:0.625rem;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;color:var(--gold);margin-bottom:0.25rem; }
.dash-insight-text { font-family:'Cormorant Garamond',serif;font-size:1.0625rem;line-height:1.4;color:var(--cream); }
.dash-stats { display:grid;grid-template-columns:repeat(4,1fr);gap:0.625rem;margin-bottom:1.5rem;animation:authFadeIn 0.5s ease-out 0.2s backwards; }
.dash-stat { background:white;border:1px solid var(--line);border-radius:12px;padding:0.875rem 0.75rem;text-align:left; }
.dash-stat-warn { background:linear-gradient(135deg,#fefaf2 0%,white 100%);border-color:var(--gold); }
.dash-stat-label { font-size:0.625rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted);margin-bottom:0.5rem;line-height:1.3; }
.dash-stat-num { font-family:'Cormorant Garamond',serif;font-size:2rem;font-weight:500;line-height:1;color:var(--ink); }
.dash-stat-warn .dash-stat-num { color:var(--accent); }

/* ── Weather pill ────────────────────────────────────────── */
.weather-pill { display:inline-flex;align-items:center;gap:0.5rem;padding:0.375rem 0.875rem;background:white;border:1px solid var(--line-strong);border-radius:100px;font-size:0.8125rem;color:var(--ink-soft);margin-bottom:1rem;box-shadow:var(--shadow); }
.weather-pill-icon { font-size:1rem;line-height:1; }
.weather-pill-text { font-weight:500;color:var(--ink); }

.dna-empty { background:white;border:1px solid var(--line);border-radius:16px;padding:3rem 2rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1rem; }
.dna-empty-title { font-family:'Cormorant Garamond',serif;font-size:1.75rem;font-weight:500;margin:0;color:var(--ink); }
.dna-empty-sub { font-size:0.9375rem;color:var(--ink-muted);max-width:400px;line-height:1.5; }
.dna-stale-banner { display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;padding:0.75rem 1.125rem;background:rgba(193,154,107,0.12);border:1px solid var(--gold);border-radius:10px;margin-bottom:1.25rem;font-size:0.875rem;color:var(--ink-soft); }
.dna-hero { display:flex;align-items:center;gap:1.25rem;background:var(--ink);color:var(--cream);border-radius:16px;padding:1.75rem 1.5rem;margin-bottom:1.5rem;box-shadow:0 12px 32px rgba(26,26,26,0.15); }
.dna-hero-mark { width:54px;height:54px;border-radius:50%;background:var(--gold);color:var(--ink);display:flex;align-items:center;justify-content:center;font-family:'Italiana','Cormorant Garamond',serif;font-size:1.625rem;flex-shrink:0; }
.dna-hero-content { flex:1;min-width:0; }
.dna-hero-label { font-size:0.625rem;font-weight:600;letter-spacing:0.25em;text-transform:uppercase;color:var(--gold);margin-bottom:0.375rem; }
.dna-hero-headline { font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:500;line-height:1.25;margin:0; }
.dna-summary { background:var(--cream);border-left:3px solid var(--gold);border-radius:0 10px 10px 0;padding:1rem 1.25rem;margin-bottom:2rem; }
.dna-summary p { font-family:'Cormorant Garamond',serif;font-size:1.0625rem;line-height:1.55;color:var(--ink);font-style:italic;margin:0; }
.dna-section { margin-bottom:2.25rem; }
.dna-section-title { font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:500;margin:0 0 0.5rem;color:var(--ink); }
.dna-section-sub { font-size:0.875rem;color:var(--ink-muted);margin:0 0 1rem; }
.dna-bars { display:flex;flex-direction:column;gap:1rem; }
.dna-bar-row { display:flex;flex-direction:column;gap:0.375rem; }
.dna-bar-label-row { display:flex;justify-content:space-between;align-items:baseline; }
.dna-bar-label { font-weight:600;font-size:0.9375rem;color:var(--ink); }
.dna-bar-percent { font-family:'Cormorant Garamond',serif;font-size:1.25rem;font-weight:500;color:var(--gold); }
.dna-bar-track { height:8px;background:var(--line);border-radius:100px;overflow:hidden; }
.dna-bar-fill { height:100%;background:var(--ink);border-radius:100px;transition:width 0.8s ease-out; }
.dna-bar-evidence { font-size:0.75rem;color:var(--ink-muted);font-style:italic;margin-top:0.125rem; }
.dna-palette { display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:0.75rem; }
.dna-palette-item { background:white;border:1px solid var(--line);border-radius:12px;padding:0.75rem 0.875rem;display:flex;align-items:center;gap:0.75rem; }
.dna-palette-swatch { width:36px;height:36px;border-radius:50%;border:1px solid rgba(0,0,0,0.08);flex-shrink:0;box-shadow:inset 0 -2px 6px rgba(0,0,0,0.08); }
.dna-palette-info { flex:1;min-width:0; }
.dna-palette-color { font-weight:600;font-size:0.8125rem;color:var(--ink); }
.dna-palette-percent { font-family:'Cormorant Garamond',serif;font-size:1.125rem;font-weight:500;color:var(--gold);line-height:1.1; }
.dna-palette-role { font-size:0.6875rem;color:var(--ink-muted);font-style:italic; }
.dna-formality-bar { display:flex;height:36px;border-radius:8px;overflow:hidden;background:var(--cream); }
.dna-formality-segment { display:flex;align-items:center;justify-content:center;font-size:0.6875rem;font-weight:600;letter-spacing:0.03em;color:white;text-shadow:0 1px 2px rgba(0,0,0,0.15);transition:width 0.6s ease-out;overflow:hidden;white-space:nowrap; }
.dna-tailored{background:#2a2520}.dna-smart-casual{background:var(--accent)}.dna-casual{background:var(--gold)}.dna-athletic{background:#6b8e6b}
.dna-formality-summary { margin-top:0.625rem;font-size:0.875rem;color:var(--ink-soft);font-style:italic; }
.dna-signature-list { display:flex;flex-direction:column;gap:0.625rem; }
.dna-signature-item { display:flex;align-items:center;gap:0.875rem;padding:0.875rem 1rem;background:white;border:1px solid var(--line);border-radius:10px;font-size:0.9375rem; }
.dna-signature-marker { font-family:'Cormorant Garamond',serif;font-size:1.125rem;font-weight:600;color:var(--gold);letter-spacing:0.05em; }
.dna-callout { background:linear-gradient(135deg,var(--cream) 0%,white 100%);border:1px dashed var(--gold);border-radius:12px;padding:1.125rem 1.25rem; }
.dna-callout-label { font-family:'Cormorant Garamond',serif;font-size:1rem;font-weight:600;margin:0 0 0.375rem;color:var(--gold);font-style:italic; }
.dna-callout-text { font-size:0.9375rem;color:var(--ink);line-height:1.5;margin:0; }
.dna-gaps-list { display:flex;flex-direction:column;gap:0.75rem; }
.dna-gap-row { padding:1rem 1.125rem;background:white;border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:10px; }
.dna-gap-name { font-weight:600;font-size:0.9375rem;color:var(--ink);margin-bottom:0.375rem; }
.dna-gap-suggestion { font-size:0.8125rem;color:var(--ink-soft);font-style:italic;line-height:1.4; }
.dna-footer { display:flex;justify-content:space-between;align-items:center;margin-top:2rem;padding-top:1.25rem;border-top:1px solid var(--line);font-size:0.75rem;color:var(--ink-muted); }
.btn-small { padding:0.375rem 0.875rem !important;font-size:0.75rem !important; }

.app-shell { min-height:100vh;max-width:1280px;margin:0 auto;padding:env(safe-area-inset-top) 1.5rem env(safe-area-inset-bottom); }
html.native-app .app-shell { padding-top:max(59px, env(safe-area-inset-top)); padding-bottom:max(20px, env(safe-area-inset-bottom)); }
html.native-app .auth-wrap-v2, html.native-app .paywall-wrap, html.native-app .loading-screen { padding-top:max(59px, env(safe-area-inset-top)); }
.app-header { display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding:0.875rem 0;border-bottom:1px solid var(--line); }
.brand { display:flex;align-items:center;gap:0.875rem; }
.brand-mark { width:36px;height:36px;border-radius:50%;background:var(--ink);color:var(--cream);display:flex;align-items:center;justify-content:center;font-family:'Cormorant Garamond',serif;font-size:1.125rem;font-weight:600; }
.brand-name { font-family:'Cormorant Garamond',serif;font-size:1.5rem;letter-spacing:0.04em;font-weight:500; }
.header-actions { display:flex;align-items:center;justify-content:flex-end;gap:0.5rem;flex-wrap:wrap; }
.user-email { font-size:0.8125rem;color:var(--ink-muted); }
.signout-btn { width:36px;height:36px;border-radius:50%;background:transparent;border:1px solid var(--line-strong);color:var(--ink-soft);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s; }
.signout-btn:hover { background:var(--ink);color:var(--cream); }
.tab-nav { display:flex;gap:0.5rem;padding:1rem 0;border-bottom:1px solid var(--line);overflow-x:auto; }
.tab { display:flex;align-items:center;gap:0.5rem;padding:0.625rem 1rem;background:transparent;border:1px solid transparent;border-radius:8px;font-family:inherit;font-size:0.875rem;font-weight:500;color:var(--ink-muted);cursor:pointer;transition:all 0.2s;white-space:nowrap; }
.tab:hover { color:var(--ink); } .tab-active { background:var(--ink);color:var(--cream); } .tab-active:hover { color:var(--cream); }
.app-main { padding:2rem 0 4rem; }
.tab-content { animation:fadeIn 0.3s ease; }
@keyframes fadeIn { from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none} }
.section-header { margin-bottom:2rem; }
.section-title { font-family:'Cormorant Garamond',serif;font-size:2.5rem;font-weight:500;letter-spacing:-0.01em; }
.section-sub { color:var(--ink-muted);font-size:0.9375rem;margin-top:0.375rem;display:flex;align-items:center;gap:0.625rem; }
.notification { position:fixed;top:1.5rem;right:1.5rem;z-index:100;background:var(--ink);color:var(--cream);padding:0.875rem 1.25rem;border-radius:10px;box-shadow:var(--shadow-lg);font-size:0.875rem;animation:slideIn 0.3s ease; }
@keyframes slideIn { from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none} }

.upload-row { display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.5rem; }
.upload-row-single { grid-template-columns:1fr; }
.upload-card { display:flex;align-items:center;gap:1rem;text-align:left;padding:1.25rem 1.5rem;background:white;border:1.5px dashed var(--line-strong);border-radius:14px;cursor:pointer;transition:all 0.2s;font-family:inherit;color:var(--ink); }
.upload-card:hover:not(:disabled) { border-color:var(--accent);background:var(--cream); }
.upload-card:disabled { opacity:0.5;cursor:not-allowed; }
.upload-card-primary { background:linear-gradient(135deg,var(--ink) 0%,var(--ink-soft) 100%) !important;color:var(--cream) !important;border-style:solid !important;border-color:var(--ink) !important;padding:1.5rem 1.75rem !important; }
.upload-card-primary:hover:not(:disabled) { background:var(--ink-soft) !important;border-color:var(--ink-soft) !important; }
.upload-card-scan { background:linear-gradient(135deg,var(--accent) 0%,var(--accent-light) 100%) !important;color:var(--cream) !important;border-style:solid !important;border-color:var(--accent) !important;padding:1.5rem 1.75rem !important; }
.upload-card-scan:hover:not(:disabled) { background:var(--accent-light) !important;border-color:var(--accent-light) !important;transform:translateY(-1px); }
.upload-title { font-weight:600;font-size:0.9375rem; }
.upload-sub { font-size:0.8125rem;opacity:0.7;margin-top:0.125rem; }

.enhance-toggle-row { display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin:-0.5rem 0 1.5rem;padding:0.75rem 1rem;background:white;border:1px solid var(--line);border-radius:12px; }
.enhance-toggle { display:flex;align-items:center;gap:0.875rem;cursor:pointer;flex:1;min-width:0; }
.enhance-toggle input { display:none; }
.enhance-toggle-track { width:42px;height:24px;background:var(--line-strong);border-radius:100px;position:relative;flex-shrink:0;transition:background 0.2s; }
.enhance-toggle-dot { position:absolute;top:2px;left:2px;width:20px;height:20px;background:white;border-radius:50%;transition:transform 0.2s;box-shadow:0 1px 3px rgba(0,0,0,0.15); }
.enhance-toggle input:checked+.enhance-toggle-track { background:var(--ink); }
.enhance-toggle input:checked+.enhance-toggle-track .enhance-toggle-dot { transform:translateX(18px); }
.enhance-toggle-text { display:flex;flex-direction:column;min-width:0; }
.enhance-toggle-label { font-size:0.875rem;font-weight:600;color:var(--ink); }
.enhance-toggle-sub { font-size:0.75rem;color:var(--ink-muted); }
.enhance-default-btn { background:transparent;border:1px solid var(--line-strong);color:var(--ink-soft);padding:0.375rem 0.75rem;border-radius:100px;font-family:inherit;font-size:0.6875rem;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;cursor:pointer;transition:all 0.2s;flex-shrink:0; }
.enhance-default-btn:hover { border-color:var(--ink);color:var(--ink); }

.filter-row { display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:2rem; }
.filter-chip { padding:0.5rem 1rem;background:white;border:1px solid var(--line-strong);border-radius:100px;font-family:inherit;font-size:0.8125rem;font-weight:500;color:var(--ink-soft);cursor:pointer;transition:all 0.2s; }
.filter-chip:hover { border-color:var(--ink); } .filter-active { background:var(--ink);color:var(--cream);border-color:var(--ink); }
.filter-row-wear { margin-top:-0.75rem;opacity:0.85; }
.filter-chip-wear { font-size:0.75rem;background:var(--cream-dark); }

.wardrobe-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:1rem; }
.item-card { display:flex;flex-direction:column;background:white;border:1px solid var(--line);border-radius:14px;overflow:hidden;cursor:pointer;transition:all 0.2s;font-family:inherit;text-align:left;position:relative; }
.item-card:hover { transform:translateY(-2px);box-shadow:var(--shadow); }
.item-starter { background:linear-gradient(180deg,#faf6ed 0%,#ffffff 100%); }
.item-visual { position:relative;aspect-ratio:1;background:var(--cream-dark);display:flex;align-items:center;justify-content:center;overflow:hidden; }
.item-visual img { width:100%;height:100%;object-fit:cover; }
.item-emoji { font-size:3rem;opacity:0.8; }
.item-swatch { position:absolute;bottom:0.75rem;right:0.75rem;width:18px;height:18px;border-radius:50%;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.1); }
.item-info { padding:0.875rem 1rem; }
.item-name { font-weight:600;font-size:0.875rem;line-height:1.3;margin-bottom:0.25rem;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical; }
.item-meta { font-size:0.75rem;color:var(--ink-muted); }
.starter-badge { position:absolute;top:0.75rem;right:0.75rem;background:rgba(26,26,26,0.85);color:var(--cream);padding:0.25rem 0.625rem;border-radius:100px;font-size:0.6875rem;font-weight:500;letter-spacing:0.05em; }

.modal-overlay { position:fixed;inset:0;background:rgba(26,26,26,0.6);backdrop-filter:blur(8px);z-index:50;display:flex;align-items:center;justify-content:center;padding:1.5rem;animation:fadeIn 0.2s; }
.detail-modal,.camera-modal { background:var(--cream);border-radius:20px;padding:2rem;max-width:500px;width:100%;max-height:90vh;overflow-y:auto;position:relative;box-shadow:var(--shadow-lg); }
.modal-close { position:absolute;top:1rem;right:1rem;width:36px;height:36px;border-radius:50%;background:rgba(26,26,26,0.06);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--ink-soft);transition:all 0.2s; }
.modal-close:hover { background:var(--ink);color:var(--cream); }
.detail-visual { width:100%;aspect-ratio:1;background:var(--cream-dark);border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:1.5rem;overflow:hidden; }
.detail-visual img { width:100%;height:100%;object-fit:cover; }
.detail-emoji { font-size:5rem;opacity:0.7; }
.detail-name { font-family:'Cormorant Garamond',serif;font-size:1.75rem;margin-bottom:0.5rem; }
.wear-block { background:var(--cream);border-radius:12px;padding:1rem 1.25rem;margin:1rem 0 1.25rem; }
.wear-stats { display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:0.875rem; }
.wear-stat { display:flex;flex-direction:column;gap:0.25rem; }
.wear-stat-label { font-size:0.6875rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted); }
.wear-stat-value { font-family:'Cormorant Garamond',serif;font-size:1.375rem;font-weight:500;color:var(--ink); }
.wear-recent{color:var(--success)}.wear-active{color:var(--ink)}.wear-dormant-30{color:#c19a6b}.wear-dormant-60{color:#b8956a}.wear-dormant-90{color:var(--error)}.wear-never{color:var(--ink-muted);font-style:italic}
.wore-today-btn { display:block;width:100%;padding:0.75rem 1.25rem;background:white;border:1.5px solid var(--ink);border-radius:10px;cursor:pointer;font-family:inherit;font-size:0.875rem;font-weight:600;color:var(--ink);transition:all 0.2s; }
.wore-today-btn:hover { background:var(--ink);color:var(--cream); }
.dormancy-dot { display:inline-block;width:8px;height:8px;border-radius:50%;margin-left:0.5rem;vertical-align:middle;background:var(--ink-muted); }
.dormancy-dot.wear-dormant-30{background:#c19a6b}.dormancy-dot.wear-dormant-60{background:#b8956a}.dormancy-dot.wear-dormant-90{background:var(--error);animation:pulse 2s infinite}
.detail-header-row { display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap; }
.edit-btn { background:transparent;border:1px solid var(--line-strong);color:var(--ink-soft);padding:0.4rem 0.875rem;border-radius:8px;font-family:inherit;font-size:0.8125rem;font-weight:500;cursor:pointer;transition:all 0.2s; }
.edit-btn:hover { background:var(--ink);color:var(--cream);border-color:var(--ink); }
.edit-form { display:flex;flex-direction:column;gap:0.875rem; }
.color-alts { display:flex;flex-wrap:wrap;gap:0.375rem;align-items:center;margin-top:0.5rem; }
.color-alts-label { font-size:0.6875rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted); }
.color-alt-chip { background:var(--cream);border:1px solid var(--line-strong);border-radius:100px;padding:0.25rem 0.625rem;font-family:inherit;font-size:0.75rem;cursor:pointer;transition:all 0.15s; }
.color-alt-chip:hover { background:var(--ink);color:var(--cream);border-color:var(--ink); }
.detail-meta { font-size:0.875rem;color:var(--ink-muted);margin-bottom:1.5rem; }
.detail-grid { display:grid;gap:1rem;margin-bottom:1.5rem; }
.detail-grid label { font-size:0.6875rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted);display:block;margin-bottom:0.25rem; }
.detail-grid p { font-size:0.9375rem; }

.camera-modal { padding:0;max-width:600px;overflow:hidden; }
.camera-header { display:flex;align-items:center;justify-content:space-between;padding:1rem 1.25rem;border-bottom:1px solid var(--line); }
.camera-stage { background:black;aspect-ratio:3/4;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden; }
.camera-video,.camera-preview { width:100%;height:100%;object-fit:contain; }
.camera-error { color:white;padding:2rem;text-align:center; }
.camera-controls { display:flex;align-items:center;justify-content:center;gap:1rem;padding:1.5rem;background:var(--cream); }
.shutter-btn { width:64px;height:64px;border-radius:50%;background:white;border:3px solid var(--ink);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s; }
.shutter-btn:hover:not(:disabled) { transform:scale(1.05); }
.shutter-inner { width:48px;height:48px;border-radius:50%;background:var(--ink); }
.icon-btn { background:transparent;border:none;cursor:pointer;color:var(--ink-soft);width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:all 0.2s; }
.icon-btn:hover { background:var(--cream-dark); }

.btn-primary { display:inline-flex;align-items:center;justify-content:center;gap:0.5rem;background:var(--ink);color:var(--cream);padding:0.75rem 1.5rem;border:none;border-radius:10px;font-family:inherit;font-size:0.875rem;font-weight:500;letter-spacing:0.05em;cursor:pointer;transition:all 0.2s; }
.btn-primary:hover:not(:disabled) { background:var(--ink-soft);transform:translateY(-1px); }
.btn-primary:disabled { opacity:0.5;cursor:not-allowed; }
.btn-large { padding:1rem 2rem;font-size:0.9375rem; }
.btn-full { width:100%; }
.btn-ghost { background:transparent;color:var(--ink);border:1px solid var(--line-strong);padding:0.75rem 1.25rem;border-radius:10px;font-family:inherit;font-size:0.875rem;cursor:pointer;transition:all 0.2s; }
.btn-ghost:hover { background:var(--cream-dark); }
.btn-danger { display:flex;align-items:center;justify-content:center;gap:0.5rem;width:100%;background:transparent;color:var(--error);border:1px solid rgba(161,59,59,0.3);padding:0.75rem 1.5rem;border-radius:10px;font-family:inherit;font-size:0.875rem;cursor:pointer;transition:all 0.2s; }
.btn-danger:hover { background:rgba(161,59,59,0.08); }

.style-input { background:white;border:1px solid var(--line);border-radius:16px;padding:1.5rem;margin-bottom:2rem;display:flex;flex-direction:column;gap:1rem; }
.style-textarea { width:100%;padding:1rem;border:1px solid var(--line-strong);border-radius:10px;font-family:inherit;font-size:1rem;background:var(--cream);resize:vertical;color:var(--ink); }
.style-textarea:focus { outline:none;border-color:var(--accent);background:white; }
.anchor-pills { display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center; }
.anchor-label { font-size:0.75rem;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.1em; }
.anchor-pill { display:inline-flex;align-items:center;gap:0.375rem;background:var(--ink);color:var(--cream);padding:0.375rem 0.625rem 0.375rem 0.875rem;border-radius:100px;font-size:0.75rem; }
.anchor-pill button { background:none;border:none;color:var(--cream);cursor:pointer;font-size:1rem;line-height:1;padding:0; }
.outfit-result { background:white;border:1px solid var(--line);border-radius:20px;padding:2rem;margin-bottom:2.5rem; }
.outfit-title { font-family:'Cormorant Garamond',serif;font-size:2rem;margin-bottom:1.5rem; }
.outfit-pieces { display:grid;gap:0.75rem;margin-bottom:1.5rem; }
.outfit-piece { display:flex;gap:1rem;padding:0.875rem 1rem;background:var(--cream);border-radius:10px; }
.piece-role { font-size:0.6875rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted);min-width:80px; }
.piece-name { font-weight:500; }
.outfit-reasoning { padding:1.25rem;background:var(--cream);border-left:3px solid var(--accent);border-radius:4px;margin-bottom:1rem;font-size:0.9375rem;font-style:italic;color:var(--ink-soft); }
.stylist-note { padding:1.25rem;background:linear-gradient(135deg,var(--ink) 0%,var(--ink-soft) 100%);color:var(--cream);border-radius:12px; }
.note-label { font-size:0.6875rem;font-weight:600;letter-spacing:0.15em;text-transform:uppercase;color:var(--gold);display:block;margin-bottom:0.5rem; }
.style-mode-tabs { display:flex;gap:0.5rem;margin-bottom:1.5rem;background:var(--cream-dark);padding:0.375rem;border-radius:12px; }
.style-mode-btn { flex:1;padding:0.75rem 1rem;background:transparent;border:none;border-radius:8px;cursor:pointer;font-family:inherit;font-size:0.875rem;font-weight:500;color:var(--ink-muted);transition:all 0.2s; }
.style-mode-btn:hover { color:var(--ink); }
.style-mode-active { background:white;color:var(--ink);box-shadow:0 1px 3px rgba(26,26,26,0.08); }
.look-input { background:white;border:1px solid var(--line);border-radius:16px;padding:1.5rem;margin-bottom:1.5rem;display:flex;flex-direction:column;gap:1rem; }
.look-prompt { text-align:center;padding:0.5rem 0; }
.look-title { font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:500;margin-bottom:0.5rem; }
.look-sub { color:var(--ink-muted);font-size:0.9375rem;line-height:1.5;max-width:480px;margin:0 auto; }
.inspiration-preview { display:flex;flex-direction:column;gap:0.875rem;align-items:center; }
.inspiration-preview img { max-width:320px;max-height:480px;width:100%;border-radius:12px;object-fit:cover;box-shadow:var(--shadow); }
.look-result { background:white;border:1px solid var(--line);border-radius:16px;padding:1.75rem;margin-bottom:2rem; }
.look-header { margin-bottom:1.5rem;padding-bottom:1.25rem;border-bottom:1px solid var(--line); }
.look-vibe { font-family:'Cormorant Garamond',serif;font-size:1.0625rem;line-height:1.5;color:var(--ink-soft);font-style:italic;margin-top:0.5rem; }
.look-section-heading { font-family:'Cormorant Garamond',serif;font-size:1.25rem;font-weight:500;margin:1.5rem 0 0.875rem; }
.look-breakdown { display:flex;flex-direction:column;gap:0.75rem; }
.breakdown-row { display:flex;gap:1rem;padding:1rem 1.125rem;background:var(--cream);border-radius:10px;border-left:3px solid var(--ink-muted); }
.breakdown-perfect{border-left-color:var(--success)}.breakdown-close{border-left-color:var(--gold)}.breakdown-loose{border-left-color:var(--accent)}.breakdown-none{border-left-color:var(--error);background:rgba(161,59,59,0.04)}
.breakdown-role { font-size:0.6875rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted);min-width:80px;padding-top:0.125rem; }
.breakdown-content { flex:1; }
.breakdown-photo { font-size:0.875rem;color:var(--ink-soft);margin-bottom:0.5rem; }
.breakdown-label { font-size:0.6875rem;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:var(--ink-muted);margin-right:0.375rem; }
.breakdown-match { display:flex;flex-direction:column;gap:0.25rem; }
.match-badge { display:inline-block;padding:0.25rem 0.625rem;border-radius:100px;font-size:0.6875rem;font-weight:600;letter-spacing:0.05em;align-self:flex-start; }
.match-perfect{background:var(--success);color:white}.match-close{background:var(--gold);color:white}.match-loose{background:var(--accent);color:white}
.match-name { font-weight:600;font-size:0.9375rem; }
.match-reason { font-size:0.8125rem;color:var(--ink-muted);font-style:italic; }
.breakdown-shop { display:flex;flex-direction:column;gap:0.375rem; }
.shop-badge { display:inline-block;padding:0.25rem 0.625rem;background:rgba(161,59,59,0.12);color:var(--error);border-radius:100px;font-size:0.6875rem;font-weight:600;letter-spacing:0.05em;align-self:flex-start; }
.shop-suggestion { font-size:0.875rem;color:var(--ink);line-height:1.4; }
.recreation-pieces { display:flex;flex-direction:column;gap:0.5rem;margin-bottom:0.5rem; }
.shopping-list { list-style:none;padding:0; }
.shopping-list li { padding:0.75rem 1rem;background:rgba(193,154,107,0.08);border:1px dashed var(--gold);border-radius:8px;margin-bottom:0.5rem;font-size:0.9375rem; }
.anchor-section { margin-top:2rem; }
.anchor-heading { font-family:'Cormorant Garamond',serif;font-size:1.5rem;margin-bottom:1rem; }
.anchor-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:0.75rem; }
.anchor-card { background:white;border:2px solid transparent;border-radius:12px;overflow:hidden;cursor:pointer;transition:all 0.2s;font-family:inherit;text-align:left; }
.anchor-card:hover { transform:translateY(-2px);box-shadow:var(--shadow); }
.anchor-selected { border-color:var(--ink); }
.anchor-visual { aspect-ratio:1;background:var(--cream-dark);display:flex;align-items:center;justify-content:center;overflow:hidden; }
.anchor-visual img { width:100%;height:100%;object-fit:cover; }
.anchor-emoji { font-size:2.5rem;opacity:0.7; }
.anchor-name { padding:0.625rem 0.75rem;font-size:0.8125rem;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }

.pack-row { display:flex;gap:1rem; }
.pack-row>* { flex:1; }
.pack-plan { display:flex;flex-direction:column;gap:1.5rem; }
.plan-summary { padding:1.25rem 1.5rem;background:linear-gradient(135deg,var(--ink) 0%,var(--ink-soft) 100%);color:var(--cream);border-radius:12px;font-family:'Cormorant Garamond',serif;font-size:1.25rem;font-style:italic; }
.plan-heading { font-family:'Cormorant Garamond',serif;font-size:1.5rem;margin-top:1rem; }
.plan-day { display:flex;gap:1rem;padding:1.25rem;background:white;border:1px solid var(--line);border-radius:12px; }
.plan-day-num { font-family:'Cormorant Garamond',serif;font-size:1.5rem;color:var(--accent);min-width:70px;font-weight:600; }
.plan-day-body { flex:1; }
.plan-event { font-weight:600;margin-bottom:0.375rem; }
.plan-outfit { font-size:0.9375rem;color:var(--ink-soft);margin-bottom:0.375rem; }
.plan-note { font-size:0.8125rem;color:var(--ink-muted);font-style:italic; }
.plan-list { list-style:none;padding:0; }
.plan-list li { padding:0.75rem 1rem;background:white;border:1px solid var(--line);border-radius:8px;margin-bottom:0.5rem;font-size:0.9375rem; }
.plan-skip li { color:var(--ink-muted);border-style:dashed; }
.plan-date { font-size:0.75rem;color:var(--ink-muted);margin-bottom:0.375rem;letter-spacing:0.05em; }
.plan-day-special { border:2px solid var(--gold) !important;background:linear-gradient(135deg,#fefaf2 0%,#ffffff 100%) !important; }
.plan-callout { border-left:3px solid var(--gold) !important;font-style:italic; }

.trip-list { display:grid;gap:0.875rem; }
.trip-card { display:flex;align-items:stretch;background:white;border:1px solid var(--line);border-radius:14px;overflow:hidden;transition:all 0.2s; }
.trip-card:hover { transform:translateY(-2px);box-shadow:var(--shadow); }
.trip-card-main { flex:1;padding:1.25rem 1.5rem;cursor:pointer; }
.trip-card-dest { font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:500;margin-bottom:0.25rem; }
.trip-card-dates { font-size:0.875rem;color:var(--ink-muted);margin-bottom:0.625rem; }
.trip-card-meta { display:flex;gap:0.625rem;align-items:center;font-size:0.875rem; }
.trip-card-badge { display:inline-block;padding:0.125rem 0.625rem;background:var(--success);color:white;border-radius:100px;font-size:0.6875rem;font-weight:600;letter-spacing:0.05em; }
.trip-draft { background:var(--ink-muted); }
.trip-card-delete { background:transparent;border:none;border-left:1px solid var(--line);padding:0 1rem;cursor:pointer;color:var(--ink-muted);transition:all 0.2s; }
.trip-card-delete:hover { background:rgba(161,59,59,0.08);color:var(--error); }

.wizard-header { display:flex;justify-content:space-between;align-items:center;margin-bottom:1.75rem;gap:1rem; }
.wizard-progress { display:flex;gap:0.5rem; }
.wizard-dot { width:32px;height:32px;border-radius:50%;background:var(--cream-dark);color:var(--ink-muted);display:flex;align-items:center;justify-content:center;font-size:0.875rem;font-weight:600;transition:all 0.2s; }
.wizard-dot-active { background:var(--ink);color:var(--cream); }
.wizard-dot-current { transform:scale(1.15);box-shadow:0 0 0 4px rgba(26,26,26,0.1); }
.wizard-step { background:white;border:1px solid var(--line);border-radius:16px;padding:2rem;display:flex;flex-direction:column;gap:1.25rem;animation:fadeIn 0.3s ease; }
.wizard-title { font-family:'Cormorant Garamond',serif;font-size:2rem;font-weight:500;margin:0; }
.wizard-subtitle { font-family:'Cormorant Garamond',serif;font-size:1.375rem;font-weight:500;margin:0.5rem 0; }
.wizard-sub { color:var(--ink-muted);font-size:0.9375rem;margin:-0.5rem 0 0.5rem; }
.wizard-nav { display:flex;gap:0.75rem;margin-top:1.5rem;align-items:center; }
.transport-grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:0.75rem; }
.transport-card { display:flex;flex-direction:column;align-items:center;gap:0.5rem;padding:1.25rem 1rem;background:white;border:2px solid var(--line);border-radius:12px;font-family:inherit;font-size:0.9375rem;font-weight:500;color:var(--ink);cursor:pointer;transition:all 0.2s; }
.transport-card:hover { border-color:var(--accent-light);transform:translateY(-2px); }
.transport-selected { border-color:var(--ink);background:var(--cream); }
.transport-emoji { font-size:2rem; }
.bag-grid { display:grid;grid-template-columns:1fr 1fr;gap:0.625rem; }
.bag-card { display:flex;align-items:center;gap:0.875rem;padding:0.875rem 1rem;background:white;border:2px solid var(--line);border-radius:10px;font-family:inherit;cursor:pointer;transition:all 0.2s;text-align:left; }
.bag-card:hover { border-color:var(--accent-light); } .bag-selected { border-color:var(--ink);background:var(--cream); }
.bag-emoji { font-size:1.5rem; } .bag-label { font-weight:600;font-size:0.875rem;margin-bottom:0.125rem; } .bag-desc { font-size:0.75rem;color:var(--ink-muted); }
.days-list { display:flex;flex-direction:column;gap:0.875rem; }
.day-card { background:var(--cream);border:1px solid var(--line);border-radius:12px;padding:1rem 1.25rem; }
.day-card-header { display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.625rem;margin-bottom:0.875rem; }
.day-card-title { display:flex;align-items:baseline;gap:0.625rem; }
.day-card-num { font-family:'Cormorant Garamond',serif;font-size:1.25rem;font-weight:600;color:var(--accent); }
.day-card-date { font-size:0.875rem;color:var(--ink-muted); }
.day-card-toggle { background:transparent;border:none;cursor:pointer;font-family:inherit;font-size:0.75rem;color:var(--ink-soft);text-decoration:underline;padding:0.25rem; }
.day-card-toggle:hover { color:var(--ink); }
.day-activities { display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:0.5rem; }
.day-slot { margin-top:0.875rem; }
.day-slot-label { font-size:0.6875rem;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:var(--accent);margin-bottom:0.5rem; }
.activity-chip { display:flex;align-items:center;gap:0.5rem;padding:0.625rem 0.875rem;background:white;border:1.5px solid var(--line-strong);border-radius:100px;font-family:inherit;font-size:0.8125rem;font-weight:500;color:var(--ink);cursor:pointer;transition:all 0.15s;text-align:left; }
.activity-chip:hover { border-color:var(--ink);transform:translateY(-1px); }
.activity-selected { background:var(--ink);color:var(--cream);border-color:var(--ink); }
.activity-chip-sm { padding:0.5rem 0.75rem;font-size:0.75rem; }
.activity-emoji { font-size:1.125rem; } .activity-label { flex:1; }
.special-events-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:0.75rem; }
.special-event-card { background:white;border:2px solid var(--line);border-radius:12px;overflow:hidden;transition:all 0.2s; }
.special-event-card.special-selected { border-color:var(--gold);background:linear-gradient(135deg,#fefaf2 0%,#ffffff 100%); }
.special-event-button { display:flex;align-items:center;gap:0.875rem;width:100%;padding:1rem 1.25rem;background:transparent;border:none;cursor:pointer;text-align:left;font-family:inherit; }
.special-emoji { font-size:1.75rem; } .special-label { font-weight:600;font-size:0.9375rem;margin-bottom:0.125rem; } .special-desc { font-size:0.75rem;color:var(--ink-muted); }
.special-day-picker { display:flex;align-items:center;gap:0.625rem;padding:0.625rem 1.25rem 1rem;border-top:1px dashed var(--line);background:rgba(193,154,107,0.05); }
.special-day-label { font-size:0.75rem;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;color:var(--ink-muted); }
.special-day-select { flex:1;padding:0.5rem 0.75rem;border:1px solid var(--line-strong);border-radius:8px;font-family:inherit;font-size:0.8125rem;background:white;cursor:pointer; }
.review-grid { background:var(--cream);border-radius:10px;padding:1.25rem;display:flex;flex-direction:column;gap:0.625rem; }
.review-row { display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--line);gap:1rem;flex-wrap:wrap; }
.review-row:last-child { border-bottom:none; }
.review-row strong { font-size:0.6875rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted); }
.review-row span { font-size:0.9375rem;color:var(--ink);text-align:right; }

.selfie-fab-wrap { position:fixed;bottom:1.5rem;right:1.5rem;z-index:100;display:flex;flex-direction:column;align-items:flex-end;gap:0.5rem; }
.selfie-fab { display:flex;align-items:center;gap:0.625rem;padding:0.875rem 1.25rem;background:var(--ink);color:var(--cream);border:none;border-radius:100px;font-family:inherit;font-size:0.875rem;font-weight:600;cursor:pointer;box-shadow:0 8px 24px rgba(26,26,26,0.25),0 2px 6px rgba(26,26,26,0.12);transition:transform 0.2s,box-shadow 0.2s; }
.selfie-fab:hover { transform:translateY(-2px);box-shadow:0 12px 28px rgba(26,26,26,0.32),0 4px 8px rgba(26,26,26,0.16); }
.selfie-fab:disabled { opacity:0.7;cursor:wait; }
.selfie-fab svg { width:18px;height:18px; }
.fab-label { letter-spacing:0.02em; }
.fab-spinner { width:18px;height:18px;border:2px solid rgba(245,240,230,0.3);border-top-color:var(--cream);border-radius:50%;animation:spin 0.8s linear infinite; }
.fab-spinner.big { width:36px;height:36px;border-width:3px;border-color:rgba(26,26,26,0.15);border-top-color:var(--ink); }
@keyframes spin { to{transform:rotate(360deg)} }
.selfie-analyzing-modal { background:white;border-radius:16px;padding:2.5rem;text-align:center;display:flex;flex-direction:column;align-items:center;min-width:280px; }
.selfie-confirm-modal { max-width:540px; }
.selfie-thumb { display:block;max-width:200px;max-height:280px;margin:0 auto;border-radius:12px;object-fit:cover;box-shadow:var(--shadow); }
.confirm-list { display:flex;flex-direction:column;gap:0.5rem;margin-top:0.625rem;max-height:360px;overflow-y:auto; }
.confirm-row { display:flex;align-items:center;gap:0.875rem;padding:0.75rem;background:white;border:1.5px solid var(--line);border-radius:12px;cursor:pointer;transition:all 0.15s;font-family:inherit;text-align:left; }
.confirm-row:hover { border-color:var(--ink-muted); }
.confirm-checked { background:var(--cream);border-color:var(--ink); }
.confirm-thumb { width:56px;height:56px;flex-shrink:0;background:var(--cream);border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:1.5rem; }
.confirm-thumb img { width:100%;height:100%;object-fit:cover; }
.confirm-info { flex:1;min-width:0; }
.confirm-name { font-weight:600;font-size:0.9375rem;margin-bottom:0.25rem; }
.confirm-meta { display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap; }
.confirm-badge { display:inline-block;padding:0.125rem 0.5rem;border-radius:100px;font-size:0.6875rem;font-weight:600;letter-spacing:0.03em;flex-shrink:0; }
.confirm-high{background:var(--success);color:white}.confirm-med{background:var(--gold);color:white}.confirm-low{background:var(--accent);color:white}
.confirm-reason { font-size:0.75rem;color:var(--ink-muted);font-style:italic;line-height:1.3; }
.confirm-check { width:28px;height:28px;flex-shrink:0;border-radius:50%;background:var(--ink);color:var(--cream);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.875rem;opacity:0;transition:opacity 0.15s; }
.confirm-checked .confirm-check { opacity:1; }
.unmatched-block { background:rgba(193,154,107,0.08);border:1px dashed var(--gold);border-radius:10px;padding:0.875rem 1rem;margin-top:1rem; }
.unmatched-label { font-size:0.6875rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--gold);margin-bottom:0.375rem; }
.unmatched-list { list-style:none;padding:0;margin:0;font-size:0.875rem;color:var(--ink); }
.unmatched-list li { padding:0.25rem 0; }
.unmatched-hint { font-size:0.75rem;color:var(--ink-muted);margin-top:0.5rem;font-style:italic; }

.pref-btn { display:inline-flex;align-items:center;gap:0.375rem;padding:0.4rem 0.75rem;background:white;border:1px solid var(--line-strong);border-radius:100px;font-family:inherit;font-size:0.8125rem;font-weight:500;color:var(--ink);cursor:pointer;transition:all 0.2s; }
.pref-btn:hover { background:var(--cream-dark);border-color:var(--ink); }
.feedback-btn { background:transparent;border:1px solid var(--line);color:var(--ink-muted);padding:0.4rem 0.875rem;border-radius:100px;font-family:inherit;font-size:0.8125rem;font-weight:500;cursor:pointer;transition:all 0.2s; }
.feedback-btn:hover { border-color:var(--ink);color:var(--ink);background:var(--cream-dark); }
.feedback-modal { max-width:520px; }
.feedback-submitted { display:flex;flex-direction:column;align-items:center;padding:2.5rem 2rem; }
.feedback-check { width:56px;height:56px;border-radius:50%;background:var(--success);color:white;display:flex;align-items:center;justify-content:center;font-size:1.75rem;font-weight:600; }
.feedback-kind-row { display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-bottom:1rem; }
.feedback-kind-btn { padding:0.875rem 1rem;background:white;border:2px solid var(--line);border-radius:12px;font-family:inherit;cursor:pointer;transition:all 0.15s;text-align:left; }
.feedback-kind-btn:hover { border-color:var(--accent-light); }
.feedback-kind-active { border-color:var(--ink);background:var(--cream); }
.feedback-kind-title { font-weight:600;font-size:0.875rem;margin-bottom:0.25rem; }
.feedback-kind-sub { font-size:0.75rem;color:var(--ink-muted);line-height:1.3; }
.feedback-meta-row { display:flex;align-items:center;gap:0.5rem;padding:0.625rem 0.875rem;background:var(--cream);border-radius:8px;margin-top:0.5rem;font-size:0.75rem; }
.feedback-meta-label { font-weight:600;letter-spacing:0.05em;color:var(--ink-muted);text-transform:uppercase;font-size:0.6875rem; }
.feedback-meta-value { color:var(--ink-soft); }
.style-pref-modal { max-width:460px; }
.style-pref-options { display:flex;flex-direction:column;gap:0.75rem; }
.style-pref-card { display:flex;align-items:center;gap:1rem;padding:1rem 1.25rem;background:white;border:2px solid var(--line);border-radius:14px;font-family:inherit;cursor:pointer;transition:all 0.2s;text-align:left; }
.style-pref-card:hover { border-color:var(--accent-light);transform:translateY(-1px); }
.style-pref-selected { border-color:var(--ink);background:var(--cream); }
.style-pref-label { font-weight:600;font-size:1rem;margin-bottom:0.125rem;color:var(--ink); }
.style-pref-desc { font-size:0.8125rem;color:var(--ink-muted); }
.empty-state { text-align:center;padding:4rem 2rem;color:var(--ink-muted); }

.auth-label { display:flex;flex-direction:column;gap:0.5rem;font-size:0.75rem;font-weight:500;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted); }
.auth-input { font-family:inherit;font-size:1rem;color:var(--ink);padding:0.875rem 1rem;background:rgba(255,255,255,0.6);border:1px solid var(--line-strong);border-radius:10px;transition:all 0.2s; min-height:48px; }
input[type="date"].auth-input { color:var(--ink); background:white; }
.auth-input:focus { outline:none;border-color:var(--accent);background:white; }

.help-tip-wrap { position:relative;display:inline-flex;align-items:center;margin-left:0.5rem; }
.help-tip-btn { background:none;border:none;cursor:pointer;color:var(--ink-muted);display:flex;align-items:center;padding:0;line-height:1; }
.help-tip-btn:hover { color:var(--ink); }
.help-tip-bubble { position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:var(--ink);color:var(--cream);border-radius:10px;padding:0.875rem 1rem;font-size:0.8125rem;line-height:1.45;width:240px;z-index:200;box-shadow:var(--shadow-lg); }
.help-tip-close { position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:rgba(245,240,230,0.6);cursor:pointer;font-size:1.25rem;line-height:1;padding:0; }
.help-tip-close:hover { color:var(--cream); }


/* ── Trial banner ────────────────────────────────────────── */
.trial-banner { display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;padding:0.625rem 1.5rem;background:var(--ink);color:var(--cream);font-size:0.8125rem; }
.trial-banner-btn { background:transparent;border:1px solid rgba(245,240,230,0.4);color:var(--cream);padding:0.375rem 0.875rem;border-radius:100px;font-family:inherit;font-size:0.75rem;font-weight:600;cursor:pointer;transition:all 0.2s;white-space:nowrap; }
.trial-banner-btn:hover { background:rgba(245,240,230,0.15); }

/* ── Paywall screen ──────────────────────────────────────── */
.paywall-wrap { min-height:100vh;background:var(--cream);display:flex;align-items:center;justify-content:center;padding:2rem 1.5rem; }
.paywall-content { width:100%;max-width:380px;display:flex;flex-direction:column;align-items:center;animation:authFadeIn 0.5s ease-out; }
.paywall-headline { font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:500;color:var(--ink);text-align:center;margin-bottom:0.375rem; }
.paywall-sub { font-size:0.9375rem;color:var(--ink-muted);text-align:center;margin-bottom:2rem;line-height:1.5;max-width:300px; }
.paywall-card { width:100%;background:white;border:1px solid var(--line);border-radius:20px;padding:2rem;margin-bottom:1.5rem;display:flex;flex-direction:column;gap:1rem; }
.paywall-plan-label { font-size:0.6875rem;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:var(--gold); }
.paywall-price { display:flex;align-items:baseline;gap:0.25rem; }
.paywall-price-amount { font-family:'Cormorant Garamond',serif;font-size:3rem;font-weight:500;color:var(--ink);line-height:1; }
.paywall-price-period { font-size:1rem;color:var(--ink-muted); }
.paywall-features { list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:0.5rem;border-top:1px solid var(--line);padding-top:1rem; }
.paywall-features li { font-size:0.9375rem;color:var(--ink);padding-left:1.25rem;position:relative; }
.paywall-features li::before { content:"✓";position:absolute;left:0;color:var(--gold);font-weight:600; }
.paywall-stripe-note { font-size:0.75rem;color:var(--ink-muted);text-align:center;margin:0; }
.paywall-promo-link { background:transparent;border:none;font-family:inherit;font-size:0.875rem;color:var(--ink-muted);cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:0.25rem; }
.paywall-promo-link:hover { color:var(--ink); }
.paywall-promo-box { width:100%;display:flex;flex-direction:column;gap:0.625rem;padding:1.25rem;background:white;border:1px solid var(--line);border-radius:14px; }
.paywall-promo-label { font-size:0.75rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted);margin:0; }
.paywall-promo-row { display:flex;gap:0.625rem; }
.paywall-signout { background:transparent;border:none;font-family:inherit;font-size:0.8125rem;color:var(--ink-muted);cursor:pointer;margin-top:1.5rem;padding:0.25rem; }
.paywall-signout:hover { color:var(--ink); }

.auth-privacy-link { margin-top:1.25rem;font-size:0.75rem;color:var(--ink-muted); }
.offline-banner { padding:0.625rem 1rem;background:#efe4cf;color:var(--ink);font-size:0.8125rem;text-align:center; }
.settings-modal { max-width:440px; }
.settings-email { color:var(--ink-muted);font-size:0.875rem;margin-bottom:1.25rem; }
.settings-row { display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:0.875rem 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-bottom:0.75rem; }
.settings-label { font-weight:600;font-size:0.9375rem; }
.settings-sub { font-size:0.75rem;color:var(--ink-muted);margin-top:0.2rem; }
.settings-link { display:block;width:100%;text-align:left;background:none;border:none;padding:0.75rem 0;font-family:inherit;font-size:0.9375rem;color:var(--ink);text-decoration:none;cursor:pointer;border-bottom:1px solid var(--line); }
.settings-delete-box { margin-top:1.25rem;padding:1rem;background:rgba(161,59,59,0.06);border-radius:12px; }
.settings-delete-box p { font-size:0.875rem;color:var(--ink-soft);margin-bottom:0.875rem;line-height:1.45; }
.calendar-status { display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;padding:0.875rem 1rem;background:white;border:1px solid var(--line);border-radius:12px;margin-bottom:1.25rem;font-size:0.875rem;color:var(--ink-soft); }
.tryon-flow { display:flex;flex-direction:column;gap:1.25rem; }
.tryon-step { background:white;border:1px solid var(--line);border-radius:16px;padding:1.25rem; }
.step-number { width:28px;height:28px;border-radius:50%;background:var(--ink);color:var(--cream);display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;margin-bottom:0.75rem; }
.step-title { font-family:'Cormorant Garamond',serif;font-size:1.375rem;margin-bottom:0.875rem; }
.person-preview { display:flex;flex-direction:column;gap:0.75rem;align-items:flex-start; }
.person-preview img { max-width:240px;border-radius:12px; }
.garment-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:0.75rem; }
.garment-card { background:var(--cream);border:2px solid transparent;border-radius:12px;overflow:hidden;padding:0;cursor:pointer;font-family:inherit;text-align:left; }
.garment-card img { width:100%;aspect-ratio:1;object-fit:cover;display:block; }
.garment-name { padding:0.5rem 0.625rem;font-size:0.75rem;font-weight:600; }
.garment-selected { border-color:var(--ink); }
.tryon-result,.tryon-history { background:white;border:1px solid var(--line);border-radius:16px;padding:1.25rem; }
.before-after { display:grid;grid-template-columns:1fr 1fr;gap:0.75rem; }
.before-after img { width:100%;border-radius:12px; }
.history-strip { display:flex;gap:0.5rem;overflow-x:auto; }
.history-thumb { width:72px;height:96px;object-fit:cover;border-radius:8px;cursor:pointer; }
.muted-note { color:var(--ink-muted);font-size:0.875rem; }

@media (max-width:640px) {
  .upload-row { grid-template-columns:1fr; }
  .pack-row { flex-direction:column; }
  .section-title { font-size:2rem; }
  .day-activities { grid-template-columns:1fr 1fr; }
  .pref-btn span { display:none; }
  .feedback-btn { padding:0.35rem 0.7rem;font-size:0.75rem; }
  .bag-grid { grid-template-columns:1fr; }
  .special-events-grid { grid-template-columns:1fr; }
  .selfie-fab-wrap { bottom:5rem;right:1rem; }
  .selfie-fab { padding:0.75rem 1rem; }
  .fab-label { display:none; }
  .selfie-fab svg { width:22px;height:22px; }
  .dash-stats { grid-template-columns:1fr 1fr; }
  .dash-greeting-name { font-size:1.875rem; }
  .dash-insight-card { padding:1rem 1.125rem; }
  .dash-insight-text { font-size:0.9375rem; }
  .dna-palette { grid-template-columns:1fr 1fr; }
  .dna-hero { padding:1.25rem 1.125rem;gap:1rem; }
  .dna-hero-headline { font-size:1.25rem; }
  .dna-hero-mark { width:44px;height:44px;font-size:1.375rem; }
  .enhance-toggle-row { flex-direction:column;align-items:stretch;gap:0.625rem; }
  .enhance-default-btn { align-self:flex-start; }
  .app-shell { padding-left:1rem; padding-right:1rem; }
  .app-header { padding-top:0.5rem; }
  .user-email { display:none; }
  .brand-name { letter-spacing:0.12em; font-size:1.25rem; }
  .tab-nav { position:sticky; top:0; background:var(--cream); z-index:5; }
}
`;

export default function Vestis() {
  return (
    <>
      <style>{styles}</style>
      <App />
    </>
  );
}
