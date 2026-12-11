# ¡Se me fue el camión!

Juego de navegador (PWA) de plataformas 2.5D ambientado en Guadalajara, Jalisco. Sofía baja por la ciudad
—y más allá— persiguiendo el camión de la ruta 6, acompañada de las gatitas **Luna** y **Morita**.

## Cómo jugar

Es un sitio estático, sin dependencias. Para jugarlo:

- Abre `Se_Me_Fue_El_Camion.html` desde un servidor local (el service worker y la carga de assets necesitan
  `http://`, no `file://`). Por ejemplo, en la carpeta del proyecto:

  ```bash
  python3 -m http.server 8000
  # luego abre http://localhost:8000/Se_Me_Fue_El_Camion.html
  ```

Controles en pantalla (táctil) y teclado. Se instala como app (PWA) y funciona sin conexión tras la primera carga.

**APK de Android**: `bash tools/empaquetar_apk.sh` arma `Se_Me_Fue_El_Camion_V<versión>.apk` (proyecto en `android/`:
una WebView que abre el juego desde dentro del APK, sin internet). Necesita JDK 17+, Gradle 8.7+ y el SDK de Android
(plataforma y build-tools 34) en `ANDROID_HOME`. La llave de firma se crea la primera vez en `~/.camion-apk/` y no va
en git: **guárdala**, porque los APK siguientes deben firmarse con ella para instalarse encima sin perder la partida.
En la app, ATRÁS hace lo mismo que ESC (pausa / regresar); tres veces seguidas sale.

**Paquete para jugar**: `bash tools/empaquetar.sh` arma `Se_Me_Fue_El_Camion_V<versión>.zip`. Lleva solo lo que usa
el juego y un `LEEME.txt` con instrucciones. En GitHub: Actions → «Empaquetar juego completo» → Run workflow.

> **Versión de esta rama: V61.0.0** (`js/core/config.js`); lo nuevo está en `CHANGELOG_V61.md` y el plan por fases en
> [`../docs/PLAN_MEJORA_INTEGRAL.md`](../docs/PLAN_MEJORA_INTEGRAL.md). V60.x está en `CHANGELOG_V60.md`.
> **Versión principal: V59** en `main`. V59 continúa la línea V58.8.x
> (compilación **V58.8.23 · Santuario de Poseidón**, ver `ENTREGA_V58_8_23.md`, hasta V58.8.43). El número salta a
> 59 para quedar por encima de la antigua V58.9 (`release/v58.9.33-unificado`), que ya está contenida en `main`.
> Las secciones «V58.9» y anteriores de este archivo son historia; lo nuevo desde V58.8.24 está en
> `CHANGELOG_V58_8_24.md` y `CHANGELOG_V59.md`.

## Novedades V61.0.0 · El inicio

- **Prólogo en la escuela, de noche:** la campana suena a las 21:22 al terminar la posada, después viene la base de la
  Toxifamilia y luego el objetivo, en el mismo salón. Al final Sofía sube a la azotea: la última Ruta 6 sale a las 21:40.
  El mercado, la voz en off y la USB pasan a la llegada a Guadalajara, ya con ropa de calle y con lluvia. Todo el trayecto
  es la misma noche.
- **La escuela se juega de noche** (los 3 tramos), sin rayos de sol.
- **Menú en el orden de la historia:** M1, M2, La Calzada, M3, M4 y M5. Abajo va la fila **EXTRAS · DESAFÍOS** con Pista de
  Cross, Huentitán y Metro L3.
- **En teléfono en retrato, JUGAR queda fijo abajo.** Además, el logo ya no se encima en dos renglones.
- **Arreglado:** Huentitán y Metro L3 mostraban en el menú el texto de La Calzada.
- **Textos sin la marca Roblox:** ahora dicen «Blox» o «mundo de bloques».
- Detalle completo en `CHANGELOG_V61.md`. Pruebas: 286/286.

## Novedades V60.9.0 · Manejo de Cross, Menú, Frames de Moto/Sofía y Nubes Parallax

- **Pista de Cross simplificada:** manejo de 3 controles (**`⚡ ACELERAR`**, **`↶ ATRÁS`** y **`↷ ADELANTE`**), física más fluida con auto-nivelado suave y nueva hoja de frames de moto de cross (`assets/motocross/moto_cross_sheet.webp`).
- **Menú principal ajustado:** el botón de inicio (`▶ JUGAR DESDE EL INICIO`) queda siempre despejado sin taparse con las tarjetas ni el pie.
- **Nubes en parallax en Parafalls y frames faltantes de Sofía:** capas de nubes pintadas detrás y delante de las plataformas (`clouds_back.webp` y `clouds_front.webp`) y 6 nuevas poses dedicadas de Sofía (`jump_01`, `fall_01`, `hurt_01`, `dead_01`, `climb_01`, `hang_01`).

## Novedades V60.8.0 · Parafalls Roblox Obby

- **Parafalls (`CASCADAS DEL CIELO`) renovado como Roblox Obby:** 9 **Balizas Blox** que cargan el portal final con rayos de luz, 12 **Aros del Cielo** que dan impulso aéreo y recargan dash, 6 **Resortes Blox** (jump pads), 6 **Cajas de Suministros en Paracaídas** (airdrops con escudo, corazón o tablones) y 6 **Bloques Fase Obby** temporizados.
- **Nuevas mecánicas y metas:** **Paracaídas Roblox** (mantén `SALTAR` al caer para planear sin daño por caída), **Puñetazo Blox** en combo (2 HP y onda expansiva contra Guardianes), **Racha Obby (`×1`–`×5`)**, **MODO HYPER BLOX** (velocidad `+20 %`, imán de cristales, `×2` puntos y aura de cubos), contratos de tramo de Balizas/Aros, HUD Obby dedicado y resumen de rango Obby (`S/A/B/C`) al ganar.

## Novedades V60.7.0 · Barranca Verde, Tren del Metro L3 y Pista de Cross (Terracería)

- **Misión especial · Pista de Cross**: 3 pistas de terracería en 2D lateral (**Lomas de Terracería**, **Cañón de los Saltos** y **Volcán del Freestyle**) con montañas de tierra continuas para rampear, inclinación en el aire, backflips, frontflips, Superman, Sin Manos, Látigo, Estrella, caballitos, combos y aterrizajes limpios.
- **Tren del Metro Línea 3**: vagón articulado L3, semáforos ferroviarios, refugios verdes destacados y haz de faros que ilumina el túnel oscuro durante el aviso y el paso.
- **Barranca Verde**: estilo propio de cañón, bruma y hojas verdes en capas de profundidad, y verificación visual junto con Metro y Pista de Cross.

## Novedades V60.6.1 · Fondos para Azoteas, Metro y Tlaquepaque

- Se generan PNG originales y WebP optimizados para **Azoteas de la Colonia**, **Línea 3 · Estación Subterránea** y **Tlaquepaque · Callejón de las Sombrillas**.
- Cada nivel usa su WebP, se conserva su pintor procedural como respaldo y la PWA precarga las tres imágenes para jugar sin conexión.
- QA y detalles: `CHANGELOG_V60.md`.

## Novedades V60.6.0 · Arte de Barranca Verde

- Se genera el fondo vertical original `assets/scenes/generated/barranca_verde.png` (1824 × 2280) y se integra en runtime con una copia WebP optimizada (`barranca_verde.webp`).
- La PWA precarga el WebP; si todavía no está disponible, el nivel usa su fondo procedural como respaldo.
- QA y detalles: `CHANGELOG_V60.md`.

## Novedades V60.5.0 · Barranca Verde antes de la Plaza final

- Guadalajara suma una parada de descenso por una barranca boscosa, con repisas de roca, tablones, plataformas móviles y tirolesas de liana; la Plaza de las Jacarandas sigue siendo el cierre.
- Se añade un fondo procedural sin archivos de arte externos y se enlazan capítulo, letrero, menú, progresión y pruebas con los nuevos índices.
- Detalle y QA: `CHANGELOG_V60.md`.

## Novedades V60.4.0 · Arte del Drive «Seme» en La Calzada, la Luna y el mar

- La Calzada: jacarandas, faroles y gente en la banqueta, y autos de fondo pegados a la guarnición (decoración: no
  chocan ni entran en el recorrido).
- La Luna: planeta con anillo, planeta rojo y meteoritos pintados (con su estela) en lugar de los dibujados con código.
- El mar: corrientes turquesa pintadas, ballenas y un leviatán amable que nadan lejos, sobre todo en lo hondo.
- Qué se usó del Drive, qué no y por qué, costo y QA: `CHANGELOG_V60.md`.

## Novedades V60.3.0 · Profundidad en los mundos y la película de corrido

- Capas de profundidad (parallax) dibujadas con el código: planetas y asteroides en la Luna; corrientes marinas, rayos
  de luz y peces en el mar; bruma y pájaros en las cascadas; hojas, jacarandas y pájaros en la escuela y Guadalajara.
- 🎬 PELÍCULA pasa toda la historia de corrido, desde el principio y sin candados.
- Detalle, costo y QA: `CHANGELOG_V60.md`.

## Novedades V60.2.0 · Menú: selector de paradas y LA PELÍCULA

- Tocar una parada la elige y muestra su detalle (objetivo, efecto del tramo, opcional y medallas); tocarla otra vez,
  o el botón grande, la juega.
- 🎬 PELÍCULA reemplaza HISTORIA y los botones sueltos de cinemáticas: 12 capítulos en orden (con los 4 jefes), cada
  uno con su tarjeta negra de título y franjas de cine; «VER LA PELÍCULA» los pasa todos seguidos. Los capítulos se
  abren al verlos en el juego.
- Detalle y QA: `CHANGELOG_V60.md`.

## Novedades V60.1.0 · Acabado de los mundos pintados y de los bordes

- Mar, Luna y Parafalls: la cámara ya no se asoma al muro (antes, una franja oscura lisa de 41–110 px según la
  pantalla, al empezar casi todos sus tramos). Si la vista es más ancha que Parafalls, los lados siguen la lámina en
  espejo y con sombra.
- Guadalajara: en los extremos ya no se ve la losa oscura del muro (77 px a 1280 × 720), sino el fondo oscureciéndose
  hacia afuera; bruma en el borde alto del tramo 1 y uniones fundidas sobre la pintura en Centro Histórico y Los
  Portales.
- Parafalls: cielo continuo arriba de la primera lámina (antes, una franja azul lisa con borde recto) y un banco de
  nubes de borde irregular en las uniones entre cascadas (antes, un corte recto).
- Sofía levanta polvo al aterrizar y se estira y aplasta al saltar.
- Detalle, medidas, costo y lo que no se probó: `CHANGELOG_V60.md`.

## Novedades V60.0.0 · Presentación, menú, progreso, créditos y fluidez

- Pantalla de título animada con la carga real del juego; se entra con ENTER, ESPACIO, A del mando o un toque.
- Menú a pantalla completa con el arte del mundo, **CONTINUAR** desde la parada más lejana, mundos terminados ✓ y
  porcentaje completado.
- 26 logros, estadísticas (tiempo jugado, enemigos, jefes, cristales…) y panel de progreso. La práctica no cuenta.
- Créditos con la escena post-créditos al final. No inventan nombres: los roles de personas se llenan en
  `CONFIG.credits` (`js/core/config.js`).
- Dibujo interpolado entre pasos de la simulación: sin cuadros repetidos en 90, 120 y 144 Hz ni a 60 Hz con tirones
  (medido en Node y en Chromium). Pausa breve al golpear (45–160 ms).
- ESC regresa en los menús. Corregidos: la fuga del modo práctica al guardado y ESC en la cinemática de un jefe.
- Detalle, medidas y lo que no se probó: `CHANGELOG_V60.md`.

## Novedades V59.2.0 · Audio parejo y texto grande

- En iPhone y iPad la música ya no suena al 100 % y la opción de volumen funciona: todo el audio pasa por Web Audio.
- Cada sonido se compensa según su sonoridad medida. Antes, las alertas de las gatas sonaban ~30 dB más fuerte que la
  entrada del jefe.
- Bucle nuevo de la calle, sin cláxones cada 12 s, y precarga 2.8 MB más ligera.
- Opción «Tamaño del texto: grande» para el marcador, los avisos y los letreros.
- Detalle y medidas: `CHANGELOG_V59.md`.

## Novedades V59.1.0 · Guadalajara completa y mando

- Cada tramo de Guadalajara con imagen propia la muestra completa de arriba abajo. Antes, la mitad del tramo era un
  cielo genérico, con un corte recto en medio y, en los tramos de noche, un atardecer en la mitad de abajo.
- Las uniones entre tramos se funden en vez de cortarse, y el cielo de los lados ya no repite el sol.
- Mando (Xbox, PlayStation u otro compatible) para jugar y para moverse por los menús.
- Detalle y medidas: `CHANGELOG_V59.md`.

## Novedades V59.0.0 · Salto de versión

- La línea V58.8.x pasa a llamarse **V59**: mismo juego que V58.8.43, sin cambios de jugabilidad ni de arte.
- Caché del service worker renovado (`59.0.0`) para que las instalaciones existentes se actualicen.
- Las partidas guardadas se conservan (la clave de guardado no depende de la versión).

## Novedades V58.8.24 · La Calzada y misiones por tramo

- **Misión especial · La Calzada** (entre Guadalajara y el mar): Sofía maneja la Ruta 6 por la Calzada Olímpica en
  cinco tramos —arranque, patrullas, rampas de la obra, Los Zopilotes y el tráiler blindado— y termina saltando la
  barranca hacia la presa, lo que la lleva a la isla de la misión 3. Carriles, nitro, embestida, gatas, rampas con
  cámara lenta, explosiones, sirenas y un jefe con puertas que se abren. Cinemáticas de entrada y salida.
- **Cada tramo es una misión** (`js/core/contracts.js`): objetivo obligatorio (jefe, cacería, cristales, objeto de la
  mochila o contrarreloj), objetivo opcional con medalla y efectos que cambian el juego: noche con linterna, lluvia
  que moja el piso y ráfagas de viento anunciadas. Opción MISIONES: OBLIGATORIAS / OPCIONALES.
- **Historia unida**: Guadalajara → la Ruta 6 en la Plaza de las Jacarandas → el retén de la Calzada → la presa →
  la isla → la escotilla de Poseidón (una cápsula de la Toxifamilia) → la Luna. Los Zopilotes aparecen en los
  contratos de Guadalajara antes de perseguir a Sofía en la Calzada.
- **V58.8.25:** la persecución es en la moto de Doña Tóxica (mamá de Sofía), con la cinemática «la moto de mi mamá»
  en el Parque Agua Azul y los panoramas de la Calzada (Agua Azul, Mi Macro Calzada, San Juan de Dios, Morelos).
- Detalle y QA: `CHANGELOG_V58_8_24.md`.

## Novedades V58.9 · Limpieza (rama `main`)

- Menos amontonado: cristales a no menos de 200 u entre sí (de 100–270 por nivel a 15–95), enemigos de la ciudad
  sin los multiplicadores de V58 (de 13–27 a 8–17) y sin rótulos encimados.
- Ya no se camina sobre el aire en Guadalajara (parada 1): el juego dibuja sus repisas.
- En la Luna se retrazaron 3 repisas que no coincidían con la roca dibujada.
- El fondo ya no se repite en espejo (el grafiti «GUADALAJARA» salía al revés).
- Detalle: `CHANGELOG_V58_9.md`.

## Novedades V58.8

- **Todos los niveles desbloqueados** desde el principio: las 4 misiones y todas sus paradas.
- **Las aulas ocultas** de la escuela: la sala de cómputo y el laboratorio de ciencias. Se entra por un remolino
  violeta escondido en el nivel 1; en el laboratorio da clase **El Maestro Enojón**.
- Detalle: `CHANGELOG_V58_8.md`.

## Novedades V58.7 · Zonas secretas

- **Zonas secretas** en el mar y en la Luna, con los fondos del paquete «niveles secretos»: se entra por una grieta
  escondida (BAJAR) y se sale por la puerta del otro extremo, de regreso junto a la grieta.
  - En el mar, el **Santuario perdido de Poseidón**, todo bajo el agua.
  - En la Luna, la **Estación orbital abandonada**, que se trepa por asteroides.
- **Enemigos secretos**: pulpito, niño buzo, marciano y niño astronauta.
- **Jefes nuevos**: el **Pulpo del Abismo** (santuario) y el **Marciano Comandante** (estación).
- **El Maestro Enojón** es el nuevo jefe de los pasillos de la escuela (misión 1, parada 3).
- Se revisaron los 192 cuadros de los paquetes, uno por uno, y se usaron los 118 completos.
- Detalle, qué se dejó fuera y por qué, y lo que se comprobó: `CHANGELOG_V58_7.md`.

## Novedades V58.3 – V58.6

- **V58.3**: en el mar Sofía usa sus cuadros normales fuera del agua y los de buceo dentro. El mundo marino tiene
  banda sonora de fondo («Chinos de Seda», 1:30–3:00). `CHANGELOG_V58_3.md`.
- **V58.4**: corrientes marinas fuertes en el mar y lluvia de asteroides en la Luna. `CHANGELOG_V58_4.md`.
- **V58.5**: revisión completa con las herramientas de QA, correcciones y entrega empaquetada. `CHANGELOG_V58_5.md`.
- **V58.6**: menú compacto (cabe sin desplazarse), apertura de la cinemática en penumbra, ropa por nivel (uniforme en
  la escuela, buzo solo en el agua, astronauta en la Luna) y una barda con vidrios en la azotea de la escuela que solo
  se cruza con el columpio. `CHANGELOG_V58_6.md`.

## Novedades V58.2 · La llegada al mar

El mar es **completamente submarino**: solo en la isla se camina; abajo todo se nada, hasta la escotilla del lecho
marino (la meta). La primera vez que se empieza la misión 3 hay una **cinemática nueva**: Sofía llega a la isla
sorprendida y confundida, recuerda cuando su **papito Estoker** la paseaba ahí de pequeña y él le platica los peligros
del mar (se repite desde el menú). Nuevos en el mar: **pulpo** que lanza tinta y **Poseidón, rey del mar** como jefe.
El **niño de las piedras** está en los cuatro mundos, hay **cuerdas para columpiarse** (escuela, mar y Luna) además
de las tirolesas, maúlla **el otro gato** al descubrir enemigos y las gatas **ayudan con animación propia** (Luna
salta y araña, Morita trae los cristales).

Detalle, validación y límites: `CHANGELOG_V58_2.md`.

## Novedades V58.1 · Mundos pintados

La escuela, el mar y la Luna ahora son **una sola ilustración por nivel** con el recorrido **trazado sobre el
dibujo**: se pisa lo que se ve (azoteas, balcones, escaleras, repisas de roca, el puente de cuerda, la cubierta del
barco, los discos de la ciudad lunar). Arte nuevo: **Escuela Miguel Hidalgo** (misión 1), **Marino PRO V4** (misión 3)
y **Espacio Luna PRO V5** (misión 4); cada uno reemplaza por completo al fondo anterior de su misión. Guadalajara,
Los Portales y el Centro Histórico estrenan los fondos **Azoteas PRO V2**, con cornisas pintadas justo sobre sus
plataformas. En la Luna, Sofía, Luna y Morita llevan **traje de astronauta**, y el niño de las piedras aparece con
traje de buzo en el mar y de astronauta en la Luna.

Detalle, medidas y límites: `CHANGELOG_V58_1.md`.

## Novedades V58

Cada nivel mide **el doble** (más ancho y más hondo), con **tirolesas**, **vehículos** que cruzan huecos
(camiones, carritos, trenes, balsas, mantas, naves), **peces trampolín**, una **parada intermedia** por nivel y
fondos pintados **del tamaño de todo el nivel**. El submarino es un **mar abierto** de pared a pared (se bucea a
cualquier profundidad y se baja por desagües) y en el espacio la gravedad es menor. Luna y Morita obedecen el botón
**GATAS** (tecla **C** o **E**): Luna ataca al enemigo más cercano y, si no hay, Morita trae los cristales.

La historia arranca con la cinemática **ARCHIVO 01 · La Toxi Familia** (prólogo) y, si terminas la última misión
con las seis llaves USB (los seis objetos), se desbloquea la escena post-créditos **LEGEND OF PRESOS**.

Detalle, medidas y validación: `CHANGELOG_V58.md`. Procedencia del arte nuevo: `assets/parallax/FUENTES.md`.

**Controles en PC:** A/D o ←/→ mover · Espacio/W saltar · X/U patear · Shift/J dash · S/↓ bajar · C/E gatas · P pausa.

## Misiones (V53)

El juego está separado en misiones; en el menú eliges misión y después la parada (desde V58.8.24: cinco mundos más
la misión especial La Calzada entre Guadalajara y el submarino):

1. **La Escuela** — los niveles de tema escolar.
2. **Guadalajara** — el grueso del juego por la ciudad.
3. **El Submarino** — mundo nuevo: ruinas sumergidas, se bucea por los cristales del fondo.
4. **El Espacio** — mundo nuevo: estación en órbita, saltos entre asteroides.

Opciones incluye **Aspecto de Sofía** (original / uniforme / rosa).

## Estructura

- `Se_Me_Fue_El_Camion.html` — punto de entrada.
- `js/core/` — motor (física, mundo, niveles, historia, enemigos, config).
- `js/app/` — render, UI, audio, entrada, datos de arte, arranque.
- `css/` — estilos.
- `assets/` — escenas, personajes, gatitas, plataformas, audio, vehículos.
- `sw.js` — service worker (precarga para jugar sin conexión).
- `tests/` — pruebas con el runner de Node (`node --test tests/*.test.js`).
- `tools/` — utilidades de verificación de niveles.
- `CHANGELOG_V*.md` — historial de versiones.

## Pruebas

```bash
node --test tests/*.test.js
```

Versión de desarrollo: **V59.2.0** en `main` (`js/core/config.js` → 59.2.0), rama principal.

## V54 · Submarino y Espacio ampliados

Los dos mundos se ampliaron a **940 × 3072 unidades**, con tres sectores de descenso y 39 cristales por mundo.
Los fondos originales se despliegan de forma continua por todo el ancho y el descenso, con desplazamientos
independientes de imagen, partículas lejanas y elementos cercanos; no se ha alterado la física.

Sofía utiliza el atlas submarino existente fuera del agua y el de nado dentro del agua. En el espacio se muestra
con un equipo astronauta superpuesto como solución visual temporal, porque el repositorio aún no incluye el
atlas completo de la versión espacial. Los sprites originales no se reemplazan ni se eliminan.

Antes de pulsar JUGAR se puede elegir ORIGINAL, UNIFORME, ROSA, BUZO o ASTRONAUTA. El ajuste se guarda y se usa en Escuela y
Guadalajara; los mundos especiales imponen su equipamiento correspondiente.

Las salidas de los mundos nuevos se representan como una escotilla y un módulo orbital. Su comportamiento
de meta conserva el sistema del motor existente.


## V55 · Parallax gráfico real en las misiones 3 y 4 (retirado en V58.1)

> V58.1 reemplazó estas capas SVG por el arte pintado de cada misión (ver Novedades V58.1).

Se integraron cinco capas independientes por mundo en `assets/parallax/submarino/` y
`assets/parallax/espacial/`: fondo lejano, profundidad, estructuras, elementos y
primer plano. Son imágenes SVG optimizadas para mantener detalle sin archivos
raster gigantes; las cuatro primeras capas quedan detrás del juego y el primer
plano se dibuja por delante únicamente en los bordes.

La cámara las desplaza con factores 0.10, 0.22, 0.40, 0.68 y 1.00, recorriendo toda
la anchura y profundidad del mapa sin generar espacios vacíos. El renderizador
dibuja solo el recorte visible; en caso de que falten imágenes conserva el fondo
de respaldo V54. La PWA incluye las capas en su precarga para uso sin conexión.

El arte es vectorial y original del proyecto; no recupera fotografías/capas de las
imágenes V53 aplanadas. El nivel y las colisiones no fueron modificados en V55.

## V57 · Villanos especiales y validación automática

El nivel submarino incorpora pirañas que nadan dentro de estanques reales y un tiburón guardián. El nivel espacial utiliza drones que marcan su objetivo antes de disparar plasma. Son diseños temporales en Canvas (el guion de La Toxifamilia aún está en redacción), no spritesheets canónicos.

Los nuevos enemigos conservan los recorridos V54/V55 y la física de 60 FPS. Los peces sólo causan daño por contacto durante una embestida anunciada; se ha corregido el envío de la segunda fase de los jefes a la interfaz. Todos los módulos JS/CSS comparten la versión de caché 57.0, y CI ejecuta las pruebas del motor en cada PR.

Detalles: docs/TOXIFAMILIA_V57_VILLANOS_QA.md. Para revisar localmente: node --test tests/*.test.js.
