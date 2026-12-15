/*
  Signed in or out, for the prototype. There's no backend auth yet, so "signed in" just means the person hasn't
  logged out since they last came through registration. The flag lives in localStorage so it holds across tabs
  and visits: after logging out, every portal page sends you to /register until you sign in again.

  Logging out also clears what this browser kept about the session: the registration progress and the first
  assessment record (both in sessionStorage).
*/
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { clearState } from "@/components/register/flow";

const KEY = "datags.signedOut";
const FIRST_ASSESSMENT = "datags-first-assessment";

export function isSignedOut() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function signOut() {
  clearState();
  try {
    sessionStorage.removeItem(FIRST_ASSESSMENT);
    localStorage.setItem(KEY, "1");
  } catch {
    // Storage unavailable (private mode): the redirect to /register still happens.
  }
}

/**
 * Sends a portal page to /register when the person is signed out but the page didn't render again to notice: a
 * page restored by Back from the browser's cache, or a logout in another tab.
 */
export function useSignedOutRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    const check = () => {
      if (isSignedOut()) navigate("/register", { replace: true });
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) check();
    };
    window.addEventListener("pageshow", onShow);
    window.addEventListener("storage", check);
    return () => {
      window.removeEventListener("pageshow", onShow);
      window.removeEventListener("storage", check);
    };
  }, [navigate]);
}

export function markSignedIn() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing kept, nothing to clear.
  }
}
