# Cuota Letal — Justificación del Concepto

## Premisa

**Cuota Letal** es un juego *top-down* de sigilo y recolección ambientado en una
nave nodriza de desguace abandonada a la deriva en el espacio profundo. El juego
toma la idea de la *cuota laboral* —esa meta de productividad que una empresa
impone a sus trabajadores— y la lleva a un extremo siniestro: aquí, no cumplir la
cuota no significa perder el empleo, significa no salir con vida.

## ¿Quién es el protagonista?

El protagonista es un **operario de recuperación de chatarra**, un trabajador de
turno nocturno contratado por una corporación minera-espacial para rescatar
materiales valiosos de naves siniestradas. Es un personaje anónimo y prescindible:
mano de obra barata enviada sola a un casco peligroso porque resulta más rentable
arriesgar a un operario que perder el cargamento. Su sprite se anima en las cuatro
direcciones de movimiento, reforzando la sensación de un cuerpo vulnerable
moviéndose con cautela por los pasillos.

## ¿Cuál es su objetivo?

Su objetivo es **cumplir la cuota de chatarra de cada sector** de la nave (de 3 a 7
piezas según se adentra). La salida (una escotilla de emergencia) permanece
bloqueada por protocolo corporativo y **solo se habilita cuando la cuota del sector
está completa** —se ilumina en verde para indicarlo. Recién entonces el operario
puede cruzar la escotilla hacia el siguiente sector, y tras superar los cinco,
escapar de la nave.

- **Victoria:** completar la cuota de chatarra de **cada uno de los 5 sectores** y
  alcanzar la escotilla del último.
- **Derrota:** ser alcanzado por cualquiera de los monstruos que acechan en el casco.

El marcador (HUD) "Nivel X/5 · Chatarra: X/N" mantiene siempre visible el sector
actual y el progreso hacia la cuota, convirtiendo cada pieza recogida en un avance
tangible hacia la libertad.

## Progresión por niveles (sectores de la nave)

El turno no se cumple en una sola sala: el operario debe atravesar **5 sectores**
encadenados de la nave, cada uno con su propia cuota. Al cumplir la cuota de un
sector, la escotilla lo lleva al siguiente, más profundo y peligroso. La presión
corporativa se traduce en dificultad creciente:

| Sector | Nombre | Cuota (chatarra) | Monstruos |
|:------:|--------|:----------------:|:---------:|
| 1 | Cubierta de Carga | 3 | 1 |
| 2 | Sala de Máquinas | 4 | 1 |
| 3 | Laberinto de Conductos | 5 | 2 |
| 4 | Bodega Colapsada | 6 | 2 |
| 5 | Núcleo de Reciclaje | 7 | 3 |

Cada sector tiene un **diseño de mapa distinto** (distinta disposición de mamparos
y pilares), **más chatarra que recolectar** y **más criaturas persiguiéndote**, de
modo que adentrarse en la nave se siente cada vez más asfixiante. Solo quien limpia
los cinco sectores y alcanza la escotilla final escapa con vida; ser atrapado en
cualquier sector termina el turno de inmediato.

> Detalle técnico: la cuota de cada nivel **no está escrita a mano**, se deduce
> contando las piezas de chatarra del propio mapa (`countScrap` en `levels.js`).
> Editar un mapa actualiza su cuota automáticamente, evitando inconsistencias entre
> el diseño y el marcador.

## ¿Qué justifica el entorno?

El escenario —una nave de desguace en penumbra, recorrida por pasillos estrechos y
pilares de carga sólidos— justifica directamente cada mecánica:

- **La perspectiva top-down** representa la planta de una cubierta de carga vista
  desde arriba, ideal para navegar un laberinto de mamparos y columnas.
- **La gravedad cero** es coherente con una nave abandonada sin sistemas de
  gravedad artificial: el operario se desplaza con libertad en los ejes X e Y,
  como flotando con sus botas magnéticas por la cubierta.
- **Las paredes sólidas** son los mamparos estructurales y contenedores de carga
  que delimitan los pasillos y obligan a planear rutas para esquivar a la amenaza.
- **La chatarra** es el material reciclable disperso tras el accidente: la razón
  misma por la que el operario fue enviado.
- **El monstruo** es lo que convirtió a esta nave en "abandonada": una criatura
  que se arrastra entre los restos y persigue lentamente al jugador. Su lentitud
  es deliberada —no es un depredador imposible, sino una presión constante que
  obliga a moverse con eficiencia y a no quedarse atrapado en un callejón sin
  salida mientras se completa la cuota.
- **La estética de terminal verde** (tipografía monoespaciada, brillo de monitor
  antiguo) refuerza el tono industrial-retrofuturista de una corporación que trata
  a sus trabajadores como líneas de un inventario.

En conjunto, narrativa, entorno y mecánicas apuntan al mismo tema: **la presión de
una cuota que te exprime hasta el último gramo**, donde el trabajo y la
supervivencia se vuelven la misma carrera contra el reloj.
