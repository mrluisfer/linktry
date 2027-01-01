# La estación (B2): un andén, un metro que para y un mapa de línea

- **Fecha:** 2026-12-31
- **Estado:** aprobado por Luis el 2026-12-31, sobre un boceto interactivo

Lo marcado con **(propuesta)** es una decisión de Claude que Luis puede corregir.

## Intención

La estación tenía vagones sin ruedas ni puertas que pasaban sin fin: parecían rectángulos flotando. Ahora es un
lugar que se entiende de un vistazo y con el que se juega, al nivel de la máquina de latas y del club.

**Sería un fracaso si** un enlace se mueve mientras alguien intenta pulsarlo, si hay que buscar una red que no se ve,
o si la sala pesa en la primera carga.

## Enfoques

| Enfoque                                           | A favor                                          | En contra                                    |
| ------------------------------------------------- | ------------------------------------------------ | -------------------------------------------- |
| **El tren para y hay un mapa (elegido por Luis)** | Las ocho redes siempre a la vista, nada se mueve | Más dibujo                                   |
| El mismo tren sin fin, mejor dibujado             | Menos trabajo                                    | Los enlaces siguen escapándose               |
| Una máquina de boletos                            | Clara                                            | Repite la idea de la máquina de latas del 1F |

## Qué se ve y qué hace

- **Lugar:** pared de azulejo, lámparas, el letrero ルイス colgado, un tablero LED, vías, borde amarillo y un metro con
  cabina en cada punta. Un vagón por red, de su color y con su logo.
- **Llegada:** al bajar al B2 el tren entra por la derecha, frena y abre las puertas del vagón que queda en medio. Si la
  sala ya estaba a la vista al cargar, el tren ya está parado.
- **Mapa:** una parada por red. Pulsarla trae su vagón al centro y le da el foco. El vagón es el enlace.
- **Tablero:** dice qué red está en el andén.
- **A mano:** el tren se arrastra con el dedo y siempre se detiene con un vagón centrado.
- **Vida:** de vez en cuando pasa otro tren por la vía del fondo.
- **(propuesta)** En un teléfono la línea es circular, con dos filas, para que cada parada mida al menos 44 px.

## Cómo

- Desplazamiento nativo con `scroll-snap`. Las paradas son enlaces a su vagón (`#wagon-…`), así que el mapa funciona
  sin JavaScript.
- Todo es del servidor. `station.scene.ts` se descarga al acercarse y añade la llegada, el tablero y el viaje suave:
  cero JavaScript más en la primera carga.
- Solo se animan `transform` y `opacity`. El tren del fondo es CSS con la clase `loop`.
- Con movimiento reducido o en pausa, el vagón aparece ya en su sitio.

## Retoques del mismo día, pedidos por Luis

- **Logo dentro del vagón:** ocupa el lugar de la flecha, en su tecla 3D (`Brand` con `badge`), y se descubre al abrirse
  las puertas. La ventana enseña el interior: agarraderas y asiento.
- **Mapa con puntos:** con el logo, cada parada parecía el enlace. Ahora es un punto que trae el vagón.
- **Luz de metro japonés**, según sus fotos: techo de lamas, una línea continua de tubos fríos y oscuridad al fondo. Los
  tubos van por delante de las barras de los carteles, y dos tiemblan de vez en cuando.
- **A mano:** también se arrastra con el ratón, y con Shift cada muesca de la rueda es un vagón. Nadie viaja con las
  puertas abiertas, y los vagones se inclinan un poco al arrancar y al frenar.
- **Solo:** cada 5 s pasa al vagón siguiente. Después del último se va por la izquierda y llega otro por la derecha, con la
  misma animación de siempre. Cada vagón sale del documento en cuanto deja de verse, como las nubes.
- **Tablero con su lado japonés:** la misma noticia en japonés, la vía (B2 es la 2) y los coches del tren, uno por red. En
  un teléfono no cabe, y se queda solo con el inglés.
- **Pegatinas en la pared**, según sus fotos: losetas con plantilla, barriles de sake, tablillas de papel, el 福 chino, una
  rama de ciruelo y el dragón con su perla. Van detrás de todo lo demás, y las bajas se ven enteras con el andén vacío.
- **(propuesta)** Espera si el ratón está sobre el tren o el foco del teclado está en la sala, y 14 s después de que alguien
  lo mueva: un enlace no se escapa de quien va a pulsarlo. Con movimiento reducido no se mueve solo.
