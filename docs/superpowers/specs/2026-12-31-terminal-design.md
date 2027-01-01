# El cuarto de Neovim es una terminal

- **Fecha:** 2026-12-31
- **Estado:** aprobado por Luis el 2026-12-31, con una maqueta

Lo marcado con **(propuesta)** es una decisión de Claude que Luis vio en la maqueta y aprobó.

## Intención

La terminal parecía una pantallita pegada sobre morado. Ahora todo el cuarto es la ventana de una terminal de verdad, con
los botones del sistema de quien la visita.

**Sería un fracaso si** se ve como una caja morada más, si los botones no se portan como los de verdad, si el gato tapa lo
que se escribe o si cambia algo fuera de este cuarto.

## Enfoques

| Enfoque                                                | A favor                                 | En contra                                                  |
| ------------------------------------------------------ | --------------------------------------- | ---------------------------------------------------------- |
| **La barra reconoce el sistema al llegar (elegido)**   | Todo queda dentro del cuarto            | En una Mac los botones cambian de lado al cargar la página |
| El script que corre antes de pintar escribe el sistema | Ni un instante con los botones del otro | Otra sesión está editando ese archivo                      |
| El servidor lee el navegador                           | Llega listo                             | La página dejaría de ser estática                          |

El cuarto queda debajo de la azotea, así que ese cambio de lado pasa antes de que alguien llegue a verlo.

## Qué se ve y qué hace

- **Terminal:** llena el cuarto hasta la franja, con un borde morado de 8 px. Fondo `#2d2a45` y barra `#3a3658`.
- **Franja:** `#4534ae`, con "Lives in Neovim" y el botón. El gato duerme en su borde, con la pata colgando.
- **Windows, Android y los demás:** minimizar, maximizar y cerrar a la derecha, pegados a la esquina. Con el mouse encima,
  los dos primeros se aclaran y cerrar se pone rojo (`#c42b1c`).
- **Mac, iPhone y iPad:** los tres círculos a la izquierda. Con el mouse cerca, los tres enseñan su símbolo.
- **Clic:** no hace nada, solo se ve presionado.
- **(propuesta)** Texto en tres tonos: prompt en lima, comandos en crema y respuestas en lavanda.
- **(propuesta)** Título de la ventana: `luis@building: ~`.
- **(propuesta)** Cuatro comandos nuevos: `git blame bug.ts`, `ping coffee`, `ssh b1` y `exit`.
- **(propuesta)** Los botones son solo para los ojos: el teclado y los lectores de pantalla los saltan.
- **(propuesta)** Donde el cuarto es angosto, el texto termina arriba del gato.

## La carpeta

Luis vio la primera versión y notó que parecía una terminal guardada en una carpeta. Pidió darle esa profundidad:

- El morado de la pared es la parte de atrás de la carpeta y la franja es el frente, con las esquinas de arriba redondas.
- La terminal entra 28 px detrás del frente. Lo que escribe siempre queda a la vista.
- La luz viene de arriba: marca el filo del frente, que se oscurece hacia abajo y deja su sombra sobre la terminal.
- El gato duerme en ese filo, y `echo $CAT` ahora responde "asleep on the folder".

## Qué no cambia

El carácter del gato, el ritmo de la escritura, el tamaño del cuarto y los archivos que otras sesiones están editando.
