import { describe, expect, it } from "vitest";
import { angleDiff, directionFromDeg, exposure, rankByWind } from "@/lib/island/wind";
import { dayPhase, dayProgress, formatCountdown, nextSunset, sunriseUTC, sunsetUTC } from "@/lib/island/sun";
import { BEACHES } from "@/lib/island/beaches";
import { buildApplication } from "@/lib/island/jobs";

describe("viento", () => {
  it("calcula la diferencia angular más corta", () => {
    expect(angleDiff(350, 10)).toBe(20);
    expect(angleDiff(0, 180)).toBe(180);
    expect(angleDiff(-90, 270)).toBe(0);
  });

  it("traduce grados a rumbo", () => {
    expect(directionFromDeg(10).name).toBe("norte");
    expect(directionFromDeg(230).name).toBe("suroeste");
    expect(directionFromDeg(359).name).toBe("norte");
  });

  it("una playa que mira al sur queda protegida con viento del norte y expuesta con viento del sur", () => {
    expect(exposure([180], 0, 30)).toBe("protegida");
    expect(exposure([180], 180, 30)).toBe("expuesta");
    expect(exposure([180], 90, 30)).toBe("regular");
  });

  it("sin apenas viento todas salen en calma", () => {
    expect(exposure([180], 180, 5)).toBe("calma");
  });

  it("con dos caras vale la mejor (Ses Illetes)", () => {
    expect(exposure([270, 90], 90, 30)).toBe("protegida");
  });

  it("con tramontana (norte) la mejor es una playa del sur", () => {
    const [best] = rankByWind(BEACHES, 0, 35);
    expect(best.item.faces.some((f) => f >= 150 && f <= 230)).toBe(true);
    expect(best.exposure).toBe("protegida");
  });

  it("con viento del sur la mejor es una playa del norte", () => {
    const [best] = rankByWind(BEACHES, 180, 35);
    expect(best.item.faces.some((f) => f <= 60 || f >= 300)).toBe(true);
  });
});

describe("sol", () => {
  it("la puesta de sol en Formentera el 21 de junio es hacia las 21:20 hora local", () => {
    const s = sunsetUTC(new Date(Date.UTC(2026, 5, 21, 10)));
    const local = s.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
    expect(local >= "21:10" && local <= "21:30").toBe(true);
  });

  it("la puesta de sol a finales de noviembre es hacia las 17:30", () => {
    const s = sunsetUTC(new Date(Date.UTC(2026, 10, 28, 10)));
    const local = s.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
    expect(local >= "17:25" && local <= "17:40").toBe(true);
  });

  it("la salida del sol el 21 de junio es hacia las 6:30 hora local", () => {
    const s = sunriseUTC(new Date(Date.UTC(2026, 5, 21, 10)));
    const local = s.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
    expect(local >= "06:20" && local <= "06:40").toBe(true);
  });

  it("sabe en qué momento del día está la isla", () => {
    expect(dayPhase(new Date(Date.UTC(2026, 10, 28, 11)))).toBe("dia");
    expect(dayPhase(new Date(Date.UTC(2026, 10, 28, 16)))).toBe("atardecer");
    expect(dayPhase(new Date(Date.UTC(2026, 10, 28, 22)))).toBe("noche");
    expect(dayProgress(new Date(Date.UTC(2026, 10, 28, 22)))).toBeNull();
  });

  it("si ya ha pasado, la siguiente es mañana", () => {
    const r = nextSunset(new Date(Date.UTC(2026, 10, 28, 22)));
    expect(r.isToday).toBe(false);
  });

  it("formatea la cuenta atrás", () => {
    expect(formatCountdown(2 * 3600e3 + 5 * 60e3)).toBe("2 h 5 min");
    expect(formatCountdown(59e3)).toBe("ahora");
  });
});

describe("candidatura", () => {
  it("rellena el email con los datos de la persona y el nombre del sitio", () => {
    const app = buildApplication(
      { name: "Lucía", experience: "sala y barra", languages: "español e inglés", from: "mayo", to: "octubre", phone: "600 000 000" },
      { name: "Hotel Prueba", type: "hotel" },
      2027,
    );
    expect(app.subject).toContain("Lucía");
    expect(app.body).toContain("Hotel Prueba");
    expect(app.body).toContain("sala y barra");
    expect(app.body).not.toContain("[");
  });

  it("deja huecos claros si faltan datos", () => {
    const app = buildApplication({}, { name: "Bar", type: "restaurante" }, 2027);
    expect(app.body).toContain("[tu nombre]");
  });
});

import { detectIntent, planDay } from "@/lib/island/planner";

describe("asistente", () => {
  it("entiende preguntas habituales", () => {
    expect(detectIntent("¿Dónde hay una farmacia?")).toBe("salud");
    expect(detectIntent("¿A qué playa voy hoy?")).toBe("playa");
    expect(detectIntent("Planéame el día")).toBe("plan");
    expect(detectIntent("quiero comer arroz")).toBe("comer");
    expect(detectIntent("busco trabajo de camarero")).toBe("trabajo");
    expect(detectIntent("xyz")).toBeNull();
  });

  it("con tramontana planifica una playa del sur y comida cerca", () => {
    const plan = planDay(0, 30, new Date(Date.UTC(2026, 6, 15, 9)));
    expect(["Migjorn", "Es Caló"]).toContain(plan.beach.area);
    expect(plan.exposure).toBe("protegida");
    expect(plan.lunch).not.toBeNull();
    expect(plan.dinner?.id).not.toBe(plan.lunch?.id);
  });

  it("fuera de temporada no propone sitios que cierran en invierno", () => {
    const plan = planDay(180, 30, new Date(Date.UTC(2026, 10, 28, 9)));
    expect(plan.offSeason).toBe(true);
    expect(plan.lunch?.seasonal ?? false).toBe(false);
    expect(plan.dinner?.seasonal ?? false).toBe(false);
  });
});

import { dedupe, excerpt, parseRss } from "@/lib/island/news-parse";

describe("noticias", () => {
  const xml = `<rss><channel><title>Medio</title>
    <item><title><![CDATA[Las fiestas navideñas comienzan el 1 de diciembre]]></title><link>https://medio.example/a</link>
      <pubDate>Sat, 28 Nov 2026 06:00:56 +0000</pubDate><description><![CDATA[<p>El encendido del alumbrado &amp; m&aacute;s.</p>]]></description></item>
    <item><title>Remolque del buque Med Emre</title><link>https://medio.example/b</link>
      <pubDate>Sat, 28 Nov 2026 11:29:13 +0000</pubDate><description>Texto &#8220;largo&#8221;</description></item>
    <item><title>Sin fecha</title><link>https://medio.example/c</link></item>
  </channel></rss>`;

  it("lee titulares, fechas y resúmenes, y marca los eventos", () => {
    const items = parseRss(xml, "Medio");
    expect(items).toHaveLength(2);
    expect(items[0].title).toBe("Las fiestas navideñas comienzan el 1 de diciembre");
    expect(items[0].summary).toContain("El encendido del alumbrado &");
    expect(items[0].kind).toBe("evento");
    expect(items[1].kind).toBe("noticia");
    expect(items[1].summary).toBe("Texto “largo”");
  });

  it("quita la misma noticia repetida en dos medios", () => {
    const a = parseRss(xml, "A");
    const b = parseRss(xml.replaceAll("medio.example", "otro.example"), "B");
    expect(dedupe([...a, ...b])).toHaveLength(2);
  });

  it("recorta resúmenes largos por palabra", () => {
    expect(excerpt("palabra ".repeat(60), 50).endsWith("…")).toBe(true);
  });
});

import { byOpenFirst, madridMinute, openInfo, placeStatus, type Period } from "@/lib/island/opening";
import { PLACES } from "@/lib/island/places";

describe("horarios: abierto ahora", () => {
  // Abre todos los días de 13:00 a 16:00 y de 20:00 a 01:00 (cierra pasada la medianoche).
  const periods: Period[] = [0, 1, 2, 3, 4, 5, 6].flatMap((d) => [
    { open: { day: d, hour: 13, minute: 0 }, close: { day: d, hour: 16, minute: 0 } },
    { open: { day: d, hour: 20, minute: 0 }, close: { day: (d + 1) % 7, hour: 1, minute: 0 } },
  ]);
  const at = (day: number, h: number, m = 0) => day * 1440 + h * 60 + m;

  it("sabe si está abierto y a qué hora cambia", () => {
    expect(openInfo(periods, at(2, 14))).toEqual({ open: true, at: at(2, 16) });
    expect(openInfo(periods, at(2, 17)).open).toBe(false);
    expect(openInfo(periods, at(2, 17)).at).toBe(at(2, 20));
  });

  it("cuenta el turno que pasa de medianoche, también de sábado a domingo", () => {
    expect(openInfo(periods, at(3, 0, 30))).toEqual({ open: true, at: at(3, 1) });
    expect(openInfo(periods, at(0, 0, 30)).open).toBe(true);
  });

  it("calcula la hora de Madrid", () => {
    // Sábado 28-11-2026 a las 17:00 UTC = 18:00 en Madrid.
    expect(madridMinute(new Date("2026-11-28T17:00:00Z"))).toBe(at(6, 18));
  });

  it("pone primero los abiertos y en invierno deja al final los de temporada", () => {
    const winter = new Date("2026-11-28T12:30:00Z");
    const sorted = byOpenFirst(PLACES, winter, {});
    const firstClosed = sorted.findIndex((p) => placeStatus(p, winter, undefined).state === "closed");
    expect(sorted.slice(firstClosed).every((p) => p.seasonal)).toBe(true);
    const withHours = byOpenFirst(PLACES, winter, { "juan-y-andrea": { periods } });
    expect(withHours[0].id).toBe("juan-y-andrea");
    expect(placeStatus(withHours[0], winter, { periods }).label).toBe("Abierto ahora · cierra a las 16:00");
  });
});

import { EVENTS, daysUntil, fromSubmission, upcomingEvents } from "@/lib/island/events";

describe("agenda", () => {
  it("las fiestas de cada año vuelven al año siguiente", () => {
    expect(daysUntil({ month: 12, day: 3 }, new Date(2026, 11, 4))).toBe(364);
  });
  it("las citas de un año concreto no vuelven: salen negativas cuando ya pasaron", () => {
    expect(daysUntil({ month: 12, day: 1, year: 2026 }, new Date(2026, 11, 2))).toBe(-1);
    expect(daysUntil({ month: 1, day: 5, year: 2027 }, new Date(2026, 11, 31))).toBe(5);
  });
  it("lista solo lo que no ha pasado, en orden", () => {
    const list = upcomingEvents(new Date(2026, 11, 2));
    expect(list.map((x) => x.e.id)).not.toContain("nadal-2026-encesa");
    expect(list[0].e.id).toBe("sant-francesc");
    const days = list.map((x) => x.days!);
    expect([...days].sort((a, b) => a - b)).toEqual(days);
  });
  it("después de Reyes de 2027 ya no queda ninguna cita de esta Navidad", () => {
    const ids = upcomingEvents(new Date(2027, 0, 6)).map((x) => x.e.id);
    expect(ids.some((id) => id.startsWith("nadal-2026") || id === "reis-2027")).toBe(false);
  });
  it("cada cita suelta dice de dónde sale la fecha", () => {
    for (const e of EVENTS.filter((x) => x.date?.year)) expect(e.source?.url).toMatch(/^https?:\/\//);
  });
});

describe("agenda: eventos de la comunidad aprobados", () => {
  const row = {
    id: "abc", event_name: "Concierto solidario", event_date: "2026-12-19", start_time: "20:30:00",
    place: "Sant Ferran", description: "Música en directo a beneficio de la Creu Roja.", link: "https://example.com/entradas",
  };
  it("convierte la fila aprobada en una cita de la Agenda", () => {
    const e = fromSubmission(row)!;
    expect(e.id).toBe("comunidad-abc");
    expect(e.kind).toBe("evento");
    expect(e.date).toEqual({ year: 2026, month: 12, day: 19 });
    expect(e.time).toBe("20:30");
    expect(e.source?.url).toBe("https://example.com/entradas");
  });
  it("sin hora ni enlace válido no inventa nada", () => {
    const e = fromSubmission({ ...row, start_time: null, link: "@miinsta" })!;
    expect(e.time).toBeUndefined();
    expect(e.source).toBeUndefined();
  });
  it("descarta fechas mal formadas", () => {
    expect(fromSubmission({ ...row, event_date: "19/12/2026" })).toBeNull();
  });
  it("se mezcla con las citas fijas en orden y desaparece cuando pasa", () => {
    const extra = [fromSubmission(row)!];
    const ids = upcomingEvents(new Date(2026, 11, 18), extra).map((x) => x.e.id);
    expect(ids.indexOf("comunidad-abc")).toBeLessThan(ids.indexOf("nadal-2026-salsa"));
    expect(upcomingEvents(new Date(2026, 11, 20), extra).map((x) => x.e.id)).not.toContain("comunidad-abc");
  });
});
