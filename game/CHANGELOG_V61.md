# V61.0.0 · El inicio (Fase 1 del plan de mejora integral)

Primera fase del plan [`docs/PLAN_MEJORA_INTEGRAL.md`](../docs/PLAN_MEJORA_INTEGRAL.md): arreglar el principio del juego
(título, menú, cinemática de apertura y primer mundo) antes de seguir mundo por mundo.

Decisiones que tomó el usuario antes de empezar:

| Tema | Decisión |
|---|---|
| Prólogo | **Escuela primero**: campana → base de la Toxifamilia → objetivo → azotea. El mercado, la voz en off y la USB pasan a la llegada a Guadalajara. |
| Hora | **Posada larga, ~21:30**: la escuela se juega de noche y la última Ruta 6 sale a las 21:40 (cuadra con el reloj 21:45 de la base). |
| Duplicados | **Sección EXTRAS**: Pista de Cross, Barranca de Huentitán y Metro L3 salen del orden de la historia. |
| Roblox | **Texto genérico**: «mundo de bloques» / «Blox» solo en textos visibles; arte, ids y archivos igual. |

## Prólogo y una sola noche (`js/core/toxifamilia.js`, `js/core/story.js`)

- El prólogo ahora tiene **4 escenas y todas pasan en la escuela**: `esc_aula_inicio` (VIERNES · 21:22 · FIN DE LA POSADA)
  → `e1_sombras` (base de la Toxifamilia, reloj 21:45) → `e3_start` (el objetivo, en el mismo salón) → `esc_azotea`.
  Antes saltaba de la escuela al mercado de Guadalajara, con lluvia y ropa de calle, y luego volvía a la escuela.
- `e2_mercado`, `e2_voz` y `e2_usb` pasan a `GDL_TRANSITION`, después de `gdl_llegada` (Sofía ya se cambió en el
  camión). Las etiquetas ya no traen notas de producción del guion. No se reescribió ningún diálogo del prólogo; el
  único diálogo que cambia en esta versión es el de `pf_llegada`, por la marca (ver abajo).
- Horario canónico: campana 21:22, el portón cierra a las 21:30 y la última Ruta 6 sale a las 21:40 (letreros e
  introducción). A las 21:45 la base ya sabe que «se le fue la Ruta 6». Las horas de mañana ya no aparecen.
- Nuevo efecto de cinemática `noche` (`css/toxifamilia.css`, `js/app/toxifamilia_cinematic.js`): gradúa de noche un fondo
  pintado de día o de atardecer. Lo llevan el salón, la salida de la escuela, el camión, la llegada al centro y las tres
  escenas del mercado, junto con la lluvia que ya tenían.
- Se limpió el fondo `assets/backgrounds/secretos/aula_escolar_oculta.webp`: se quitó el grafiti ilegible del pizarrón
  («six sevent») y se dejó el de «Sofia». Lo usan la apertura y el aula secreta.

## La escuela de noche (`js/core/levels.js`, `js/app/render.js`)

- Los tres tramos de la escuela llevan `night: true` y tonos nocturnos. El arte de la escuela se pinta por páginas de
  profundidad y no usa `tint`, así que `render.js` aplica `gradeNight` al final de `drawDepthArt`. También quita los rayos
  de sol y las motas doradas de noche y cambia la bruma a azul. Se comprobó en captura que los tres tramos siguen legibles.

## Menú y título (`js/app/ui.js`, `css/v61_inicio.css`, `Se_Me_Fue_El_Camion.html`)

- **Orden de la historia**: M1 La Escuela, M2 Guadalajara, ★ La Calzada, M3 El Submarino, M4 El Espacio y M5 Cascadas del
  Cielo. Debajo va la fila **EXTRAS · DESAFÍOS** con Pista de Cross, Barranca de Huentitán y Metro Línea 3. Esas tres
  tarjetas dicen «EXTRA · DESAFÍO» y para el lector de pantalla «Desafío extra: …». La cabecera dice
  «6 MISIONES + 3 EXTRAS» y el contador dice «HISTORIA · 29 PARADAS» (24 de los 5 mundos + 5 tramos de La Calzada).
- **Teléfono en retrato** (≤ 600 px de ancho): JUGAR quedaba debajo del pliegue. En el Pixel 7 estaba en 889–937 px con
  839 px visibles. Ahora es una barra fija abajo (775–829 px) y el menú reserva su espacio. `.menuBody` pierde
  `contain: layout` y entra solo con opacidad. Antes su animación de entrada (transform con fill-mode both) la hacía bloque
  contenedor de la barra durante 1,1 s: la barra aparecía 60–70 px más abajo y luego brincaba.
- **Tabletas en retrato**: las tarjetas EXTRAS son más bajas y JUGAR cabe sin desplazar (iPad 810×1080: 1022–1070 px).
- **Logo en dos renglones** (título y cabecera del menú en retrato): el acento de «CAMIÓN» se metía en la «U» de «FUE» y
  el «¡» tocaba «EL». Se subió el interlineado.
- **Error arreglado (venía de V60.16):** al elegir Barranca de Huentitán o Metro L3, el detalle de la parada decía
  «TRAMO 1/1 ARRANQUE · AVENIDA ALCALDE · PERSECUCIÓN», que es el texto de La Calzada. Pasaba porque las dos son
  `special`. Ahora solo `calzada` es persecución.

## Textos sin la marca Roblox

Diez textos visibles cambian a «Blox» o «mundo de bloques»:

- la etiqueta y el diálogo de `pf_llegada`, que ahora dice «¡Wow! ¡Estamos dentro del mundo de bloques!»;
- PARACAÍDAS BLOX, TABLÓN BLOX y CONSTRUCCIÓN BLOX;
- PUENTE BLOX y ELEVADOR BLOX;
- DESAFÍO OBBY BLOX en el resumen;
- TALLER BLOX en «Cómo jugar».

No se renombraron archivos, ids ni arte (`sofia_roblox/…`, `parafalls_roblox.js`, `robloxPunch` siguen igual).

## Versión 61.0.0

- `js/core/config.js`: `version: '61.0.0'` y `build: 'v61-0-0-inicio'`. Antes decía `v60-8-0-parafalls-roblox-obby`.
- `sw.js`: CACHE `61.0.0`. Precarga `css/v61_inicio.css` y renueva el `?v=` de los módulos cambiados, también en el HTML.
- El fondo del salón cambió de contenido pero conserva su ruta. El CACHE nuevo lo vuelve a descargar. Si el servidor
  manda una caché HTTP larga, una PWA instalada podría ver el fondo viejo hasta que esa caché expire.

## Pruebas

- `node --test tests/*.test.js`: **286/286**.
- Nueva `tests/v61_inicio.test.js` (7 pruebas): orden del prólogo y del menú, horario, una sola noche, etiquetas
  limpias, detalle de los extras, barra fija, textos sin «Roblox» y versión.
- Actualizadas:
  - `v58_8_20` (orden del menú);
  - `guadalajara_transition` e `historia_consolidada` (el mercado ahora va en la llegada);
  - los candados de versión de `remaining_level_art`, `v58_8_21_visual`, `v60_16_huentitan_metro`, `v60_3_profundidad`,
    `v60_4_arte_drive`, `parafalls_cinematic` y `parafalls_roblox_dynamics`.

## Qué se verificó y qué no

- **Verificado** con Chromium sin ventana (Playwright), sin errores de consola:
  - título, menú y prólogo completo a 1280×720 y en Pixel 7 en retrato (el juego arranca en «01 · AZOTEAS Y AULAS»);
  - menú en Pixel 7 horizontal e iPad (gen 7);
  - transición de la escuela al mercado a 1280×720;
  - los tres tramos de la escuela de noche.
- **No verificado:** Android físico (no se compiló APK en esta versión), Safari/iOS real y audio.
- **Queda para las siguientes fases:** el arte jugable de Guadalajara sigue de día o de atardecer. La primera toma en el
  centro («SOBRE EL CENTRO») tiene cielo rosa justo después del mercado de noche. Va en la Fase 3 del plan.
