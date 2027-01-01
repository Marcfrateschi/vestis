import React from "react";
import ReactDOM from "react-dom/client";
import TheLewk from "./App.jsx";

async function bootNativeShell() {
  if (!window.Capacitor?.isNativePlatform?.()) return;
  document.documentElement.classList.add("native-app");
  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: "#f5f0e6" });
  } catch {}
  try {
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await SplashScreen.hide();
  } catch {}
}

bootNativeShell();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <TheLewk />
  </React.StrictMode>
);
