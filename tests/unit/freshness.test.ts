import { describe, expect, it } from "vitest";
import { NEWS_MAX_AGE_MIN, WEATHER_MAX_AGE_MIN, formatReviewed, isStale } from "@/lib/island/freshness";

const now = new Date("2026-12-21T14:00:00Z");

describe("datos al día", () => {
  it("el viento de hace cuatro días está caducado", () => {
    expect(isStale("2026-12-17T16:44:00Z", WEATHER_MAX_AGE_MIN, now)).toBe(true);
  });

  it("el viento de hace un cuarto de hora vale", () => {
    expect(isStale("2026-12-21T13:45:00Z", WEATHER_MAX_AGE_MIN, now)).toBe(false);
  });

  it("sin fecha, o con una que no se entiende, no se da por bueno", () => {
    expect(isStale(undefined, NEWS_MAX_AGE_MIN, now)).toBe(true);
    expect(isStale("ayer", NEWS_MAX_AGE_MIN, now)).toBe(true);
  });

  it("un reloj de visitante algo atrasado no caduca un dato recién leído", () => {
    expect(isStale("2026-12-21T14:20:00Z", WEATHER_MAX_AGE_MIN, now)).toBe(false);
  });

  it("la última revisión dice el día además de la hora, en hora de Madrid", () => {
    expect(formatReviewed("2026-12-17T16:44:00Z")).toBe("17 de diciembre a las 17:44");
    expect(formatReviewed("2026-12-31T23:30:00Z")).toBe("1 de enero a las 0:30");
  });
});
