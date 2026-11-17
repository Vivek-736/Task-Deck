// CloudHike Auth Client & Server Utilities

export interface CloudhikeUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  emailVerified?: boolean;
}

export interface AuthResponse {
  token: string;
  user: CloudhikeUser;
}

export const AUTH_URL =
  process.env.NEXT_PUBLIC_AUTH_URL ||
  process.env.AUTH_URL ||
  "https://auth.cloudhike.dev";

export const AUTH_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_AUTH_PUBLISHABLE_KEY ||
  process.env.AUTH_PUBLISHABLE_KEY ||
  "";

/**
 * Returns common headers for Cloudhike Auth API
 */
export function getAuthHeaders(token?: string) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-api-key": AUTH_PUBLISHABLE_KEY,
  };
  if (token) {
    headers["authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Sign up with Email and Password
 */
export async function signUpWithEmail(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await fetch(`${AUTH_URL}/sign-up/email`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to create account");
  }
  return data;
}

/**
 * Sign in with Email and Password
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await fetch(`${AUTH_URL}/sign-in/email`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Invalid email or password");
  }
  return data;
}

/**
 * Initiate Social Sign In (GitHub or Google)
 * Navigates browser to Cloudhike OAuth endpoint which returns to `returnUrl` with `#token=...`
 */
export function getSocialLoginUrl(
  provider: "github" | "google",
  returnUrl?: string
): string {
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const to = returnUrl || `${origin}/sign-in`;
  return `${AUTH_URL}/social/${provider}?to=${encodeURIComponent(to)}`;
}

/**
 * Fetch active session using token
 */
export async function getSession(token: string) {
  const res = await fetch(`${AUTH_URL}/get-session`, {
    headers: getAuthHeaders(token),
  });

  if (!res.ok) {
    return null;
  }
  return res.json();
}

/**
 * Sign out session on Cloudhike
 */
export async function signOutAuth(token: string) {
  await fetch(`${AUTH_URL}/sign-out`, {
    method: "POST",
    headers: getAuthHeaders(token),
  }).catch(() => {});
}