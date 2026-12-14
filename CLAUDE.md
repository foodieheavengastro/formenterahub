@AGENTS.md

# FormenteraHub

Web de Formentera: empleo, restaurantes, agenda y noticias. App Next.js con Supabase. Mira `README.md` y `docs/pulido-hasta-lanzamiento.md`.

## Reglas
- Hablamos en español. El código y los commits pueden ir en inglés.
- No despliegues (nada de `vercel deploy`) ni hagas `git push` sin que te lo pida.
- No toques datos reales de Supabase ni copies las claves de `.env*` fuera del proyecto.
- Antes de instalar dependencias o borrar archivos, pregunta.
- Tests: `npx vitest run` y `npx playwright test` con `E2E_FAKE_BACKEND=1`.

## Skills

Todas las skills instaladas están disponibles en este proyecto. Usa las que encajen con lo que te pida, aunque no las nombre. Si una tarea toca varias, úsalas todas: primero las de proceso (planificar, depurar, verificar) y después las de ejecución. Si alguna de esta lista no está instalada en este equipo, sigue sin ella.

En las tareas automáticas, cuando nadie está mirando, no hagas preguntas aunque una skill lo pida: decide lo más razonable y déjalo por escrito.

Siempre:
- `superpowers:brainstorming` antes de crear algo nuevo (una función, una pieza, un plan). En tareas automáticas, decide tú y apunta por qué.
- `superpowers:systematic-debugging` cuando algo falle, antes de proponer arreglos.
- `superpowers:verification-before-completion` antes de dar algo por terminado.
- `docx`, `xlsx`, `pdf` o `pptx` cuando el entregable o la fuente sea un archivo de ese tipo.
- `headroom` para leer archivos muy grandes (logs, JSON, CSV, documentos largos).

En este proyecto:
- Programación: `superpowers:writing-plans` para cambios grandes, `superpowers:test-driven-development` al escribir código, `superpowers:requesting-code-review` al acabar una funcionalidad y `superpowers:finishing-a-development-branch` antes de integrar.
- `context7` para consultar la documentación actual de Next.js y Supabase (esta versión de Next.js tiene cambios: ver `AGENTS.md`).
- Diseño: `frontend-design`, `design:design-critique`, `design:accessibility-review` y `design:ux-copy`. Si están instaladas, también `impeccable` y `taste-skill`, que ya se han usado aquí. Estilo decidido: tipografía Syne + DM Sans.
- `small-business:seo-ai-visibility` para Google y asistentes de IA.
- `firecrawl` para verificar en la web agenda, sitios abiertos y noticias del Consell, con fuente.
