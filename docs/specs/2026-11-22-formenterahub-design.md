# FormenteraHub — Documento de diseño

Fecha: 2026-11-22 · Estado: aprobado por el fundador (2026-11-22)

## 1. Intención y por qué

El fundador vive en Formentera y quiere ganar dinero extra ayudando a la gente de la isla. Hoy la información útil está dispersa en grupos de Facebook, WhatsApp y Telegram llenos de ruido, y las cuentas de referencia (p. ej. "Hola Raffa") giran en torno a la persona, no a la utilidad.

**FormenteraHub** es el punto central de la isla: la protagonista es Formentera, no el creador. Instagram y TikTok atraen a la gente; la web es donde está la utilidad y donde se monetiza.

## 2. Público

- **Residentes y temporeros (todo el año)** — núcleo. Necesitan: noticias/avisos, empleo, vivienda, segunda mano, oportunidades de negocio, movimientos sociales.
- **Turistas (mayo–octubre)** — escaparate. Necesitan: mapa de restaurantes, actividades, spots, atardeceres, eventos.

## 3. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
- Lanzar la web con **todas las secciones desde el día 1**, llenándose progresivamente.
- Estar operativo para la temporada de contratación (febrero–mayo 2027), con la sección de empleo y la base de candidatos funcionando antes de febrero.
- Que el fundador dedique **el mínimo de horas posible**: automatizar recogida de contenido, moderación en pocos clics.
- Generar ingresos vía negocios locales.

**No-objetivos (v1)**
- Cuentas de usuario / login para el público.
- Pagos online dentro de la web (se cobra fuera: transferencia/Bizum/factura).
- App móvil nativa.
- Publicación automática en redes (v1 genera el material; se publica a mano o con una herramienta de programación).

**Anti-objetivos (sería un fracaso aunque funcione)**
- Que parezca abandonada o vacía.
- Que se cuelen estafas (sobre todo en vivienda) — destruiría la confianza, que es el producto.
- Que dependa de que el fundador salga en cámara o se convierta en "la persona" de la marca.
- Que exija horas diarias de trabajo manual.

## 4. Restricciones

- Presupuesto inicial casi cero (dominio + servicios con plan gratuito).
- Fundador sin perfil técnico fuerte; la administración debe ser muy sencilla y usable desde el móvil.
- Contenido de redes **faceless** (vídeos de la isla, texto en pantalla, carruseles, voz en off si acaso).
- Selección de candidatos: el fundador decide **no darse de alta como agencia de colocación** por ahora; se revisará si el servicio empieza a funcionar.
- Datos personales de candidatos (CVs): cumplir RGPD (consentimiento, política de privacidad, borrado a petición).

## 5. Enfoques considerados

| Enfoque | Qué es | Trade-off |
|---|---|---|
| A. Empleo primero | Web mínima de empleo + candidatos, resto después | Dinero más rápido, pero la web empieza pequeña |
| **B. Todo a la vez** ✅ | Todas las secciones desde el día 1, rellenándose | Más trabajo inicial; riesgo de vacío mitigado con contenido sembrado |
| C. Audiencia primero | Contenido/guía en redes, monetizar más tarde | Dinero tarde, desaprovecha los contactos del fundador |

**Elegido: B**, por decisión del fundador: quiere mostrar desde el inicio todo lo que FormenteraHub ofrece e ir rellenando. Recomendación original era A; B se adopta con estas mitigaciones: contenido sembrado antes del lanzamiento y estados vacíos con llamada a publicar.

## 6. Decisiones del fundador

- **Nombre:** FormenteraHub. Dominios formenterahub.com / .es (pendiente de compra). Cuentas @formenterahub en Instagram y TikTok (pendiente de comprobar).
- **Todas las secciones desde el lanzamiento.**
- **Publicación del público por formulario + aprobación manual** del fundador (sin cuentas de usuario).
- **Contenido sin cara.**
- **Servicio de selección de candidatos** para negocios (restaurantes, chiringuitos…): el negocio describe el puesto, FormenteraHub le envía candidatos filtrados. Se cobra por puesto cubierto.

## 7. Secciones de la web

1. **Inicio** — lo último: noticias/avisos, eventos próximos, ofertas de empleo destacadas, accesos a todo.
2. **Noticias y avisos** — cortes, barcos, ayuntamiento/Consell, novedades.
3. **Eventos** — agenda con fecha, lugar, categoría.
4. **Mapa** — restaurantes, actividades, spots, atardeceres (y negocios en general), con filtros por categoría y ficha de cada lugar.
5. **Empleo**
   - Ofertas publicadas (por negocios vía formulario o por el fundador).
   - **Formulario de candidato**: perfil + CV, puestos que busca, disponibilidad, idiomas, si tiene alojamiento. Queda en una base privada que solo ve el fundador, para hacer la selección.
   - Formulario para negocios: "Necesito personal" → solicita el servicio de selección.
6. **Vivienda** — anuncios de alquiler/habitaciones/busco casa, vía formulario y aprobación.
7. **Segunda mano** — compraventa, vía formulario y aprobación.
8. **Oportunidades de negocio** — traspasos, socios, locales, vía formulario y aprobación.
9. **Movimientos sociales / comunidad** — iniciativas, voluntariado, asociaciones, recogidas, vía formulario y aprobación.

Cada sección con anuncios del público tiene: listado con filtros básicos, ficha del anuncio, botón "Publicar" que abre el formulario, y estado vacío "Sé el primero en publicar". Los anuncios caducan solos (p. ej. 30 días) para no acumular basura.

**Contacto entre usuarios** *(decisión propuesta)*: como no hay cuentas, el anunciante indica en el formulario cómo quiere que le contacten (WhatsApp y/o email) y la ficha muestra un botón directo. El fundador ve ese dato al aprobar, lo que ayuda a detectar estafas.

## 8. Panel de administración (fundador)

- Acceso privado con contraseña, usable desde el móvil.
- **Bandeja de moderación**: todo lo enviado por formulario, con aprobar / rechazar / editar en un toque.
- Gestión de eventos, noticias, lugares del mapa, ofertas.
- Vista de candidatos con filtros (puesto, idiomas, disponibilidad, alojamiento) para preparar selecciones.
- Aviso (email o similar) cuando entra algo nuevo pendiente de revisar.

## 9. Automatización de contenido

- Recogida automática de eventos y noticias de fuentes públicas de la isla (web del Consell, agenda cultural, etc.) que entran como **borradores** en la bandeja; el fundador aprueba.
- Siembra inicial del mapa con datos públicos (OpenStreetMap y similares) antes del lanzamiento.
- Generación de material para redes a partir del contenido aprobado (textos para carruseles/posts, p. ej. "Ofertas de empleo de la semana", "Eventos del finde").

## 10. Monetización

| Fuente | Cuándo | Cómo |
|---|---|---|
| **Selección de candidatos** | Feb–may (fuerte) | Tarifa por puesto cubierto; se vende a los contactos del fundador |
| Ofertas de empleo destacadas | Todo el año | Pago por destacar oferta |
| Fichas destacadas en el mapa | Temporada turística | Restaurantes/actividades pagan por aparecer destacados |
| Contenido patrocinado en redes | Todo el año | Posts/reels sobre negocios locales |
| Afiliación | Temporada turística | Comisión por reservas (motos, barcos, excursiones, ferris) |

v1 necesita soportar en la web: marcar ofertas y lugares como **destacados** (lo hace el fundador desde el panel tras cobrar fuera) y enlaces de afiliado en fichas.

## 11. Idiomas

Castellano en el lanzamiento. Preparada para añadir **italiano e inglés** en las secciones turísticas (mapa, eventos) antes del verano. *(Decisión propuesta, pendiente de confirmar.)*

## 12. Tecnología (decisión del constructor, propuesta)

Web moderna con buen rendimiento en móvil, base de datos gestionada con plan gratuito, mapa con OpenStreetMap, alojamiento con plan gratuito. Concretar en el plan.

## 13. Calendario objetivo

- **Fase 0 — lo antes posible (finales nov / principios dic 2026):** abrir Instagram y TikTok y publicar una **página "Próximamente"** en formenterahub.com con tres formularios: **"Busco trabajo"** (perfil + CV), **"Busco personal"** (negocio que necesita trabajadores) y **"Tengo un negocio / quiero más clientes"** (negocios que quieren aparecer en el mapa, destacar o publicitarse: nombre, tipo de negocio, contacto, qué les interesa). Así trabajadores y negocios se van apuntando antes del lanzamiento y el fundador tiene una lista de clientes potenciales de publicidad, y esos datos pasan después a la web completa. Incluye política de privacidad y consentimiento para guardar CVs (RGPD). *(Petición del fundador.)*
- **Diciembre 2026:** construcción de la web completa; siembra de contenido.
- **Enero 2027:** lanzamiento; redes en marcha; captación de candidatos; venta del servicio a contactos.
- **Febrero–mayo 2027:** temporada de contratación.
- **Antes de junio 2027:** idiomas para turistas, fichas destacadas y afiliación activas.

## 14. Lo que queda para el constructor

- Elección concreta de stack, base de datos y hosting.
- Fuentes exactas a automatizar y cómo.
- Diseño visual (identidad de marca por definir).
- Campos exactos de cada formulario y filtros de cada listado.
