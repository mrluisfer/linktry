# Linktry: ルイスビル, el edificio de Luis

- **Fecha:** 2026-12-29
- **Estado:** concepto aprobado por Luis el 2026-12-29. Dominio: se usa el propuesto en la sección 7 mientras Luis no indique otro
- **Prototipo:** `.superpowers/brainstorm/8863-1798606063/content/building-v1.html` (local, desechable, fuera de git)

Lo marcado con **(propuesta)** es una decisión de Claude que Luis puede corregir. Lo demás viene de lo que Luis pidió.

## 1. Intención

Un lugar personal en la web, propio y fuera de serie. Toma de Bento.me la interactividad y la idea de piezas, pero no es "título, nombre, profesión, descripción" ni una cuadrícula de links. Moderno, urbano, extrovertido, con detalles japoneses y glass discreto, y aun así profesional.

**(propuesta)** El objetivo es que quien llegue recuerde a Luis y termine en uno de sus proyectos o redes. Ante la duda, gana la opción que deja más claro a dónde lleva cada cosa.

## 2. Concepto

**(propuesta)** En Tokio hay edificios angostos donde cada piso es un negocio distinto (雑居ビル). El sitio es uno de esos edificios y Luis es el inquilino de todos los pisos. Cada piso es una parte de él, y se recorre en elevador.

Por qué tiene sentido y no es solo decoración:

- **La cuadrícula son las ventanas.** El bento deja de ser un estilo y pasa a ser la fachada.
- **El detalle japonés viene del lugar**, no de adornos: guía de pisos, letreros, máquina expendedora, cafetería, tarjeta de presentación, estación.
- **El glass tiene razón de ser:** puertas del elevador, tablero de botones, ventanas.
- **Crece solo:** algo nuevo en la vida de Luis es un cuarto nuevo o un piso nuevo.

**Referencias:** de Kasbu, las piezas que flotan y se ensamblan; de Portrait, los objetos con materia; de Tile Drop, que el tema sea algo con lo que se juega; de las imágenes, color plano, formas grandes, letreros retro y mucha variedad. Son inspiración, no se copia ninguna.

## 3. Objetivos, límites y lo que sería un fracaso

**Objetivos**

- Cada cuarto tiene una escena viva y una interacción propia ligada a su contenido.
- Funciona bien en móvil, tablet y escritorio, con respuesta visual en todo y vibración donde se pueda.
- Contenido fácil de actualizar en un solo lugar y consumible desde el portafolio.
- SEO sólido y gran rendimiento.
- Base que pueda crecer: API, SSR y base de datos cuando haga falta.

**Fuera de esta versión**

- Base de datos, contador de visitas, libro de visitas, formularios.
- Panel para editar contenido desde el navegador.
- Versión en varios idiomas.
- Cambios en el código del portafolio. Aquí solo se deja lista la API.

**Sería un fracaso si**

- Parece plantilla, o copia de una de las referencias.
- Alguien con prisa no encuentra un link en menos de 10 segundos.
- La animación estorba para leer, hacer scroll o tocar.
- Lo japonés se vuelve disfraz: nada de flores de cerezo, torii ni texto sin sentido.
- Se ve increíble y carga lento.

## 4. Enfoques considerados

| Enfoque                        | A favor                                                                                                                    | En contra                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **Next.js (elegido por Luis)** | Comparte piezas con el portafolio, que usa React, Motion y Tailwind. Motion funciona completo. Más assets de la comunidad. | Más JavaScript base. Se rehace casi todo lo actual.                                    |
| Seguir en SvelteKit            | Más ligero, ya actualizado, también da SSR, API y SEO en Vercel.                                                           | No comparte componentes con el portafolio. Motion pierde sus animaciones de reacomodo. |

Sobre la forma, se descartó un bento con tres looks distintos: cambiaba la pintura, pero seguía siendo un tablero de tarjetas.

## 5. Experiencia

### 5.1 Recorrido

Una sola página que se recorre hacia abajo, del techo al sótano.

- **Elevador.** En tablet y escritorio, un ducto a la izquierda con una cabina que acompaña el scroll. Luis va dentro. Las puertas de vidrio se cierran al moverse y se abren al detenerse; un letrero LED marca piso y dirección.
- **Tablero.** Barra flotante de vidrio con un botón por piso, día/noche y pausa. En móvil reemplaza al ducto.
- **Guía de pisos (フロアガイド).** En la primera pantalla: foto, saludo y lista real de links a cada piso. Es la salida rápida para quien tiene prisa.
- **Día y noche.** El cielo sigue la hora de México y se puede cambiar a mano. Es el tema claro y oscuro del sitio; la elección manual se recuerda y no hay parpadeo al cargar.

### 5.2 Pisos y cuartos

**(propuesta)**

| Piso                   | Cuarto              | Qué pasa                                                                                        | A dónde lleva                 |
| ---------------------- | ------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------- |
| **Techo**              | Letrero             | El nombre en tableros que caen y rebotan; cada letra salta al tocarla. Avión, nubes, sol o luna | Es el `h1`                    |
| **4F Studio 仕事場**   | Escritorio          | Terminal escribiendo; un gato que maúlla (ニャー) al tocarlo                                    | Config de Neovim              |
|                        | Edificio vecino     | Las contribuciones de GitHub son ventanas encendidas                                            | GitHub                        |
|                        | Persianas           | Se abren y revelan el portafolio                                                                | Portafolio                    |
|                        | Figma               | Un cursor "Luis" ajusta una figura                                                              | Figma                         |
|                        | LeetCode            | Barras que se ordenan solas                                                                     | LeetCode                      |
| **3F Arcade ゲーセン** | La Reta             | Cancha jugable: se lanza el balón y hay que vencer al portero                                   | La Reta                       |
|                        | Televisión          | El logo rebota como protector de pantalla                                                       | Twitch                        |
|                        | Segunda pantalla    | Video destacado; el reproductor carga solo al tocar                                             | YouTube                       |
| **2F Café 喫茶店**     | Cafetera            | El café se mece y suelta vapor                                                                  | Correo, con botón para copiar |
|                        | Barco               | La frase de Luis; el barco zarpa al pasar el cursor                                             | Sin link                      |
|                        | Tarjeta (名刺)      | Tarjeta de presentación que se voltea                                                           | LinkedIn                      |
| **1F Shop 売店**       | Máquina expendedora | Cada proyecto es una lata; al elegirla cae y su proyecto aparece al lado                        | Los 6 proyectos               |
| **B1 Live house**      | Escenario           | Luces, disco girando y público saltando                                                         | Playlist de Spotify           |
|                        | Fotos               | Pila de fotos de conciertos que se pasan con el dedo                                            | Instagram                     |
| **B2 Station 駅**      | Tren                | Cada vagón es una red; se detiene al pasar el cursor o enfocar                                  | Todas las redes               |

Reglas:

- Cada piso tiene una composición propia por tamaño de pantalla: 1 columna en móvil (piezas chicas en pares) y 12 columnas desde 780 px. No hay filtros ni acomodo automático, así que no quedan huecos.
- Toda interacción tiene alternativa simple: el balón se patea con un toque o Enter, las fotos avanzan con un botón, el tren se puede recorrer con teclado.
- El destino de cada cuarto siempre es un link real y visible, nunca escondido detrás del juego.
- Los links externos abren en pestaña nueva.

### 5.3 Movimiento y respuesta

- **GSAP:** entrada, elevador, máquina expendedora, ciclos continuos.
- **Motion:** gestos (presionar, arrastrar, voltear, pasar fotos) y transiciones de componentes. Un mismo elemento nunca lo animan las dos.
- Elementos HTML y SVG reales, sin canvas. Se animan `transform`, `opacity` y `clip-path`.
- Los ciclos se pausan fuera de pantalla, con la pestaña oculta y con el **botón de pausa**, cuya elección se recuerda. Lo exige la accesibilidad para movimiento de más de 5 segundos.
- Con `prefers-reduced-motion` el sitio arranca en pausa y sin entrada.
- El contenido es visible sin JavaScript, y la entrada no retrasa el nombre ni la guía.
- **Vibración** corta al presionar, en Android con Chrome o similares. Safari de iPhone y Firefox no la permiten desde la web: ahí el feedback es visual.
- Sin sonido en esta versión.

### 5.4 Estética

- **Color plano y saturado:** coral `#ff5c39`, uva `#5b46d6`, mostaza `#ffc13d`, verde azulado `#1f8a7d`, rosa `#ff9ad0`, lima `#c6f135`, crema `#fff1d9` y tinta `#1b1626`.
- **Tipografía:** Dela Gothic One para letreros, Zen Kaku Gothic New para texto, DotGothic16 para pantallas LED. Las tres son japonesas, con licencia abierta. Solo se cargan los caracteres usados.
- Esquinas muy redondeadas, botones píldora, ilustración SVG propia de formas grandes y simples.
- **Glass** solo en tablero, guía, puertas y etiquetas sobre fotos, con el tinte necesario para leer encima. Sin soporte de `backdrop-filter`, fondo casi opaco.
- Todo texto japonés es correcto, acompaña a uno en inglés y lleva `lang="ja"`.
- Los textos van en inglés con voz cercana. La frase de Spotify se queda en español, porque es de Luis.
- Assets propios o con licencia libre, con su origen en `CREDITS.md`.

## 6. Contenido y datos

**(propuesta)**

- Un solo archivo tipado, `content/site.ts`: perfil, redes, proyectos, fotos y pisos (qué cuartos tiene cada uno y en qué orden).
- Agregar un proyecto, una red o una foto es editar ese archivo: aparece una lata, un vagón o una foto más. La máquina acepta hasta 9 latas. Un cuarto con escena nueva sí requiere un componente.
- Se valida al compilar: si falta un campo o una imagen, el build falla con un mensaje claro.
- `GET /api/profile` publica en JSON: versión del formato, perfil, todas las redes, proyectos y números de GitHub, con URLs absolutas para imágenes. Solo lectura, con caché y abierta a otros dominios. No incluye nada del edificio. Los proyectos aceptan campos opcionales (tecnologías, año, descripción larga) para cuando el portafolio los necesite.
- **Datos en vivo** de GitHub (seguidores, estrellas del repo, contribuciones): se piden en el servidor y se refrescan cada hora. Si fallan, se usa el valor guardado. Hoy los pide el navegador de cada visitante. Fuentes actuales: API pública de GitHub y `github-contributions-api.jogruber.de`. `GITHUB_TOKEN` es opcional.
- Las estrellas del repo van en el pie, junto al link al código. Instagram, LinkedIn y Spotify siguen con números a mano.
- **Base de datos:** entra cuando haya algo que guardar de los visitantes. La primera opción sería Postgres del Marketplace de Vercel.

## 7. SEO

- HTML estático, refrescado cada hora junto con los datos de GitHub. Todos los proyectos y redes están en el HTML, también los que la máquina no muestra al inicio.
- Título, descripción, Open Graph, X card, JSON-LD (`ProfilePage` y `Person` con `sameAs`), `sitemap.xml`, `robots.txt`, manifest e íconos.
- Imagen para compartir con el edificio y el nombre.
- **Corrección:** el sitio publicado en `linktree-mrluisfer.vercel.app` declara como oficial a `bento-mrluisfer.vercel.app`, que es otro proyecto. La URL oficial será una sola constante. Mientras Luis no diga otra cosa, `https://linktree-mrluisfer.vercel.app`.

## 8. Calidad

- **Rendimiento en móvil:** LCP menor a 2.5 s, CLS menor a 0.1, INP menor a 200 ms. Lighthouse de 90 o más en Performance y 95 o más en Accesibilidad, Buenas prácticas y SEO.
- **JavaScript inicial:** máximo 220 KB comprimidos. Componentes de servidor por defecto; el código de cada escena carga cuando su piso se acerca.
- **Navegadores:** dos últimas versiones de Safari (macOS e iOS), Chrome, Firefox y Edge.
- **Accesibilidad:** WCAG 2.2 AA, foco visible, todo operable con teclado. Botones de 44 px; en móvil los del tablero pueden bajar a 38 px de ancho para que quepan todos los pisos.
- **Pruebas:** tipos, lint, build, prueba del esquema de contenido y de la API, y una pasada con Playwright en 390, 820 y 1440 px, de día y de noche, con y sin reducción de movimiento.

## 9. Técnica

- Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind CSS 4, GSAP con `@gsap/react`, Motion. Node 26 y npm.
- TypeScript se queda en 6.x mientras `typescript-eslint` no soporte la 7.
- Mismo repositorio, rama `redesign/next-bento`. Next.js reemplaza a SvelteKit; el código anterior queda en el historial.
- Se conservan las imágenes de `static/` (pasan a `public/`) y los datos de `src/lib/data/`.
- Se actualizan `README.md`, `CLAUDE.md` y `AGENTS.md`, incluidas las reglas de Svelte que dejan de aplicar.
- `vercel.json` declara Next.js como framework para que el proyecto existente en Vercel compile bien. Publicar en producción lo decide Luis.
- El prototipo es desechable: sirve de guía visual, no de base de código.

## 10. A criterio de quien lo construya

- Curvas, duraciones y rebotes exactos.
- Estructura de carpetas y nombres de componentes.
- Dibujo final de cada SVG, dentro de esta estética.
- Orden de construcción, siempre que cada piso quede terminado antes de pasar al siguiente.
