# Prototipo frontend Astro · MONACO

App Astro sólo de frontend para mostrar el sistema de entradas de MONACO al cliente: flujo de compra completo (noche → sección → pago → entrada con QR → puerta) más el panel de administración, con la identidad del diseño ya aprobado.

## Specs

S1 — App en Astro, sólo frontend, sin backend ni Mercado Pago real: «bien pa podemos crear un prototipo, solo en frontend con astro. para mostrar a mi cliente.»

S2 — Nada en la interfaz puede decir prototipo, demo, mockup o "datos de ejemplo": «no menciones que es un prototipo en la pagina, eso lo dire yo». Los importes, noches y órdenes se ven como datos reales.

S3 — Queda un servidor levantado y accesible: «quiero tener algo levantado para que el cliente vea».

S4 — Venta de entradas de una sola disco, con secciones y compra online por Mercado Pago: «Quiero hacer un sistema de ventas de entradas para una discoteca. / De compras online via mercado pago.» El venue es MONACO: «modifica porque la disco se llama MONACO». Modelo vigente del boceto: 4 noches (jueves a domingo), 3 secciones por noche (Básica, VIP, Black), una sección por compra, tope de 6 entradas, cargo por servicio del 6%.

S5 — Camino lineal completo: landing → elegir noche → sección y cantidad → pago → entrada con QR → puerta con validación de un solo uso. La compra termina en una entrada imprimible que la puerta acepta una sola vez.

S6 — Panel de administración con precios y noches: «bien me parece joya, pero ahora falta un panel de administrador no? / donde se vea precios, eventos, etc». Pantallas: tablero operativo, noches y precios, ventas.

S7 — Identidad del diseño aprobado: tokens de `design/system.md`, logo real de `logo-sinfondo.png` (monograma MN + wordmark tipográfico), sin URLs externas ni fuentes remotas: «Mira ahora en el directorio del proyecto hay este png, quiero que este sea el logo que vaya en el disenio».

## Tasks

| ID | Spec | Ruta | Entrega | Commit |
| --- | --- | --- | --- | --- |
| T1 | S1, S7 | inline | Proyecto Astro, tokens, layout y componentes base (lockup, chip, botones) | `chore(app): scaffold astro con identidad monaco` |
| T2 | S4, S5 | inline | Catálogo, órdenes, cargo 6%, check-in de un solo uso, store en localStorage, tests con `node --test` | `feat(domain): catalogo, ordenes y check-in de un solo uso` |
| T3 | S4, S5 | inline | Landing con las 4 noches y pantalla de sección + cantidad | `feat(web): landing y seleccion de seccion` |
| T4 | S5 | inline | Checkout con Mercado Pago simulado y entrada con QR real | `feat(web): checkout y entrada con QR` |
| T5 | S5 | inline | Validador de puerta con estados válida / ya ingresó / no reconocida | `feat(web): validador de puerta` |
| T6 | S6 | inline | Admin: tablero, noches y precios, ventas | `feat(admin): tablero, precios y ventas` |
| T7 | S3 | inline | `astro build` verde, dev server levantado y accesible | `chore(app): build verificado` |

## Log

L1 — «bien pa podemos crear un prototipo, solo en frontend con astro. para mostrar a mi cliente. / no menciones que es un prototipo en la pagina, eso lo dire yo, pero quiero tener algo levantado para que el cliente vea»

L2 — Alcance decidido por el agente y sujeto a corrección: se implementan las 9 pantallas ya diseñadas (6 de compra/puerta + 3 de admin) con datos semilla que coinciden con los artboards, estado en localStorage y QR escaneable que abre la entrada real. El único cambio de alcance respecto del boceto es una pantalla de checkout propia, porque el flujo de pago no estaba dibujado.

L3 — El diseño aprobado vive en `design/entradas-simple/` y `design/admin-monaco/`, con `design/system.md` como fuente de tokens. Los artboards son la referencia de estructura y copy; la app los reproduce sin inventar secciones nuevas.

L4 — Datos semilla fijados con el cliente en el boceto: precios de referencia $12.000 / $22.000 / $34.000 (sábado $14.000 / $26.000 / $38.000), cargo 6%, tope 6 por compra, cupos 320 / 120 / 60 por noche.
