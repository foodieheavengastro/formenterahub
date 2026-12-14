"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { parseCommunityEvents, type IslandEvent } from "@/lib/island/events";
import type { HoursMap } from "@/lib/island/opening";
import type { Weather } from "@/lib/island/weather";

type WeatherState = { status: "loading" | "ok" | "error"; data: Weather | null };

type IslandContextValue = {
  weather: WeatherState;
  retryWeather: () => void;
  /** Horarios reales de los sitios (vacío si no hay clave de Google). */
  hours: HoursMap;
  /** Eventos de la comunidad aprobados a mano en Supabase (vacío si no hay o falla). */
  communityEvents: IslandEvent[];
  favorites: string[];
  toggleFavorite: (key: string) => void;
  isFavorite: (key: string) => boolean;
};

const IslandContext = createContext<IslandContextValue | null>(null);

const STORAGE_KEY = "fh:lista";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function readFavorites(): string[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    cache = Array.isArray(raw) ? raw.filter((x) => typeof x === "string") : [];
  } catch {
    cache = [];
  }
  return cache;
}

const EMPTY: string[] = [];

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function IslandProvider({ children }: { children: React.ReactNode }) {
  const [weather, setWeather] = useState<WeatherState>({ status: "loading", data: null });
  const favorites = useSyncExternalStore(subscribe, readFavorites, () => EMPTY);

  const [hours, setHours] = useState<HoursMap>({});
  useEffect(() => {
    fetch("/api/horarios", { signal: AbortSignal.timeout(10000) })
      .then((r) => (r.ok ? r.json() : {}))
      .then((h: HoursMap) => setHours(h))
      .catch(() => {});
  }, []);

  const [communityEvents, setCommunityEvents] = useState<IslandEvent[]>([]);
  useEffect(() => {
    fetch("/api/eventos", { signal: AbortSignal.timeout(10000) })
      .then((r) => (r.ok ? r.json() : []))
      .then((json: unknown) => setCommunityEvents(parseCommunityEvents(json)))
      .catch(() => {});
  }, []);

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    fetch("/api/tiempo", { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: Weather) => alive && setWeather({ status: "ok", data }))
      .catch(() => alive && setWeather({ status: "error", data: null }));
    return () => {
      alive = false;
    };
  }, [attempt]);
  const retryWeather = useCallback(() => {
    setWeather({ status: "loading", data: null });
    setAttempt((n) => n + 1);
  }, []);

  const toggleFavorite = useCallback((key: string) => {
    const current = readFavorites();
    const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key];
    cache = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  }, []);

  const value = useMemo(
    () => ({ weather, retryWeather, hours, communityEvents, favorites, toggleFavorite, isFavorite: (k: string) => favorites.includes(k) }),
    [weather, retryWeather, hours, communityEvents, favorites, toggleFavorite],
  );

  return <IslandContext.Provider value={value}>{children}</IslandContext.Provider>;
}

export function useIsland() {
  const ctx = useContext(IslandContext);
  if (!ctx) throw new Error("useIsland fuera de IslandProvider");
  return ctx;
}

/** Hora actual que se actualiza cada `ms`. Devuelve null en el servidor para evitar desajustes. */
export function useNow(ms = 1000) {
  const subscribeClock = useCallback(
    (cb: () => void) => {
      const id = setInterval(cb, ms);
      return () => clearInterval(id);
    },
    [ms],
  );
  const tick = useSyncExternalStore(
    subscribeClock,
    () => Math.floor(Date.now() / ms),
    () => null,
  );
  return useMemo(() => (tick === null ? null : new Date()), [tick]);
}
