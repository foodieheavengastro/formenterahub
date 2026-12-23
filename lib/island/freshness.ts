// ¿Sigue valiendo un dato que llega del servidor? Vercel puede servir una copia guardada de hace días a la primera
// visita tras un rato sin tráfico (pasó el 21-12-2026: el viento del día 17 salía como «Ahora»). Por eso el navegador lo comprueba.

/** El viento cambia en horas: más viejo que esto no se enseña como «Ahora». El servidor lo renueva cada 15 min (como mucho, 1 h). */
export const WEATHER_MAX_AGE_MIN = 90;
/** Las noticias se renuevan cada hora; pasadas dos, la portada pide las de ahora. */
export const NEWS_MAX_AGE_MIN = 120;

/** Sin fecha, o con una que no se entiende, no se da por bueno. */
export function isStale(updatedAt: string | undefined, maxAgeMin: number, now: Date) {
  const at = updatedAt ? new Date(updatedAt).getTime() : NaN;
  return Number.isNaN(at) || now.getTime() - at > maxAgeMin * 60_000;
}

/** «17 de diciembre a las 17:44», en hora de Madrid. Con el día, para que una copia vieja no parezca de hoy. */
export function formatReviewed(iso: string) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("es-ES", { day: "numeric", month: "long", timeZone: "Europe/Madrid" });
  const time = d.toLocaleTimeString("es-ES", { hour: "numeric", minute: "2-digit", timeZone: "Europe/Madrid" });
  return `${day} a las ${time}`;
}
