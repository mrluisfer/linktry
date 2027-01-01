# La azotea: un cartel de madera y ramas de cerezo

Fecha: 2026-12-31. Encargo de Luis, después del alero en todo el edificio. Lo marcado como **(propuesta)** es una decisión
mía que se puede cambiar.

## Intención

Con el tejado de tejas, el neón y la antena ya no tienen sentido. En su lugar, una bienvenida como la de los restaurantes
de Japón: un cartel sencillo y que no ocupe mucho, con el nombre de Luis en japonés, la flor del cerezo (sakura) y la misma
luz que el resto del edificio.

## Qué se va

- El letrero de neón, sus colores al azar y su parpadeo.
- La antena, sus luces, los carteles que se desplegaban y "Hi, I'm Luis.". Para ir a un piso queda el panel de abajo.

## Qué se ve

- **El cartel.** Dos postes bermellón, un tejado como el del edificio pero a la mitad y una tabla con marco negro y cantos de
  bronce. Dice ルイス・アルバレス, a pincel, y debajo Luis Alvarez.
- **(propuesta) Los farolillos.** Rojos y crema, con una letra cada uno: いらっしゃいませ, lo que se oye al entrar en un
  restaurante. En la viga, su traducción: Welcome.
- **Las ramas de cerezo**, una a cada lado, como las plantas de un cartel de tienda. Nacen abajo, detrás del tejado, se
  arquean hacia el cartel y asoman por encima de su tejado. Van siempre detrás: cielo, ramas, caballete y cartel, en ese
  orden. Antes hubo un árbol entero, y después unas ramas que entraban por el borde de la ventana y una colgada arriba:
  Luis las cambió, porque una rama no sale de la nada ni pasa a la vez por delante y por detrás.
- **Cómo crecen.** La madera cambia un poco de dirección en cada nudo, adelgaza cada vez que da una rama y las da por
  turnos, a un lado y al otro. Las flores nacen en la madera joven, con su tallo, y entre ellas se ve la rama.
- **(propuesta)** El sello rojo de la esquina, con el que se firma un pergamino, lleva una flor en vez de más letras.

## La luz

- La sombra de los postes cae sobre el caballete, al lado contrario del sol o la luna, y se inclina más cuanto
  más de lado viene la luz.
- De día el sol da en la madera, en la viga y en las tejas por su lado, y atraviesa el papel de los farolillos. La sombra
  del alero baja por la tabla cuanto más alto está.
- De noche la tabla tiene dos luces: los farolillos, desde abajo, y una escondida bajo el alero. También alumbran el aire,
  los cabrios, la parte de dentro de los postes, las tejas y las ramas que tienen cerca.
- Los farolillos no se encienden de golpe: lo hacen poco a poco según baja el sol, aquí y en la salida de la estación.
- Cada racimo es claro arriba y oscuro abajo, y con el sol bajo los pétalos toman su dorado.
- El sol y la luna salen por detrás de una rama y se ponen por detrás de la otra. Mientras están altos nada los tapa,
  porque entonces pasan la nave y la nube: las ramas van por debajo de su camino, y más abajo si la ventana es baja.

## El viento

- Es el del jardín de abajo (`wind.ts`): dos brisas y una ráfaga, hacia la derecha, y nunca para.
- Cada rama gira donde nace y se lleva todo lo que crece en ella: las finas más y antes que las gruesas. La ráfaga
  llega primero a las de la izquierda. Las puntas recorren entre 20 y 70 píxeles: con menos, parecían quietas.
- Los farolillos cuelgan de su cordón y se van hacia el mismo lado que las ramas.
- Se para con el botón de pausa, fuera de la vista y para quien pide menos movimiento. Sin JavaScript están, quietas.

## Cómo

- El cartel y las ramas son del servidor: SVG y CSS. Solo el viento necesita una escena (`wind.scene.ts`).
- El nombre no es una tipografía: cada trazo es por dónde va la mano y cuánto aprieta (`brush.ts`).
- Las ramas son trazos de pincel con seis racimos dibujados una vez y estampados (`sakura.ts`).
- El viento se calcula una vez, un minuto entero que empalma consigo mismo, y lo mueve la tarjeta gráfica. Con dos
  animaciones a la vez en una pieza, Chrome las mueve él y cada fotograma cuesta cinco veces más: por eso van en cadena.
- En un teléfono el nombre va en dos líneas.
