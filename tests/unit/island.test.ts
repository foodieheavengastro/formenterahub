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

  // Titulares reales de los feeds del 15-12-2026.
  const kindOf = (title: string, summary = "") =>
    parseRss(`<rss><item><title>${title}</title><link>https://medio.example/x</link><pubDate>Tue, 15 Dec 2026 08:00:00 +0000</pubDate><description>${summary}</description></item></rss>`, "Medio")[0].kind;

  it("no marca como evento una noticia por llevar «jornadas», «programadas» o «Navidad» sueltas", () => {
    expect(kindOf("Ibiza y Formentera, pendientes de Bruselas ante un nuevo recorte de los días de pesca", "El Govern defenderá mantener las 143 jornadas anuales de media de la flota de arrastre")).toBe("noticia");
    expect(kindOf("El Hospital de Formentera sigue sin poder recuperar las operaciones programadas", "Los últimos análisis ambientales de la antesala del quirófano")).toBe("noticia");
    expect(kindOf("Aemet adelanta cómo será el invierno en Ibiza y Formentera y qué tiempo hará durante la Navidad")).toBe("noticia");
    expect(kindOf("El mercado de la vivienda se encarece en Formentera")).toBe("noticia");
  });

  it("sí marca como evento lo que es una cita, en castellano o en catalán", () => {
    expect(kindOf("Formentera recibirá la visita de Papá Noel este jueves 17 de diciembre", "Una jornada especial para las familias con motivo de las fiestas de Navidad")).toBe("evento");
    expect(kindOf("«Entre dos aguas», cuarenta artistas en la Exposición colectiva de Nadal")).toBe("evento");
    expect(kindOf("La Cabalgata de Reyes recorrerá la isla el 5 de enero")).toBe("evento");
    expect(kindOf("El Consell presenta el programa de Navidad")).toBe("evento");
    expect(kindOf("El Dia Europeu de les Llengües, amb un concert de la Simfònica")).toBe("evento");
    expect(kindOf("Abre el Mercado Navideño en la plaza de la Constitució")).toBe("evento");
  });

  it("recorta resúmenes largos por palabra", () => {
    expect(excerpt("palabra ".repeat(60), 50).endsWith("…")).toBe(true);
  });
});

import { byOpenFirst, madridMinute, openInfo, placeStatus, type Period, splitClosedForSeason } from "@/lib/island/opening";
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

  it("cada sitio tiene un id único (lo usan los horarios y Mi lista)", () => {
    const ids = PLACES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("en invierno hay al menos 9 sitios que abren todo el año", () => {
    expect(PLACES.filter((p) => !p.seasonal).length).toBeGreaterThanOrEqual(9);
  });

  it("hay sitios de invierno fuera de Sant Francesc (Sant Ferran, Migjorn y Es Pujols)", () => {
    const winterAreas = new Set(PLACES.filter((p) => !p.seasonal).map((p) => p.area));
    expect(winterAreas.has("Sant Ferran")).toBe(true);
    expect(winterAreas.has("Migjorn")).toBe(true);
    expect(winterAreas.has("Es Pujols")).toBe(true);
  });

  it("en invierno pliega los cerrados por temporada y deja a la vista los que abren", () => {
    const winter = new Date("2026-12-01T12:30:00Z");
    const { shown, closedForSeason } = splitClosedForSeason(PLACES, winter, {});
    expect(closedForSeason.length).toBeGreaterThan(0);
    expect(closedForSeason.every((p) => p.seasonal)).toBe(true);
    expect(shown.every((p) => !p.seasonal)).toBe(true);
    expect(shown.length + closedForSeason.length).toBe(PLACES.length);
  });

  it("en verano o antes de saber la fecha no pliega nada", () => {
    expect(splitClosedForSeason(PLACES, new Date("2026-07-15T12:00:00Z"), {}).closedForSeason).toEqual([]);
    expect(splitClosedForSeason(PLACES, null, {}).closedForSeason).toEqual([]);
  });

  it("en invierno no se fía del horario de Google de un sitio de temporada (suele ser el de verano)", () => {
    // Visto en la web publicada el 17-12-2026: «Juan y Andrea · abre hoy a las 13:00», con el chiringuito de temporada.
    const winter = new Date("2026-12-17T12:30:00Z"); // 13:30 en Madrid: según Google, abierto
    const juan = PLACES.find((p) => p.id === "juan-y-andrea")!;
    const st = placeStatus(juan, winter, { periods });
    expect(st.state).toBe("closed");
    expect(st.label).toBe("Suele cerrar en invierno · llama antes");
    expect(splitClosedForSeason(PLACES, winter, { "juan-y-andrea": { periods } }).closedForSeason.map((p) => p.id)).toContain("juan-y-andrea");
  });

  it("desde abril el horario de Google vuelve a contar para los sitios de temporada", () => {
    const juan = PLACES.find((p) => p.id === "juan-y-andrea")!;
    const april = new Date("2027-04-15T11:30:00Z"); // 13:30 en Madrid
    expect(placeStatus(juan, april, { periods }).label).toBe("Abierto ahora · cierra a las 16:00");
    expect(splitClosedForSeason(PLACES, april, { "juan-y-andrea": { periods } }).shown.map((p) => p.id)).toContain("juan-y-andrea");
    // Y en noviembre deja de contar.
    expect(placeStatus(juan, new Date("2026-11-15T12:30:00Z"), { periods }).state).toBe("closed");
  });

  it("un cierre que dice Google manda siempre, también en invierno", () => {
    const juan = PLACES.find((p) => p.id === "juan-y-andrea")!;
    expect(placeStatus(juan, new Date("2026-12-17T12:30:00Z"), { periods, status: "CLOSED_TEMPORARILY" }).label).toBe("Cerrado temporalmente");
  });

  it("Blue Bar abre en invierno y Can Rafalet es de temporada (comprobado el 17-12-2026)", () => {
    const winter = new Date("2026-12-17T12:30:00Z");
    const { shown, closedForSeason } = splitClosedForSeason(PLACES, winter, {});
    expect(shown.map((p) => p.id)).toContain("blue-bar");
    expect(closedForSeason.map((p) => p.id)).toContain("can-rafalet");
  });

  it("pone primero los abiertos y en invierno deja al final los de temporada", () => {
    const winter = new Date("2026-11-28T12:30:00Z");
    const sorted = byOpenFirst(PLACES, winter, {});
    const firstClosed = sorted.findIndex((p) => placeStatus(p, winter, undefined).state === "closed");
    expect(sorted.slice(firstClosed).every((p) => p.seasonal)).toBe(true);
    const withHours = byOpenFirst(PLACES, winter, { "can-forn": { periods } });
    expect(withHours[0].id).toBe("can-forn");
    expect(placeStatus(withHours[0], winter, { periods }).label).toBe("Abierto ahora · cierra a las 16:00");
  });
});

import { EVENTS, dayFromISO, daysUntil, formatLongDay, fromSubmission, madridDay, nextSession, ongoingEvents, parseCommunityEvents, upcomingEvents } from "@/lib/island/events";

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
    expect(list[0].e.id).toBe("concert-sant-francesc-2026");
    const days = list.map((x) => x.days!);
    expect([...days].sort((a, b) => a - b)).toEqual(days);
  });
  it("el mismo día, las citas salen por hora: el taller de las 16:00 antes que la película de las 18:30 (19-12-2026)", () => {
    const day22 = upcomingEvents(new Date(2026, 11, 19)).filter((x) => x.days === 3).map((x) => x.e.id);
    expect(day22).toEqual(["nadal-2026-salsa", "nadal-2026-pelicula"]);
  });
  it("el mismo día, lo que no tiene hora va primero y lo demás por la primera hora del texto", () => {
    const at = (id: string, time?: string) => ({ id, name: id, kind: "evento" as const, place: "x", text: "x", time, date: { year: 2027, month: 3, day: 10 } });
    const extra = [at("noche", "21:00"), at("todo-el-dia"), at("manana", "9:30 y 12:00"), at("tarde", "Desde las 17:15")];
    const ids = upcomingEvents(new Date(2027, 2, 9), extra).filter((x) => x.days === 1).map((x) => x.e.id);
    expect(ids).toEqual(["todo-el-dia", "manana", "tarde", "noche"]);
  });
  it("después de Reyes de 2027 ya no queda ninguna cita de esta Navidad", () => {
    const ids = upcomingEvents(new Date(2027, 0, 6)).map((x) => x.e.id);
    expect(ids.some((id) => id.startsWith("nadal-2026") || id === "reis-2027")).toBe(false);
  });
  it("cada cita suelta dice de dónde sale la fecha", () => {
    for (const e of EVENTS.filter((x) => x.date?.year)) expect(e.source?.url).toMatch(/^https?:\/\//);
  });
  it("el programa de este año sustituye a la fiesta fija hasta que pasa", () => {
    const before = upcomingEvents(new Date(2026, 11, 2)).map((x) => x.e.id);
    expect(before).toContain("sant-francesc-2026");
    expect(before).not.toContain("sant-francesc");
    const after = upcomingEvents(new Date(2026, 11, 4)).map((x) => x.e.id);
    expect(after).not.toContain("sant-francesc-2026");
    expect(after).toContain("sant-francesc"); // vuelve para 2027
  });
  it("una sustitución solo vale si cae el mismo día que la fiesta fija", () => {
    for (const e of EVENTS.filter((x) => x.replaces)) {
      const base = EVENTS.find((x) => x.id === e.replaces)!;
      expect(base, e.id).toBeDefined();
      expect([e.date?.month, e.date?.day]).toEqual([base.date?.month, base.date?.day]);
    }
  });
  it("programa de Navidad 2026 del Consell: conciertos, caramelles y belén", () => {
    const byId = (id: string) => EVENTS.find((e) => e.id === id);
    expect(byId("concert-sant-francesc-2026")?.date).toEqual({ year: 2026, month: 12, day: 2 });
    expect(byId("nadal-2026-concerts-escola")?.date).toEqual({ year: 2026, month: 12, day: 15 });
    expect(byId("nadal-2026-maitines")?.date).toEqual({ year: 2026, month: 12, day: 24 });
    expect(byId("nadal-2026-caramelles")?.date).toEqual({ year: 2026, month: 12, day: 26 });
    expect(byId("minimarato-2026")?.place).toMatch(/Sant Ferran/);
  });
  it("revisión del 04-12-2026 con el listado del Consell: citas nuevas de diciembre", () => {
    const byId = (id: string) => EVENTS.find((e) => e.id === id);
    expect(byId("nadal-2026-expo")?.date).toEqual({ year: 2026, month: 12, day: 9 });
    expect(byId("nadal-2026-taller")?.date).toEqual({ year: 2026, month: 12, day: 10 });
    expect(byId("nadal-2026-contacontes")?.date).toEqual({ year: 2026, month: 12, day: 11 });
    expect(byId("nadal-2026-contacontes")?.place).toMatch(/Sant Ferran/);
    expect(byId("nadal-2026-diverespai")?.date).toEqual({ year: 2026, month: 12, day: 27 });
  });
  it("revisión del 14-12-2026 con el listado del Consell: Blai Bonet y película de Navidad", () => {
    const byId = (id: string) => EVENTS.find((e) => e.id === id);
    // La expo abre de lunes a viernes hasta el 20 (domingo): el último día que se puede ver es el viernes 18.
    // Desde la 2.ª sesión del 14-12 es una cita de varios días (del 7 al 18) que sale en «Estos días».
    expect(byId("expo-blai-bonet-2026")?.until).toEqual({ year: 2026, month: 12, day: 18 });
    expect(byId("expo-blai-bonet-2026")?.place).toMatch(/Biblioteca Marià Villangómez/);
    expect(byId("expo-blai-bonet-2026")?.source?.url).toMatch(/id_evento=4115/);
    expect(byId("nadal-2026-pelicula")?.date).toEqual({ year: 2026, month: 12, day: 22 });
    expect(byId("nadal-2026-pelicula")?.time).toBe("18:30");
    expect(byId("nadal-2026-pelicula")?.source?.url).toMatch(/id_evento=4096/);
  });
  it("Fin de Año y Reyes citan su ficha del Consell, no solo la prensa", () => {
    const byId = (id: string) => EVENTS.find((e) => e.id === id);
    expect(byId("nadal-2026-cap-any")?.source?.url).toMatch(/agendaformentera\.cat\/evento\.php\?id_evento=4099/);
    expect(byId("reis-2027")?.source?.url).toMatch(/agendaformentera\.cat\/evento\.php\?id_evento=4101/);
  });
  it("el mercado de segunda mano de Sant Francesc sale como mercado de todo el año", () => {
    const m = EVENTS.find((e) => e.id === "mercado-segunda-mano");
    expect(m?.kind).toBe("mercado");
    expect(m?.recurring).toMatch(/[Mm]artes y sábados/);
    expect(m?.date).toBeUndefined();
  });
  it("antes de hidratar, la agenda usa el día del servidor en hora de Madrid", () => {
    expect(madridDay(new Date("2026-12-04T22:30:00Z"))).toBe("2026-12-04");
    expect(madridDay(new Date("2026-12-04T23:30:00Z"))).toBe("2026-12-05"); // ya es día 5 en Formentera
    const ids = upcomingEvents(dayFromISO("2026-12-04")).map((x) => x.e.id);
    expect(ids[0]).toBe("simfonica-2026");
    expect(ids).not.toContain("nadal-2026-encesa");
    expect(dayFromISO("no-es-fecha")).toBeNull();
  });
  it("antes de hidratar, «Hoy en Formentera» enseña la fecha del servidor con el día de la semana", () => {
    expect(formatLongDay("2026-12-04")).toBe("viernes, 4 de diciembre");
    expect(formatLongDay("2027-01-05")).toBe("martes, 5 de enero");
    expect(formatLongDay("no-es-fecha")).toBe("");
  });
  it("los nombres de las citas caben en una tarjeta del móvil", () => {
    for (const e of EVENTS.filter((x) => x.date)) expect(e.name.length, e.name).toBeLessThanOrEqual(40);
  });
});

describe("agenda: citas de varios días («Estos días»)", () => {
  const byId = (id: string) => EVENTS.find((e) => e.id === id);
  it("revisión del 14-12-2026 con el cartel del Consell: el Mercat de Nadal dura hasta el 10 de enero", () => {
    const m = byId("nadal-2026-mercat");
    expect(m?.date).toEqual({ year: 2026, month: 12, day: 2 });
    expect(m?.until).toEqual({ year: 2027, month: 1, day: 10 });
    expect(m?.source?.url).toMatch(/id_evento=4102/);
  });
  it("la exposición colectiva sigue hasta el 15 de enero y no abre «cada día»", () => {
    const x = byId("nadal-2026-expo");
    expect(x?.until).toEqual({ year: 2027, month: 1, day: 15 });
    expect(x?.text).not.toMatch(/cada día/);
    expect(x?.text).toMatch(/domingos/);
  });
  it("Blai Bonet dura del 7 al 18 (solo abre de lunes a viernes) y la película del Casal es el 22", () => {
    expect(byId("expo-blai-bonet-2026")?.date).toEqual({ year: 2026, month: 12, day: 7 });
    expect(byId("expo-blai-bonet-2026")?.until).toEqual({ year: 2026, month: 12, day: 18 });
    expect(byId("expo-blai-bonet-2026")?.source?.url).toMatch(/id_evento=4115/);
    expect(byId("nadal-2026-pelicula")?.date).toEqual({ year: 2026, month: 12, day: 22 });
    expect(byId("nadal-2026-diverespai")?.until).toEqual({ year: 2027, month: 1, day: 4 });
  });
  it("cada «hasta» es de un año concreto y no acaba antes de empezar", () => {
    for (const e of EVENTS.filter((x) => x.until)) {
      expect(e.date?.year, e.id).toBeDefined();
      expect(daysUntil(e.until!, new Date(e.date!.year!, e.date!.month - 1, e.date!.day)), e.id).toBeGreaterThan(0);
    }
  });
  it("una vez empezada, sale en «Estos días» hasta su último día, no en la lista por fechas", () => {
    const d = new Date(2026, 11, 14);
    expect(ongoingEvents(d).map((x) => x.id)).toEqual(expect.arrayContaining(["nadal-2026-mercat", "nadal-2026-expo", "expo-blai-bonet-2026"]));
    expect(upcomingEvents(d).map((x) => x.e.id)).not.toContain("nadal-2026-mercat");
  });
  it("antes de empezar sale en la lista por fechas y no en «Estos días»", () => {
    const d = new Date(2026, 11, 20);
    expect(upcomingEvents(d).map((x) => x.e.id)).toContain("nadal-2026-diverespai");
    expect(ongoingEvents(d).map((x) => x.id)).not.toContain("nadal-2026-diverespai");
    // El primer día sale en la lista como «Hoy»; desde el día siguiente, en «Estos días».
    expect(upcomingEvents(new Date(2026, 11, 27)).find((x) => x.e.id === "nadal-2026-diverespai")?.days).toBe(0);
    expect(ongoingEvents(new Date(2026, 11, 27)).map((x) => x.id)).not.toContain("nadal-2026-diverespai");
    expect(ongoingEvents(new Date(2026, 11, 28)).map((x) => x.id)).toContain("nadal-2026-diverespai");
  });
  it("el último día todavía sale; al día siguiente ya no", () => {
    expect(ongoingEvents(new Date(2026, 11, 18)).map((x) => x.id)).toContain("expo-blai-bonet-2026");
    expect(ongoingEvents(new Date(2026, 11, 19)).map((x) => x.id)).not.toContain("expo-blai-bonet-2026");
    expect(ongoingEvents(new Date(2027, 0, 16)).some((x) => x.id.startsWith("nadal-2026"))).toBe(false);
  });
  it("Fin de Año empieza pasada la medianoche: el 1 de enero sigue en «Estos días»", () => {
    expect(ongoingEvents(new Date(2027, 0, 1)).map((x) => x.id)).toContain("nadal-2026-cap-any");
    expect(ongoingEvents(new Date(2027, 0, 2)).map((x) => x.id)).not.toContain("nadal-2026-cap-any");
  });
  it("las que acaban antes salen primero", () => {
    const ids = ongoingEvents(new Date(2026, 11, 14)).map((x) => x.id);
    expect(ids.indexOf("expo-blai-bonet-2026")).toBeLessThan(ids.indexOf("nadal-2026-mercat"));
    expect(ids.indexOf("nadal-2026-mercat")).toBeLessThan(ids.indexOf("nadal-2026-expo"));
  });
  it("sin fecha (antes de hidratar y sin día del servidor) no enseña nada", () => {
    expect(ongoingEvents(null)).toEqual([]);
  });
});

describe("agenda: actividades dentro de una cita de varios días", () => {
  const byId = (id: string) => EVENTS.find((x) => x.id === id)!;
  const iso = (d: { year?: number; month: number; day: number }) => `${d.year}-${d.month}-${d.day}`;

  it("revisión del 15-12-2026 con los carteles del Consell: horarios del Mercat y del Diverespai", () => {
    const mercat = byId("nadal-2026-mercat");
    expect(mercat.name).toBe("Mercat de Nadal");
    expect(mercat.text).toContain("10:30 a 13:30");
    expect(mercat.text).not.toMatch(/cada tarde/i);
    const dive = byId("nadal-2026-diverespai");
    expect(dive.time).toBe("10:30–13:30 y 16:00–20:00");
    expect(dive.text).toMatch(/31 de diciembre.*mañana/);
    expect(dive.text).toMatch(/1 de enero.*cerrado/);
  });

  it("el Mininadal va aparte: acaba el 4 de enero, antes que el Mercat", () => {
    const mini = byId("nadal-2026-mininadal");
    expect(mini.until).toEqual({ month: 1, day: 4, year: 2027 });
    expect(mini.source?.url).toMatch(/id_evento=4104/);
    expect(ongoingEvents(new Date(2027, 0, 5)).map((x) => x.id)).not.toContain("nadal-2026-mininadal");
    expect(ongoingEvents(new Date(2027, 0, 5)).map((x) => x.id)).toContain("nadal-2026-mercat");
  });

  it("enseña la actividad de hoy o, si hoy no hay, la siguiente; al acabar, ninguna", () => {
    const mini = byId("nadal-2026-mininadal");
    expect(iso(nextSession(mini, new Date(2026, 11, 15))!.date)).toBe("2026-12-15");
    expect(iso(nextSession(mini, new Date(2026, 11, 16))!.date)).toBe("2026-12-19");
    expect(iso(nextSession(mini, new Date(2026, 11, 30))!.date)).toBe("2027-1-2");
    expect(nextSession(mini, new Date(2027, 0, 5))).toBeNull();
    expect(nextSession(byId("nadal-2026-mercat"), new Date(2026, 11, 15))).toBeNull();
    expect(nextSession(mini, null)).toBeNull();
  });

  it("el cine del fin de semana sale con sus dos sesiones", () => {
    const cine = byId("cine-2026-12-18");
    expect(cine.sessions?.map((x) => `${x.date.day} ${x.time}`)).toEqual(["18 21:00", "20 20:00"]);
    expect(upcomingEvents(new Date(2026, 11, 18)).map(({ e }) => e.id)).toContain("cine-2026-12-18");
    expect(ongoingEvents(new Date(2026, 11, 21)).map((x) => x.id)).not.toContain("cine-2026-12-18");
  });

  it("la cartelera de enero de 2027 del cine del Consell sale con sus películas y sesiones", () => {
    // entradesformentera.cat (Sala de Cultura del Consell), cartel «Cinema Formentera – Gener 2027», leído el 22-12-2026.
    const cines = EVENTS.filter((e) => e.id.startsWith("cine-2027-01"));
    expect(cines.map((e) => e.name)).toEqual([
      "Cine: «Juegos del hambre»",
      "Cine: «El mal padre»",
      "Cine: «Club Kid»",
      "Cine: «Encanteri: Benvinguts a Hexe»",
    ]);
    expect(cines.map((e) => e.sessions?.map((x) => `${x.date.day}/${x.date.month} ${x.time}`))).toEqual([
      ["8/1 21:00", "10/1 20:00"],
      ["15/1 21:00", "17/1 20:00"],
      ["22/1 21:00", "24/1 20:00"],
      ["29/1 18:00", "31/1 18:00"],
    ]);
    for (const c of cines) {
      expect(c.source?.url, c.id).toBe("https://entradesformentera.cat/cinema-formentera-gener-2027/");
      expect(c.place, c.id).toBe("Sala de Cultura (Cine), Sant Francesc");
    }
    // Aún no salen como «Estos días» en Navidad, y el viernes 8 la primera ya es una cita de hoy.
    expect(ongoingEvents(new Date(2026, 11, 28)).some((x) => x.id.startsWith("cine-2027"))).toBe(false);
    expect(upcomingEvents(new Date(2027, 0, 8)).map(({ e }) => e.id)[0]).toBe("cine-2027-01-08");
  });

  it("el mismo día, el belén de la tarde sale antes que el cine de la noche", () => {
    const ids = upcomingEvents(new Date(2026, 11, 18)).map(({ e }) => e.id);
    expect(ids.indexOf("nadal-2026-betlem")).toBeLessThan(ids.indexOf("cine-2026-12-18"));
  });

  it("el concierto del Taller de Veus del 18 de diciembre sale como cancelado, no como cita", () => {
    // Ficha 4094 del Consell, leída el 17-12-2026: «CANCELADO».
    const betlem = byId("nadal-2026-betlem");
    expect(betlem.time).toBe("16:30 belén · 18:30 Ritme d'Illa");
    expect(betlem.text).toMatch(/Taller de Veus[^.]*cancelado/);
  });

  it("las actividades van en orden y dentro de las fechas de su cita", () => {
    for (const e of EVENTS.filter((x) => x.sessions)) {
      const n = (d: { year?: number; month: number; day: number }) => d.year! * 10000 + d.month * 100 + d.day;
      const days = e.sessions!.map((x) => n(x.date));
      expect([...days].sort((a, b) => a - b), e.id).toEqual(days);
      expect(days[0], e.id).toBeGreaterThanOrEqual(n(e.date!));
      expect(days.at(-1), e.id).toBeLessThanOrEqual(n(e.until!));
    }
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

describe("agenda: eventos de la comunidad en el navegador (panel y asistente)", () => {
  const ok = fromSubmission({
    id: "abc", event_name: "Concierto solidario", event_date: "2026-12-19", start_time: "20:30:00",
    place: "Sant Ferran", description: "Música en directo.", link: "https://example.com",
  })!;
  it("acepta lo que devuelve /api/eventos tal cual", () => {
    expect(parseCommunityEvents(JSON.parse(JSON.stringify([ok])))).toEqual([ok]);
  });
  it("si la respuesta no es una lista, no hay eventos (y la web sigue)", () => {
    expect(parseCommunityEvents({ error: "x" })).toEqual([]);
    expect(parseCommunityEvents(null)).toEqual([]);
  });
  it("descarta entradas mal formadas o que no vienen de la comunidad", () => {
    const bad = [
      { ...ok, id: "sant-francesc" },
      { ...ok, name: "" },
      { ...ok, date: { month: 13, day: 1, year: 2026 } },
      { ...ok, date: undefined },
      { ...ok, source: { name: "x", url: "javascript:alert(1)" } },
      "texto",
    ];
    const out = parseCommunityEvents([ok, ...bad]);
    expect(out.map((e) => e.id)).toEqual(["comunidad-abc", "comunidad-abc"]);
    expect(out[1].source).toBeUndefined();
  });
  it("nunca deja pasar datos de contacto aunque vinieran en la respuesta", () => {
    const [e] = parseCommunityEvents([{ ...ok, contact_email: "a@b.c", contact_phone: "600000000" }]);
    expect(Object.keys(e)).not.toContain("contact_email");
    expect(Object.keys(e)).not.toContain("contact_phone");
  });
});

import { fromGooglePlace } from "@/lib/island/opening";

describe("horarios: días de fiesta (horario especial de Google)", () => {
  // Como Cafè de Formentera 28: de lunes a sábado de 7:00 a 20:30. Visto en Maps el 26-12-2026:
  // ese sábado (día después de Navidad) y el 1 de enero cierra; el 31 lo ponemos de 7:00 a 14:00.
  const cafe = PLACES.find((p) => p.id === "cafe-formentera-28")!;
  const regular: Period[] = [1, 2, 3, 4, 5, 6].map((d) => ({ open: { day: d, hour: 7, minute: 0 }, close: { day: d, hour: 20, minute: 30 } }));
  const on = (y: number, m: number, d: number, day: number, h1: number, m1: number, h2: number, m2: number) => ({
    open: { day, hour: h1, minute: m1, date: { year: y, month: m, day: d } },
    close: { day, hour: h2, minute: m2, date: { year: y, month: m, day: d } },
  });
  // Lo que devuelve Google al pedirlo el sábado 26-12: la semana que viene, con las fechas de verdad.
  const google = {
    businessStatus: "OPERATIONAL",
    regularOpeningHours: { periods: regular },
    currentOpeningHours: {
      periods: [on(2026, 12, 28, 1, 7, 0, 20, 30), on(2026, 12, 29, 2, 7, 0, 20, 30), on(2026, 12, 30, 3, 7, 0, 20, 30), on(2026, 12, 31, 4, 7, 0, 14, 0)],
      specialDays: [{ date: { year: 2026, month: 12, day: 26 } }, { date: { year: 2026, month: 12, day: 31 } }, { date: { year: 2027, month: 1, day: 1 } }],
    },
  };
  const hours = fromGooglePlace(google);

  it("un día de fiesta en que cierra no sale «Abierto ahora», aunque sea su día de abrir", () => {
    const st = placeStatus(cafe, new Date("2026-12-26T09:00:00Z"), hours); // sábado 26, 10:00 en Madrid
    expect(st.state).toBe("closed");
    expect(st.label).toBe("Cerrado · abre el lunes a las 07:00");
  });

  it("los días normales sigue el horario de siempre", () => {
    expect(placeStatus(cafe, new Date("2026-12-28T09:00:00Z"), hours).label).toBe("Abierto ahora · cierra a las 20:30");
  });

  it("si ese día cambia la hora, usa la de ese día", () => {
    expect(placeStatus(cafe, new Date("2026-12-31T12:00:00Z"), hours).label).toBe("Abierto ahora · cierra a las 14:00");
    // El 31 a las 15:00 ya ha cerrado; el 1 de enero no abre, así que vuelve el sábado 2.
    expect(placeStatus(cafe, new Date("2026-12-31T14:00:00Z"), hours).label).toBe("Cerrado · abre el sábado a las 07:00");
  });

  it("un día de fiesta que ya ha pasado no cuenta: la semana siguiente vuelve el horario de siempre", () => {
    // Viernes 1 de enero (los horarios se guardan hasta un día o más): el sábado 26 ya pasó, el sábado 2 abre.
    expect(placeStatus(cafe, new Date("2027-01-01T09:00:00Z"), hours).label).toBe("Cerrado · abre mañana a las 07:00");
    expect(placeStatus(cafe, new Date("2027-01-02T09:00:00Z"), hours).label).toBe("Abierto ahora · cierra a las 20:30");
  });

  it("el turno especial de anoche sigue contando pasada la medianoche", () => {
    const nochevieja = fromGooglePlace({
      businessStatus: "OPERATIONAL",
      regularOpeningHours: { periods: regular },
      currentOpeningHours: {
        periods: [{ open: { day: 4, hour: 20, minute: 0, date: { year: 2026, month: 12, day: 31 } }, close: { day: 5, hour: 3, minute: 0, date: { year: 2027, month: 1, day: 1 } } }],
        specialDays: [{ date: { year: 2026, month: 12, day: 31 } }],
      },
    });
    // 1 de enero, 02:00 en Madrid.
    expect(placeStatus(cafe, new Date("2027-01-01T01:00:00Z"), nochevieja).label).toBe("Abierto ahora · cierra a las 03:00");
  });

  it("sin horario especial queda como antes", () => {
    expect(fromGooglePlace({ businessStatus: "OPERATIONAL", regularOpeningHours: { periods: regular } })).toEqual({ periods: regular, status: "OPERATIONAL" });
    expect(fromGooglePlace({ businessStatus: "CLOSED_TEMPORARILY" })).toEqual({ periods: [], status: "CLOSED_TEMPORARILY" });
  });
});
