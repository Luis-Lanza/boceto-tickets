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
| T1 | S1, S7 | inline | Proyecto Astro, tokens, layout y componentes base (lockup, chip, botones) | `c32ac55` |
| T2 | S4, S5 | inline | Catálogo, órdenes, cargo 6%, check-in de un solo uso, store en localStorage, tests con `node --test` | `c32ac55` |
| T3 | S4, S5 | delegado | Landing con las 4 noches y pantalla de sección + cantidad | `d54b0c1` |
| T4 | S5 | delegado | Checkout con Mercado Pago y entrada con QR real | `d54b0c1` |
| T5 | S5 | delegado | Validador de puerta con estados válida / ya ingresó / no reconocida | `d54b0c1` |
| T6 | S6 | delegado | Admin: tablero, noches y precios, ventas | `d7b4fcc` |
| T7 | S3 | inline | `astro build` verde, dev server levantado y accesible | verificado, sin commit propio |

## Log

L1 — «bien pa podemos crear un prototipo, solo en frontend con astro. para mostrar a mi cliente. / no menciones que es un prototipo en la pagina, eso lo dire yo, pero quiero tener algo levantado para que el cliente vea»

L2 — Alcance decidido por el agente y sujeto a corrección: se implementan las 9 pantallas ya diseñadas (6 de compra/puerta + 3 de admin) con datos semilla que coinciden con los artboards, estado en localStorage y QR escaneable que abre la entrada real. El único cambio de alcance respecto del boceto es una pantalla de checkout propia, porque el flujo de pago no estaba dibujado.

L3 — El diseño aprobado vive en `design/entradas-simple/` y `design/admin-monaco/`, con `design/system.md` como fuente de tokens. Los artboards son la referencia de estructura y copy; la app los reproduce sin inventar secciones nuevas.

L4 — Datos semilla fijados con el cliente en el boceto: precios de referencia $12.000 / $22.000 / $34.000 (sábado $14.000 / $26.000 / $38.000), cargo 6%, tope 6 por compra, cupos 320 / 120 / 60 por noche.

L5 — Cierre con evidencia: `astro build` genera 8 rutas y `node --test test/` da 10/10. Verificación end-to-end en Chromium por CDP sobre el server de desarrollo: comprar 2 VIP elige sección y cantidad y muestra $46.640; el checkout crea la orden aprobada y navega a `/entrada/?o=MN-8033` con QR; la puerta acepta un segundo ticket de la noche activa (sábado) como «Entrada válida» y el mismo código por segunda vez responde «Ya ingresó · PRIMER INGRESO 19:20»; el admin muestra la compradora y el token en Ventas y el tablero pasa de 425 a 426 vendidas.

L6 — Decisión: las órdenes sembradas se atan a la noche en curso y no a un día fijo del calendario, porque si la demo corre un sábado el panel de Ventas arrancaba vacío. Los totales por noche del boceto se mantienen exactos porque `soldBase` descuenta lo sembrado.

L7 — El servidor de desarrollo queda en el puerto 4455, porque el 4321 ya lo ocupa otro proyecto de la máquina. El estado de la demo vive en `localStorage` del navegador (`monaco.catalog.v1`).
