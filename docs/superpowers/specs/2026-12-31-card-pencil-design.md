# La tarjeta se mueve y se dibuja

- **Fecha:** 2026-12-31
- **Estado:** aprobado por Luis el 2026-12-31

Lo marcado con **(propuesta)** es una decisión de Claude que Luis puede corregir.

## Intención

La tarjeta de LinkedIn se voltea muy bien, pero el cuarto invita a hacer más. Ahora también se mueve, y un lápiz deja
dibujar en ella, como en el Paint de siempre: sencillo y fluido.

**Sería un fracaso si** el volteo cambia, si la línea no cae bajo la punta, si al dibujar se abre LinkedIn o si en el
celular la tarjeta atrapa a quien solo quería bajar por la página.

## Enfoques

| Enfoque                                                | A favor                                       | En contra                                |
| ------------------------------------------------------ | --------------------------------------------- | ---------------------------------------- |
| **Trazos en SVG (elegido)**                            | Nítidos, giran con la cara, se borran enteros | Un garabato muy largo hay que partirlo   |
| `canvas`                                               | Borrador por píxel, como Paint                | Las reglas solo lo permiten en el jardín |
| Una librería de dibujo                                 | Trazo con presión                             | Peso de más para un lápiz                |
| **El clic siempre voltea (elegido)**                   | Una sola regla, con lápiz o sin él            | No hay puntos sueltos                    |
| Con el lápiz, el clic pinta un punto y un botón voltea | Hay puntos                                    | El mismo gesto hace dos cosas            |

## Qué se ve y qué hace

- **Clic o toque:** voltea la tarjeta, igual que antes, también con el lápiz en la mano.
- **Arrastrar sin lápiz:** la mueve. Se queda donde la dejan, con un cuarto siempre a la vista, como las fotos. Con el
  dedo, deslizar mueve la página; para levantar la tarjeta se espera un momento.
- **Lápiz:** un botón lo saca y lo guarda. Con él aparecen tres colores (tinta, coral y rosa) y un borrador. Arrastrar
  dibuja y la tarjeta se queda plana.
- **Borrador:** quita entero el trazo por el que pasa.
- **Dos caras:** cada una guarda su dibujo, que viaja y gira con la tarjeta. Al recargar se borra.
- **Enlace:** LinkedIn se abre solo desde su título. El resto del cuarto deja de ser un enlace.
- **Texto:** "Turn it over, move it, draw on it."
- **Lugar de las herramientas:** en fila sobre el título; en el celular, en columna a la derecha.

## Cómo

- **(propuesta)** La tarjeta pasa por encima del título, que está pintado en la pared, y las herramientas quedan por
  encima de ella. Con el teclado, el enlace enfocado sube al frente.
- **(propuesta)** Un dibujo se mide desde el centro de la tarjeta, en centésimas de su ancho: así sobrevive a un cambio
  de tamaño.
- **(propuesta)** Sin JavaScript el lápiz no aparece.

## Qué no cambia

El volteo y sus números, el resto de los cuartos, el presupuesto de 220 KB y los archivos del cielo, que otra sesión está
editando.
