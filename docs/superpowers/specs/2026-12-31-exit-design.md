# La salida: el edificio llega al jardín por una boca de metro

- **Fecha:** 2026-12-31
- **Estado:** enfoque elegido por Luis el 2026-12-31, sobre tres bocetos y con sus fotos de referencia

Lo marcado con **(propuesta)** es una decisión de Claude que Luis puede corregir.

## Intención

El edificio acababa en un rectángulo redondeado que flotaba, con el texto suelto debajo y los girasoles naciendo más
abajo sin tocar nada. Ahora la línea termina: quien ha bajado todos los pisos sale de la estación al jardín. No es una
despedida. Es la llegada a la última parada, y desde ahí se puede seguir hasta el código o los créditos.

**Sería un fracaso si** parece la puerta de una casa, si los adornos japoneses están puestos al azar, si algo cambia en los
girasoles o si una flor tapa el texto.

## Enfoques

| Enfoque                                                 | A favor                                         | En contra                              |
| ------------------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| **La salida de la estación (elegido por Luis)**         | Explica por qué hay un jardín después del metro | Más dibujo                             |
| Un andén al aire libre, con el letrero entre las flores | "Last stop" es el nombre de la parada           | El edificio sigue acabando en un corte |
| Una colina sobre la que se asienta el edificio          | La más simple                                   | No tiene que ver con la estación       |

## Qué se ve

Todo lo japonés es una pieza que una salida de verdad lleva, no un dibujo sobre la pared:

- **Alero de teja**, como en las bocas antiguas. Cierra el edificio por abajo y empieza la fachada.
- **Arcos de hormigón** que se alejan uno dentro de otro, como en la estación de Uji, hasta la luz del andén.
- **Escalera ancha** con el borde de cada peldaño marcado, franja amarilla arriba y pasamanos bermellón con remates de
  bronce, como los de los puentes de Kioto.
- **(propuesta) Torniquetes** al final de la escalera, a contraluz y con su flecha verde. Son lo que dice que eso es un metro
  y no la puerta de un edificio.
- **Letrero ámbar con tapas negras**, colgado del alero. En medio, 終点 y el texto de siempre. A cada lado, una salida
  numerada con su flecha: la 1 lleva al código y la 2, a los créditos.
- **(propuesta)** Cada estación de Japón tiene su emblema. El de esta es un girasol: va en el letrero y en los dos farolillos,
  como un escudo de familia. Así los girasoles son el nombre de la parada.
- **Los girasoles no cambian.** Crecen delante de la fachada, y el letrero queda por encima del más alto.

## Cómo

- Todo es del servidor: SVG y CSS. Solo el viento de los farolillos necesita una escena, la misma del tejado
  (`wind.scene.ts`): cada uno se mece desde el alero y otra vez desde el final de su cordón, a la vez que los girasoles
  y hacia el mismo lado. Su sombra va con él. Sin JavaScript, o con menos movimiento, están quietos.
- `exit.ts` es el dibujo como números. Hay dos bocas, una ancha y otra para teléfonos, y CSS enseña la que cabe.
- El dibujo se apoya en la hierba. En una ventana muy alta crece la pared, no la escalera.
- La fachada toma `--wall`, así que la luz del cielo le llega sola. El interior está encendido y no cambia, como los cuartos.

## La luz

Luis pidió después que la luz diera la profundidad, sin volver realistas los objetos: las piezas parecían encimadas. Ahora
cada una responde a tres luces:

- **El andén**, al fondo. Los arcos quedan a contraluz con el canto encendido, cada uno deja en sombra el tramo que tiene
  delante, y los torniquetes tiran la suya por la escalera. El color va de cálido a frío al acercarse a la calle.
- **El cielo**, la misma luz del resto del edificio. La sombra del alero, del letrero y de los farolillos cae al lado
  contrario del sol o la luna, y el canto del arco que los mira se ilumina.
- **Los farolillos y el letrero**, de noche. Tiñen la pared y el arco que tienen cerca.

## El alero, en todo el edificio

Con siete fotos de tejados de Asia como referencia, Luis pidió llevar el alero y el concreto a cada separación de piso y al
inicio del edificio, con más profundidad y detalle. Se quedan como estaban la letra, el símbolo y el texto de cada piso, y
los cuartos.

- De arriba abajo: caballete, hileras de teja redonda sobre teja curva, el sello que cierra cada hilera, la teja que gotea,
  la tabla roja y dos filas de canes que se pierden en la oscuridad.
- Las esquinas suben como un ala. Solo se ven donde hay cielo a los lados, desde 1224 px de ancho. Hasta 1379 px el
  edificio pierde unas columnas de teja para dejarles sitio.
- **(propuesta)** La campana de las esquinas solo está al inicio y al final del edificio.
- Es una sola columna dibujada que se repite, sin animación y sin JavaScript.
