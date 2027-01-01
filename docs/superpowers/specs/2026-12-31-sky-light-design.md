# La luz del cielo: el sol y la luna van con la hora

- **Fecha:** 2026-12-31
- **Estado:** aprobado por Luis el 2026-12-31

Lo marcado con **(propuesta)** es una decisión de Claude que Luis puede corregir.

## Intención

El sol convence: se siente lejano y brillante. La luna parece una imagen pegada que no convive con el cielo. Además, los
dos cuelgan siempre del mismo punto. Ahora la hora del visitante decide dónde está el astro, y su luz tiñe el cielo y el
edificio.

**Sería un fracaso si** la luna sigue pareciendo una calcomanía, si el astro queda tapado por el letrero, si la luz da
saltos o si un texto deja de leerse a alguna hora.

## Enfoques

| Enfoque                                                 | A favor                              | En contra                                     |
| ------------------------------------------------------- | ------------------------------------ | --------------------------------------------- |
| **La luz sale de la hora, de forma continua (elegido)** | Cada hora es distinta, sin saltos    | Hay que cuidar el contraste a todas horas     |
| Cuatro momentos fijos: amanecer, día, atardecer y noche | Más simple                           | La luz salta de uno a otro                    |
| **Luna pintada por nosotros, como las nubes (elegido)** | Mismo dibujo que el resto, pesa poco | Hay que escribir quien la pinta               |
| Una foto real de la luna                                | Mucho detalle                        | Choca con el dibujo y sigue pareciendo pegada |

## Qué se ve y qué hace

- **La hora manda en el lugar; el tema, en el astro.** Con tema oscuro a mediodía, la luna está donde estaría el sol. Con
  tema claro a medianoche, el sol está donde estaría la luna. Vale para los cuatro temas y no hay opción para apagarlo.
- **Recorrido:** sale por la izquierda, culmina arriba y se mete por la derecha. El arco del día va de 6:00 a 19:00 y el de
  la noche, de 19:00 a 6:00. El letrero taparía el amanecer, así que el astro asoma por encima de él.
- **Luna:** pintada con volumen. Su sombra toma el color del cielo, su borde se funde con el halo y las estrellas cercanas
  se apagan. Baja se ve grande y ámbar; alta, pequeña y plateada. Se inclina al avanzar. Siempre está llena, porque la nave
  se recorta contra ella.
- **Luz:** amanecer rosado, mediodía limpio y atardecer dorado, con su versión nocturna. Cambia en el cielo, las nubes, la
  ciudad, la fachada y el letrero, y las sombras caen al lado contrario. Los cuartos conservan sus colores.
- **Sorpresas:** la nave y la nube de la suerte esperan a que el astro se vea completo.
- **Para revisarlo:** en desarrollo, `/?hour=7` abre el sitio a esa hora. Acepta decimales.

## Cómo

- La hora se convierte en unos pocos números en `<html>`. El script de arranque los escribe antes de pintar y
  `followSky()` los actualiza cada minuto: no hay animación constante.
- Los colores siguen en `globals.css`. Cada cielo dice sus colores con el astro alto, al salir y al ponerse, y CSS mezcla
  entre ellos.
- `scripts/moon.ts` pinta la luna como `scripts/clouds.ts` pinta las nubes: solo forma y luz. El color lo pone el cielo.
- Sin JavaScript se ve el mediodía, como hoy.
- **(propuesta)** El amanecer y el atardecer siguen fijos a las 6:00 y 19:00: el sitio no pide la ubicación.
- **(propuesta)** El taller también deja elegir la hora.

## Qué no cambia

Los temas y su menú, los colores de los cuartos, el presupuesto de 220 KB y la regla de animar solo `transform`, `opacity`
y `clip-path`.
