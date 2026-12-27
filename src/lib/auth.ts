"use client";

import { useState, useEffect, useCallback } from "react";

const TOKEN_STORAGE_KEY = "insighted_token";
const USER_STORAGE_KEY = "insighted_user";
const TOKEN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const AUTH_CHANGE_EVENT = "insighted-auth-change";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
export const SERVER_UNREACHABLE_MSG =
  "Can't reach the InsightED server. Please try again in a moment.";
export const SESSION_EXPIRED_MSG =
  "Your session has expired. Please sign in again.";

export type LoginRoleTab = "student" | "faculty";

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  role: string;
  roll_no?: string | null;
  organization_id?: number | null;
  auth_provider?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface RegisterPayload {
  full_name: string;
  roll_no?: string | null;
  email: string;
  password: string;
}

export interface LoginOptions {
  roleTab?: LoginRoleTab;
  rememberMe?: boolean;
}

/** Landing page after sign-in for each role. */
export function homePath(role?: string): string {
  if (role === "admin") return "/admin";
  return role === "faculty" ? "/faculty" : "/dashboard";
}

export function normalizeIdentifier(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.includes("@") ? trimmed.toLowerCase() : trimmed.toUpperCase();
}

/** Keep the stored user in step after the student adds a roll number. */
export function updateStoredUser(changes: Partial<AuthUser>): void {
  const user = getStoredUser();
  if (!user) return;
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify({ ...user, ...changes }));
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

function setTokenCookie(token: string, rememberMe = true): void {
  if (typeof document === "undefined") return;
  const maxAgePart = rememberMe ? `; max-age=${TOKEN_COOKIE_MAX_AGE}` : "";
  document.cookie = `${TOKEN_STORAGE_KEY}=${encodeURIComponent(
    token
  )}; path=/; SameSite=Lax${maxAgePart}`;
}

function hasTokenCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((part) => part.startsWith(`${TOKEN_STORAGE_KEY}=`) && part.length > TOKEN_STORAGE_KEY.length + 1);
}

function clearTokenCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${TOKEN_STORAGE_KEY}=; path=/; SameSite=Lax; max-age=0`;
}

function persistSession(data: TokenResponse, rememberMe = true): void {
  if (typeof window === "undefined") return;
  // Cookie first: other tabs re-check the session as soon as localStorage changes.
  setTokenCookie(data.access_token, rememberMe);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
  localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  clearTokenCookie();
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

/**
 * The session lives in both a cookie (read by middleware) and localStorage
 * (read by the UI). It only counts when both exist; otherwise the login page
 * and the middleware would keep redirecting to each other.
 */
export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  if (!hasTokenCookie()) return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/**
 * Shared error mapper for all InsightED API requests.
 */
export async function handleApiError(response: Response): Promise<string> {
  if (
    response.status === 502 ||
    response.status === 503 ||
    response.status === 504
  ) {
    return SERVER_UNREACHABLE_MSG;
  }
  if (response.status === 401) {
    return "Incorrect email/roll number or password";
  }

  let body: { detail?: unknown } | null = null;
  try {
    body = (await response.json()) as { detail?: unknown };
  } catch {
    body = null;
  }

  if (response.status === 409 && typeof body?.detail === "string") {
    return body.detail;
  }

  if (response.status === 422) {
    if (Array.isArray(body?.detail) && body.detail.length > 0) {
      const first = body.detail[0] as { msg?: string };
      if (typeof first?.msg === "string" && first.msg.trim()) {
        return first.msg.replace(/^Value error,\s*/i, "");
      }
    }
    if (typeof body?.detail === "string" && body.detail.trim()) {
      return body.detail.replace(/^Value error,\s*/i, "");
    }
    return "Please check the highlighted fields and try again.";
  }

  if (
    (response.status === 400 ||
      response.status === 403 ||
      response.status === 429) &&
    typeof body?.detail === "string" &&
    body.detail.trim()
  ) {
    return body.detail;
  }

  return "Something went wrong. Please try again.";
}

/**
 * When the backend is down, the Next.js proxy answers with a plain-text 500.
 * The API's own errors are always JSON.
 */
function isServerUnreachable(response: Response): boolean {
  if ([502, 503, 504].includes(response.status)) return true;
  const contentType = response.headers.get("content-type") ?? "";
  return response.status === 500 && !contentType.includes("application/json");
}

async function safeFetch(url: string, init: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new Error(SERVER_UNREACHABLE_MSG);
  }

  if (isServerUnreachable(response)) {
    throw new Error(SERVER_UNREACHABLE_MSG);
  }
  return response;
}

export async function login(
  identifier: string,
  password: string,
  options: LoginOptions = {}
): Promise<TokenResponse> {
  const roleTab = options.roleTab ?? "student";
  const rememberMe = options.rememberMe ?? true;

  const response = await safeFetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: normalizeIdentifier(identifier),
      password,
      role_tab: roleTab,
      remember_me: rememberMe,
    }),
  });

  if (!response.ok) {
    throw new Error(await handleApiError(response));
  }

  const data = (await response.json()) as TokenResponse;
  persistSession(data, rememberMe);
  return data;
}

function signupBody(payload: RegisterPayload) {
  return {
    full_name: payload.full_name.trim(),
    roll_no: payload.roll_no?.trim().toUpperCase() || null,
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  };
}

/** Checks the sign-up details and emails a code. The account is made by register(). */
export async function requestSignupCode(
  payload: RegisterPayload
): Promise<{ email_sent: boolean }> {
  const response = await safeFetch(`${API_BASE_URL}/auth/register/code`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(signupBody(payload)),
  });
  if (!response.ok) {
    throw new Error(await handleApiError(response));
  }
  return (await response.json()) as { email_sent: boolean };
}

export async function register(
  payload: RegisterPayload,
  otp: string
): Promise<TokenResponse> {
  const response = await safeFetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...signupBody(payload), otp }),
  });

  if (!response.ok) {
    throw new Error(await handleApiError(response));
  }

  const data = (await response.json()) as TokenResponse;
  persistSession(data, true);
  return data;
}

export async function forgotPassword(
  identifier: string
): Promise<{ message: string }> {
  const response = await safeFetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: normalizeIdentifier(identifier) }),
  });

  if (!response.ok) {
    throw new Error(await handleApiError(response));
  }
  return (await response.json()) as { message: string };
}

export async function resetPassword(payload: {
  identifier: string;
  otp: string;
  new_password: string;
}): Promise<{ message: string }> {
  const response = await safeFetch(`${API_BASE_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      identifier: normalizeIdentifier(payload.identifier),
      otp: payload.otp.trim(),
      new_password: payload.new_password,
    }),
  });

  if (!response.ok) {
    throw new Error(await handleApiError(response));
  }
  return (await response.json()) as { message: string };
}

let isLeaving = false;

export function logout(expired = false): void {
  // First call wins, so a follow-up redirect can't drop the "expired" message.
  if (isLeaving) return;
  isLeaving = true;
  setTimeout(() => {
    isLeaving = false;
  }, 3000);

  clearSession();
  if (typeof window !== "undefined") {
    window.location.href = expired ? "/login?expired=1" : "/login";
  }
}

export async function authFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const response = await safeFetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    logout(true);
    throw new Error(SESSION_EXPIRED_MSG);
  }

  return response;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const syncFromStorage = useCallback(() => {
    const token = getAuthToken();
    const storedUser = getStoredUser();
    setUser(token ? storedUser : null);
    setIsLoggedIn(Boolean(token));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    syncFromStorage();
    window.addEventListener("storage", syncFromStorage);
    window.addEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    };
  }, [syncFromStorage]);

  const handleLogin = useCallback(
    async (identifier: string, password: string, options?: LoginOptions) => {
      const data = await login(identifier, password, options);
      setUser(data.user);
      setIsLoggedIn(true);
      return data;
    },
    []
  );

  const handleRegister = useCallback(async (payload: RegisterPayload, otp: string) => {
    const data = await register(payload, otp);
    setUser(data.user);
    setIsLoggedIn(true);
    return data;
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
    logout(false);
  }, []);

  return {
    user,
    isLoggedIn,
    isLoaded,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
  };
}
