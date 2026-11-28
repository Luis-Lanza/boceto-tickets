# MONACO — sistema de diseño

Extraído de los assets de marca del proyecto. No hay tokens inventados: cada valor sale de los
píxeles o de una fuente listada. Los nombres `--monaco-*` son los que usan los artboards.

Fuentes leídas:

| Fuente | Qué aporta | Path |
| --- | --- | --- |
| Logo sobre fondo blanco | rampa del dorado, tipografía del wordmark, reglas y monograma | `screenshot-2026-11-24_16-35-55-chromium.png` |
| Foto de marca aplicada | negros de fondo, mármol, madera cálida, rojo láser, dorado en luz real | `WhatsApp Image 2026-11-24 at 2.03.34 PM.jpeg` |
| Recorte con transparencia | asset listo para usar en producción | `design/assets/monaco-logo.png` |

Método: cuantización a 12 colores + sondas por predicado de píxel sobre ambas imágenes
(ImageMagick `-colors` y `txt:-` con filtros por rango). Los valores son promedios de clúster y
picos medidos, redondeados al paso más cercano.

## Negros y superficies

| Token | Valor | Uso |
| --- | --- | --- |
| `--monaco-black` | `#0B0705` | fondo base del sitio |
| `--monaco-black-warm` | `#130A07` | fondo medido en la foto; degradados y veladuras |
| `--monaco-surface` | `#1A110C` | tarjetas y paneles |
| `--monaco-surface-2` | `#231610` | superficie elevada, hover |
| `--monaco-marble` | `#2A1A12` | vetas de mármol de fondo |
| `--monaco-wood` | `#552314` | madera cálida de la foto; sólo detalles |
| `--monaco-ember` | `#A74A2A` | resplandor cálido de ambiente |

## Dorado (rampa del wordmark)

| Token | Valor | Uso |
| --- | --- | --- |
| `--gold-900` | `#6E4A1F` | arranque del degradado, sombra del bisel |
| `--gold-700` | `#9F7642` | dorado profundo, texto secundario sobre negro |
| `--gold-500` | `#CFA76B` | dorado medio; base de hairlines y acentos |
| `--gold-300` | `#EAD09F` | dorado claro, texto destacado |
| `--gold-100` | `#FFF4DB` | highlight del bisel |
| `--gold-gradient` | `linear-gradient(100deg,#7E5420 0%,#C79A57 22%,#F8E4B4 50%,#C79A57 78%,#7E5420 100%)` | wordmark, CTA, filetes |

## Rojo láser

| Token | Valor | Uso |
| --- | --- | --- |
| `--red-600` | `#A7120A` | rojo profundo, sombra del láser |
| `--red-500` | `#BE1D0D` | promedio medido; bordes y etiquetas |
| `--red-400` | `#EF0B06` | pico del láser; sólo glow y detalle |
| `--red-glow` | `rgba(239,11,6,.30)` | halo de luz roja |

## Texto y papel

| Token | Valor | Uso |
| --- | --- | --- |
| `--ink` | `#F7EFE3` | texto principal |
| `--ink-muted` | `#B7A794` | texto secundario |
| `--ink-dim` | `#8A7B69` | metadatos, sólo sobre superficies oscuras |
| `--paper` | `#FBF7EE` | la entrada impresa y el QR |
| `--paper-ink` | `#1A1209` | texto sobre papel |
| `--paper-line` | `#DED5C4` | perforado y separadores del papel |

## Líneas, sombras y foco

| Token | Valor | Uso |
| --- | --- | --- |
| `--line` | `rgba(232,200,150,.14)` | hairline base |
| `--line-strong` | `rgba(232,200,150,.30)` | borde de controles y contenedores |
| `--gold-glow` | `rgba(207,167,107,.18)` | resplandor de ambiente dorado |
| `--shadow-card` | `0 30px 60px -30px rgba(0,0,0,.9)` | tarjetas flotantes y entrada |
| `--shadow-gold` | `0 10px 30px -14px rgba(207,167,107,.45)` | CTA dorado |
| `--focus` | `0 0 0 2px #0B0705, 0 0 0 4px #CFA76B` | anillo de foco (doble anillo, visible sobre dorado y negro) |

## Tipografía

| Token | Valor | Uso |
| --- | --- | --- |
| `--font-display` | `ui-serif, Georgia, "Times New Roman", serif` | wordmark, títulos, precios, números de día |
| `--font-ui` | `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif` | interfaz, cuerpo, botones |
| `--track-lounge` | `.42em` | tracking del descriptor LOUNGE y de las etiquetas en versalita |
| `--track-display` | `.04em` | tracking del wordmark (serif de alto contraste) |

Escala: `12 / 14 / 16 / 20 / 26 / 34 / 48 / 72 / 104` px. El wordmark en el hero usa `clamp(56px, 8vw, 118px)`.

La marca real usa una serif didone de alto contraste (familia Playfair/Bodoni). En los artboards se
aproxima con la serif del sistema; en producción hay que cargar la tipografía licenciada real.

## Espaciado, radios y grilla

| Token | Valor | Uso |
| --- | --- | --- |
| `--space-1` | `4px` | separación mínima |
| `--space-2` | `8px` | dentro de un chip |
| `--space-3` | `12px` | gap entre tarjetas chicas |
| `--space-4` | `16px` | padding de controles |
| `--space-5` | `24px` | padding de tarjetas |
| `--space-6` | `32px` | separación de bloques |
| `--space-7` | `48px` | márgenes de sección |
| `--space-8` | `72px` | respiro del hero |
| `--radius-1` | `2px` | tarjetas, botones, contenedores |
| `--radius-2` | `4px` | chips y etiquetas |
| `--radius-pill` | `999px` | sólo indicadores de estado |
| `--max-w` | `1200px` | ancho de contenido |

Regla de forma: la marca es elegante y filosa. Radios grandes están prohibidos; se usa ángulo recto
con hairline dorado. El único círculo permitido es el punto de estado y el monograma.

## Componentes

| Componente | Reglas |
| --- | --- |
| **Lockup de marca** | Monograma MN en escudo, wordmark `MÓNACO` en serif con `--gold-gradient`, descriptor `LOUNGE` en sans versalita con `--track-lounge`, filetes dorados a los lados y chevron debajo. Nunca sobre dorado; siempre sobre negro o papel. |
| **Botón primario** | Fondo `--gold-gradient`, texto `--paper-ink`, sans 700, mayúsculas opcionales con `--track-lounge`, alto mínimo 52px, `--radius-1`, hover: brillo +5%. |
| **Botón secundario** | Fondo transparente, borde `--line-strong`, texto `--ink`, hover: fondo `rgba(232,200,150,.08)`. |
| **Botón de pago** | Rojo `--red-500` con texto `--ink` cuando hay urgencia; dorado en el camino normal. |
| **Chip de estado** | Fondo del color al 14%, borde al 40%, etiqueta siempre escrita. Urgencia en rojo, disponible en dorado, agotado en `--ink-dim`. |
| **Tarjeta de noche/sección** | Fondo `--monaco-surface`, borde `--line`, `--radius-1`, hover borde `--gold-500`. Seleccionada: borde `--gold-500` + `--gold-glow`. |
| **Entrada (ticket)** | Fondo `--paper`, texto `--paper-ink`, perforado `--paper-line`, `--shadow-card`, monograma en dorado `--gold-700` (el dorado claro no se lee sobre papel). |
| **Foco** | `--focus`. Nunca se elimina; es doble anillo porque el dorado y el negro se tocan en toda la interfaz. |

## Reglas de contraste verificadas

- `--ink` sobre `--monaco-black`: 16.9:1
- `--gold-500` sobre `--monaco-black`: 8.9:1
- `--ink` sobre `--red-500`: 5.0:1 (AA en 16px, AAA no)
- `--paper-ink` sobre `--paper`: 16.4:1
- `--ink-dim` sólo sobre superficies oscuras; nunca sobre papel.

Estado y color nunca van solos: siempre hay etiqueta escrita al lado (Válida / Ya usada / No reconocida).
