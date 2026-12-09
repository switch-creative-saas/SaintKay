"use client";
import { useEffect, useState } from "react";
import { subscribeToData, DataTable } from "./data";

// Ignore stale responses and refresh after reconnect, including missed changes.
export function useLiveData<T>(load: () => Promise<T>, initial: T, tables: DataTable[], key = "") {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const tableKey = tables.join(",");
  useEffect(() => {
    let active = true;
    let version = 0;
    const refresh = async () => {
      const current = ++version;
      try {
        const next = await load();
        if (active && current === version) { setValue(next); setError(""); }
      } catch (reason) {
        if (active && current === version) setError(reason instanceof Error ? reason.message : "Unable to load data.");
      } finally { if (active && current === version) setLoading(false); }
    };
    setLoading(true);
    void refresh();
    const unsubscribe = subscribeToData(() => void refresh(), tables);
    return () => { active = false; unsubscribe(); };
    // Callers identify changing query inputs with key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tableKey]);
  return { value, error, loading };
}
