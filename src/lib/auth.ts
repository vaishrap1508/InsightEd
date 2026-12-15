"use client";

import { useState, useEffect, useCallback } from "react";

const AUTH_STORAGE_KEY = "insighted_logged_in";

/**
 * Check if the student is currently logged in.
 * Defaults to true for the current active student session (Aarav Sharma)
 * unless explicitly signed out.
 */
export function isUserLoggedIn(): boolean {
  if (typeof window === "undefined") return true;
  const val = localStorage.getItem(AUTH_STORAGE_KEY);
  return val !== "false";
}

/**
 * Update the login state in localStorage and notify listeners.
 */
export function setUserLoggedIn(loggedIn: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_STORAGE_KEY, loggedIn ? "true" : "false");
  window.dispatchEvent(new Event("storage"));
}

/**
 * React hook to reactively track authentication status.
 */
export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    const checkStatus = () => {
      const val = localStorage.getItem(AUTH_STORAGE_KEY);
      setIsLoggedIn(val !== "false");
      setIsLoaded(true);
    };

    checkStatus();
    window.addEventListener("storage", checkStatus);
    return () => window.removeEventListener("storage", checkStatus);
  }, []);

  const login = useCallback(() => {
    setUserLoggedIn(true);
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setUserLoggedIn(false);
    setIsLoggedIn(false);
  }, []);

  return { isLoggedIn, isLoaded, login, logout };
}

