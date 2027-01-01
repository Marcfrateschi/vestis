import { Capacitor } from "@capacitor/core";
import { supabase } from "./supabase.js";

function randomNonce(length = 32) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256(value) {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function signInWithApple() {
  if (Capacitor.isNativePlatform()) {
    const { SignInWithApple } = await import("@capacitor-community/apple-sign-in");
    const rawNonce = randomNonce();
    const hashedNonce = await sha256(rawNonce);
    const result = await SignInWithApple.authorize({
      clientId: "com.marcfrateschi.thelewk",
      redirectURI: "https://vestis-self.vercel.app/",
      scopes: "email name",
      nonce: hashedNonce,
    });
    const token = result?.response?.identityToken;
    if (!token) throw new Error("Apple did not return a sign-in token.");
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "apple",
      token,
      nonce: rawNonce,
    });
    if (error) throw error;
    return data;
  }

  const redirectTo = `${window.location.origin}/`.trim();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "apple",
    options: { redirectTo },
  });
  if (error) throw error;
  return data;
}
