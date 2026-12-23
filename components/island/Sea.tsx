/** Fondos marinos de la portada. Cada tramo de la página es un sitio de la isla, de la orilla a mar abierto:
 *  orilla (carta náutica) → bajo (agua turquesa y posidonia) → costa (La Mola al atardecer) → hondo (azul profundo) → mesa (peix sec) → puerto.
 *  Los dibujos salen de `brand/fondos.mjs` (public/fondos) y van como fondo CSS: no añaden texto, enlaces ni imágenes al contenido. */
const SCENES = {
  orilla: ["sea-carta"],
  bajo: ["sea-rizos", "sea-salpas", "sea-posidonia"],
  costa: ["sea-sargantana", "sea-horizonte"],
  mesa: ["sea-peix-sec"],
  puerto: ["sea-carta sea-carta-izq"],
} as const;

export function Sea({ scene, children }: { scene: keyof typeof SCENES; children: React.ReactNode }) {
  return (
    <div className={`sea sea-${scene}`}>
      <div data-sea-art aria-hidden="true" className="sea-art">
        {SCENES[scene].map((c) => (
          <span key={c} className={c} />
        ))}
      </div>
      {children}
    </div>
  );
}
