"use client";

import { useState, useEffect, useCallback } from "react";

const TOKEN_STORAGE_KEY = "insighted_token";
const USER_STORAGE_KEY = "insighted_user";
const TOKEN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const AUTH_CHANGE_EVENT = "insighted-auth-change";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  role: string;
  roll_no?: string | null;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface RegisterPayload {
  full_name: string;
  roll_no: string;
  email: string;
  password: string;
}

function setTokenCookie(token: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${TOKEN_STORAGE_KEY}=${encodeURIComponent(
    token
  )}; path=/; SameSite=Lax; max-age=${TOKEN_COOKIE_MAX_AGE}`;
}

function clearTokenCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${TOKEN_STORAGE_KEY}=; path=/; SameSite=Lax; max-age=0`;
}

function persistSession(data: TokenResponse): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
  setTokenCookie(data.access_token);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  clearTokenCookie();
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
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

async function extractApiError(response: Response, fallback: string): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.detail === "string") {
      return body.detail;
    }
    if (Array.isArray(body?.detail) && body.detail.length > 0) {
      return body.detail
        .map((item: { msg?: string }) => item.msg || fallback)
        .join(", ");
    }
  } catch {
    // Ignore non-JSON error body
  }
  return fallback;
}

export async function login(
  identifier: string,
  password: string
): Promise<TokenResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });

  if (!response.ok) {
    const message = await extractApiError(
      response,
      "Invalid email/roll number or password"
    );
    throw new Error(message);
  }

  const data = (await response.json()) as TokenResponse;
  persistSession(data);
  return data;
}

export async function register(
  payload: RegisterPayload
): Promise<TokenResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await extractApiError(
      response,
      "Unable to create account. Please check your details."
    );
    throw new Error(message);
  }

  const data = (await response.json()) as TokenResponse;
  persistSession(data);
  return data;
}

export function logout(): void {
  clearSession();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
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

  return fetch(url, {
    ...options,
    headers,
  });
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
    async (identifier: string, password: string) => {
      const data = await login(identifier, password);
      setUser(data.user);
      setIsLoggedIn(true);
      return data;
    },
    []
  );

  const handleRegister = useCallback(async (payload: RegisterPayload) => {
    const data = await register(payload);
    setUser(data.user);
    setIsLoggedIn(true);
    return data;
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
    logout();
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
