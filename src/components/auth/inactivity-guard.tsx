"use client";

import { useEffect } from "react";
import { signOut } from "../../actions/auth";

const inactivityTimeoutMs = 30 * 60 * 1000;
const activityEvents = ["mousedown", "keydown", "touchstart", "scroll"] as const;

export function InactivityGuard() {
  useEffect(() => {
    let timeoutId = 0;

    const resetTimeout = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        void signOut().catch(() => {
          window.location.replace("/login");
        });
      }, inactivityTimeoutMs);
    };

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, resetTimeout, { passive: true });
    });
    resetTimeout();

    return () => {
      window.clearTimeout(timeoutId);
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, resetTimeout);
      });
    };
  }, []);

  return null;
}