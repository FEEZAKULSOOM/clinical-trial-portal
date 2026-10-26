"use client";

import { useEffect, useRef } from "react";

/**
 * Executes a callback at a specified interval.
 * Automatically pauses when the browser tab is hidden to conserve bandwidth and CPU.
 */
export function useAutoSync(callback, intervalMs = 6000) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!intervalMs) return;

    const tick = () => {
      if (typeof document !== "undefined" && document.hidden) {
        return; // Pause polling if the user minimizes or changes tabs
      }
      if (savedCallback.current) {
        savedCallback.current();
      }
    };

    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}