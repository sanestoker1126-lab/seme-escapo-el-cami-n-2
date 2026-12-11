# ¡Se me fue el camión! · Plan de mejora integral (canon + fases)

> Documento vivo. Base: V60.16.0 (fusionada desde `stokertransfer1126-design/seme-escapo-el-cami-n-2`). Fase 1 entregada
> en **V61.0.0** (`game/CHANGELOG_V61.md`). Regla de trabajo: **no inventar** nombres, datos ni relaciones de trama. Lo que
> no esté decidido va a «Preguntas abiertas» y espera la respuesta del usuario.

## 1. Cómo se trabaja

- Se avanza **una fase por versión**: una fase es un mundo o un tramo de la historia, en orden. Cada fase cierra con:
  - pruebas (`node --test tests/*.test.js`, hoy 286/286);
  - capturas reales en PC (1280×720) y teléfono (Pixel 7 en retrato y horizontal);
  - consola sin errores;
  - CHANGELOG con lo verificado y lo no verificado.
- Simulación determinista a 60 Hz: los cambios que solo tocan el dibujo no deben mover la física ni las pruebas de mundo.
- Lo que no se puede comprobar aquí se dice: Android físico, APK, audio real y Safari/iOS.

## 2. Canon: lo que el juego ya establece

### 2.1 La historia en orden (una sola noche, de la posada a la medianoche)

| # | Bloque | Dónde vive | Qué pasa |
|---|---|---|---|
| 0 | Prólogo (4 escenas) | `toxifamilia.js` → `SCENES` | VIERNES 21:22: suena la campana al terminar la posada. Base de la Toxifamilia (reloj 21:45): «se le fue la Ruta 6». Objetivo: cruza la ciudad, recupera las 6 llaves y sobrevive. Sofía sube a la azotea. |
| 1 | **M1 · La Escuela** (3 tramos) | `levels.js` | Baja por la escuela y alcanza la Ruta 6. De noche desde V61. |
| — | Llegada a Guadalajara (7 escenas) | `GDL_TRANSITION` | Salida de la escuela, el camión (Sofía se cambia a ropa de calle), el centro y el mercado San Juan de Dios con lluvia. La voz en off: «no saben lo que llevo». Las 6 USB. Primera toma en la terraza. |
| 2 | **M2 · Guadalajara** (14 tramos) | `levels.js` | Del centro a la Plaza de las Jacarandas. |
| ★ | **La Calzada** (5 tramos, persecución en moto) | `chase.js`, `CALZADA`, `CALZADA_FIN` | Retén en Mi Macro Calzada; la moto de su mamá (Doña Tóxica) junto al Parque Agua Azul; el Maestro, la Señora de la Cuchara y el tráiler blindado. |
| 3 | **M3 · El Submarino** (3 tramos) | `MARINO` | La isla, el recuerdo de los paseos con Papito Estoker, la ciudad hundida y el abismo de Poseidón. |
| 4 | **M4 · El Espacio** (1 tramo) | `ESPACIO` | Cápsula, estación orbital y la Luna hueca; vence al Emperador Marciano para volver a la Tierra. |
| 5 | **M5 · Cascadas del Cielo** (3 tramos, obby de bloques) | `PARAFALLS` | Portal, guardianes y el mundo de bloques: paracaídas, balizas, aros y talleres. |
| 6 | Epílogo | `EPILOGUE` | Puente Grande: la reja, el apagón y «LEGEND OF PRESOS». |

**Horario canónico (V61):**

| Hora | Hecho | Dónde está |
|---|---|---|
| 21:22 | Suena la campana | `story.js`, `esc_aula_inicio` |
| 21:30 | Cierra el portón | Letrero |
| 21:40 | Sale la última Ruta 6 | Letrero |
| 21:45 | La base ya lo sabe | Reloj de `e1_sombras` |
| Medianoche | Plazo: «si no llega antes de la medianoche…» | Prólogo y tarjeta «LLEGA ANTES DE LA MEDIANOCHE» |

### 2.2 Personajes (tal como aparecen en los textos)

- **Sofía**, la protagonista («la niña tóxica»).
  - Va en uniforme en la escuela.
  - Usa ropa de calle desde el camión; la ropa original o rosa se elige en el menú.
  - Es astronauta en el espacio y cúbica en las Cascadas.
- **Luna y Morita**: sus gatitas y compañeras. Ayudan en el juego: derriban enemigos y traen cristales (`CONFIG.cats`).
- **La Toxifamilia**:
  - **Estoker**: en las etiquetas aparece como «ESTOKER (FELIPE)» y como «PAPITO ESTOKER»; ver la pregunta 3.
  - **Doña Tóxica**: la mamá de Sofía, según `chase.js` y la descripción de La Calzada.
- **Jefes por tramo** (de `World.buildWorld`, dificultad normal):

  | Mundo | Jefes |
  |---|---|
  | Escuela | Perro Furioso · Chile de la Secundaria · El Maestro Enojón |
  | Guadalajara | Dueño del Perro · 12 años · Murciélago Capitán · Chile del Tendedero · Paloma Jefa · El Dueño del Perro · Revancha · Perro Bravo de Zapopan · Rata de las Arcadas · Rata del Túnel · Perro del Mercado · Guardián del Parque · Murciélago del Callejón · Paloma del Andén · Murciélago de la Barranca · Guardián de las Jacarandas |
  | La Calzada | el Maestro, la Señora de la Cuchara, el tráiler blindado |
  | Submarino | Pulpo Rey del Abismo · (tramo 2 sin jefe) · Poseidón, Rey del Mar |
  | Espacio | Emperador Marciano + Marciano Comandante |
  | Cascadas | sin jefes (obby) |

- **Los 6 objetos** (cada uno esconde una llave USB):
  1. credencial escolar
  2. tarjeta del camión
  3. cuaderno de dibujo
  4. audífonos
  5. suéter de la posada
  6. llavero de la casa

### 2.3 Habilidades (verificadas en `physics.js` y `config.js`)

- **Plataformas:**
  - correr;
  - salto con buffer y *coyote time* (altura variable);
  - dash, con dashes aéreos;
  - BAJAR por superficies atravesables;
  - patada (combo de patadas; en las Cascadas, el puñetazo Blox).
- **Movimiento especial:**
  - nado (flotación, buceo, brazadas);
  - tirolesa;
  - cuerda;
  - paracaídas (Cascadas);
  - jetpack (Espacio).
- **Poderes y ayudas:** imán, escudo y la ayuda de las gatas.
- **Moto:** en La Calzada (persecución) y en la Pista de Cross (ACELERAR · ATRÁS · ADELANTE).
- **Modo «fever» por mundo:** carga 0–100 → 9 s con ×2 puntos, imán y dash. Hay **7 implementaciones casi iguales**:

  | Mundo | Modo | Archivo |
  |---|---|---|
  | Escuela | Hora del Recreo | `escuela_posada.js` |
  | Guadalajara | Fiesta Tapatía | `guadalajara_tapatio.js` |
  | Mar | Marea | `submarino_abisal.js` |
  | Espacio | Supernova | `espacial_orbital.js` |
  | Cascadas | Hyper Blox | `parafalls_roblox.js` |
  | Huentitán | Espíritu | `huentitan_metro.js` |
  | Metro | Tren Exprés | `huentitan_metro.js` |

### 2.4 Tipos de juego

1. Plataformas por tramos: los 5 mundos.
2. Persecución en moto: La Calzada, parte de la historia.
3. Cross freestyle (trucos): Pista de Cross, EXTRA.
4. Desafíos dedicados: Barranca de Huentitán y Metro L3 (EXTRAS). Reutilizan los tramos `barranca_verde` y `metro` de Guadalajara.

## 3. Decisiones tomadas por el usuario

| Tema | Decisión | Estado |
|---|---|---|
| Prólogo | Escuela primero (campana → base → objetivo → azotea); el mercado va a la llegada a Guadalajara | ✅ V61 |
| Hora | Posada larga (~21:30): la escuela es de noche; la Ruta 6 sale a las 21:40 | ✅ V61 en escuela y cinemáticas; ⏳ arte de Guadalajara (Fase 3) |
| Duplicados | Huentitán, Metro L3 y Pista de Cross van a EXTRAS; la historia queda M1, M2, La Calzada, M3, M4, M5 | ✅ V61 |
| Roblox | Texto genérico («Blox», «mundo de bloques») solo en lo visible | ✅ V61 |

## 4. Problemas encontrados (con evidencia)

Prioridad: **P1** rompe la historia o se ve mal en el uso normal · **P2** inconsistencia visible · **P3** pulido.

| # | P | Problema | Evidencia | Estado / fase |
|---|---|---|---|---|
| 1 | P1 | El prólogo saltaba de la escuela al mercado (lluvia, ropa de calle) y volvía a la escuela | orden viejo de `SCENES` | ✅ V61 |
| 2 | P1 | Hora contradictoria: mañana en los letreros y noche en la base (21:45) | `story.js`, `e1_sombras` | ✅ V61 |
| 3 | P1 | En teléfono en retrato JUGAR quedaba debajo del pliegue | Pixel 7: 889–937 px con 839 visibles | ✅ V61 (barra fija) |
| 4 | P1 | Huentitán y Metro L3 mostraban el texto de La Calzada en el menú | `ui.js` `paintStops` (`M.special`) | ✅ V61 |
| 5 | P1 | **Dos HUD de «fever» encimados** en los tramos Metro y Barranca de Guadalajara | `game.js`: `huentitan_metro.js` corre en todas las partidas además de Fiesta Tapatía | ⏳ Fase 3 |
| 6 | P1 | El arte jugable de Guadalajara es de día o de atardecer (terminal, mercado, parque…) aunque «todo pasa esa noche»; tras el mercado de noche, «SOBRE EL CENTRO» tiene cielo rosa | capturas V61 (`gdl_terraza`) | ⏳ Fase 3 |
| 7 | P2 | Cada tramo tiene dos nombres: la etiqueta del nivel y el título del capítulo (p. ej. «LA ESCUELA» / «AZOTEAS Y AULAS», «COLONIAS DE GUADALAJARA DE NOCHE» / «CALLES BAJAS DE JALISCO») | `levels.js` `label` vs `story.js` `CHAPTERS` | ⏳ Transversal |
| 8 | P2 | El formato de la etiqueta del tramo en el HUD cambia entre misiones | capturas de la auditoría | ⏳ Transversal |
| 9 | P2 | Nombre de la escuela: arte «Escuela Benito Juárez», carpeta `school_miguel_hidalgo`, etiquetas «SECUNDARIA» | `levels.js:1164,1180`, arte | ❓ Pregunta 4 |
| 10 | P2 | Jefes repetidos con otro nombre (perros ×5 contando al dueño, murciélagos ×3, palomas ×2, ratas ×2, guardianes ×2, chiles ×2) | tabla 2.2 | ⏳ Transversal (consolidar) |
| 11 | P2 | 7 sistemas «fever» casi iguales (código duplicado, HUD distintos) | tabla 2.3 | ⏳ Transversal (un módulo con «pieles» por mundo) |
| 12 | P2 | El guion dice «Calzada Olímpica»; el juego usa Parque Agua Azul, Avenida Alcalde y Mi Macro Calzada | `toxifamilia.js:51`, `chase_render.js:4` | ❓ Pregunta 1 |
| 13 | P2 | Tono adulto en el guion (motín, «tirar a matar», «masacre», cárteles, francotiradores) en un juego de una niña y sus gatas | `toxifamilia.js:48-51,69` | ❓ Pregunta 2 |
| 14 | P2 | El mismo personaje con dos etiquetas: «ESTOKER (FELIPE)» / «PAPITO ESTOKER»; «SOFÍA · LA NIÑA TÓXICA» / «SOFÍA» | `toxifamilia.js:19,32,113`, `ui.js:956` | ❓ Pregunta 3 |
| 15 | P2 | Huentitán y Metro L3 comparten id de nivel con sus tramos de Guadalajara (`barranca_verde`, `metro`), así que comparten medallas | `levels.js` `SPECIAL_MISSIONS` | ⏳ Fase 3 (decidir si es a propósito) |
| 16 | P3 | De noche, la bandera de la escuela sigue brillante; «¡CUIDADO!» se encima con el letrero AZOTEA | capturas V61 escuela | ⏳ Fase 2 |
| 17 | P3 | «HORA DEL RECREO» como nombre del modo fever en una posada nocturna | `render.js:3321` | ⏳ Fase 2 (nombre) |
| 18 | P3 | Controles táctiles visibles en PC; «1 CRISTALES» (plural) en el HUD | capturas de la auditoría (falta ubicar la línea del plural) | ⏳ Transversal |
| 19 | P3 | El logo de dos renglones se enciman; `build` viejo en `config.js` | `css/v60_pro.css`, `config.js` | ✅ V61 |
| 20 | P2 | La escuela «de noche» es un filtro sobre arte de día: el cielo azul con nubes iluminadas se lee como hora azul, no como noche cerrada | captura del ZIP V61 (azotea, tramo 1) | ⏳ Fase 2 (arte nocturno) |
| 21 | P3 | La tarjeta de respaldo «CAPÍTULO 03» (solo sale si falla el reproductor de cinemáticas) usa `terminal_guadalajara_amanecer.png`: fondo de amanecer y fuera de la precarga (sin red no carga) | `ui.js:41`, `main.js:390-391` | ⏳ Fase 2 |
| 22 | P3 | El ZIP lleva ~56 MB de PNG originales que el juego no pide (usa su `.webp`): 11 en `assets/scenes/generated/` y 3 en `assets/cinematica/parafalls/`; también `reports/` y `work/` | revisión del ZIP V61: ninguna ruta los nombra ni los arma | ⏳ Transversal (empaquetado) |

## 5. Fases

### Fase 1 · El inicio — ✅ V61.0.0
Título, menú (orden de historia + EXTRAS, JUGAR en teléfono), prólogo, horario y escuela de noche, textos sin la marca.

### Fase 2 · La Escuela (3 tramos)
- Un solo nombre por tramo y el nombre de la escuela (cuando se responda la pregunta 4).
- Arte nocturno completo: cielo de noche de verdad, no solo el filtro (problema 20), bandera y letreros iluminados; nada brillante de día.
- La tarjeta de respaldo «CAPÍTULO 03» con fondo de noche y dentro de la precarga (problema 21).
- Que «¡CUIDADO!» no tape el letrero AZOTEA.
- Revisar los jefes (Perro Furioso, Chile de la Secundaria, El Maestro Enojón) y la lluvia de «Pasillos… bajo la lluvia».
- El modo «Hora del Recreo» de noche: ¿otro nombre? Por ejemplo, algo de la posada; se decide con el usuario.

### Fase 3 · Guadalajara (14 tramos)
- **Arreglar los HUD de fever encimados** (problema 5).
- Arte de noche en los tramos de día o de atardecer, con la misma técnica que la escuela (`gradeNight`) o con arte nuevo.
- Un nombre canónico por tramo y un formato único en el HUD.
- Revisar los jefes repetidos: menos copias y cada una con su propio comportamiento.
- Medallas compartidas con Huentitán y Metro L3 (problema 15).

### Fase 4 · La Calzada
Nombre de la calzada (pregunta 1), continuidad con la llegada de la Ruta 6 y revisión de la persecución en teléfono.

### Fase 5 · El Mar (3 tramos)
- El tramo 2 no tiene jefe: confirmar si es a propósito.
- Continuidad del recuerdo con Papito Estoker.
- Revisar la «Marea».

### Fase 6 · El Espacio (1 tramo)
Duración y ritmo de un mundo de un solo tramo; Supernova y jetpack.

### Fase 7 · Cascadas del Cielo (3 tramos)
Obby sin jefes: ¿falta un cierre? Revisar los textos Blox, el paracaídas y los talleres en teléfono.

### Fase 8 · El final
- Epílogo en Puente Grande a la medianoche.
- Escena post-créditos.
- **Créditos**: hoy están vacíos a propósito; los nombres los da el usuario.

### Transversal (se hace a lo largo de las fases)
- Un módulo «fever» común con una «piel» por mundo, en lugar de 7 copias.
- Un solo formato de etiqueta de tramo en el HUD y una sola fuente de nombres.
- Catálogo de jefes consolidado.
- Controles táctiles solo en pantallas táctiles.
- Plurales en el HUD.
- ZIP más ligero (problema 22): sacar del paquete los PNG que tienen `.webp` y nadie pide, más `reports/` y `work/`,
  comprobando antes en navegador que ninguna pantalla los use.

## 6. Preguntas abiertas para el usuario

Bloquean partes de las fases indicadas; no se cambian sin respuesta.

1. **¿Calzada Olímpica o la calzada de Parque Agua Azul / Mi Macro Calzada?** El guion de la base dice «Calzada
   Olímpica»; la misión usa Agua Azul, Avenida Alcalde y Mi Macro Calzada. *(Fase 4)*
2. **Tono:** ¿se quedan «motín», «tirar a matar», «masacre», «cárteles» y «francotiradores», o se suaviza para el público
   del juego? *(diálogos del guion: solo se tocan con tu visto bueno)*
3. **Nombres en pantalla:** ¿«ESTOKER (FELIPE)» o «PAPITO ESTOKER»? ¿«SOFÍA · LA NIÑA TÓXICA» o «SOFÍA»?
4. **Nombre de la escuela:** ¿Escuela Benito Juárez (como dice el arte)? ¿Es primaria o secundaria? *(Fase 2)*
5. **Guadalajara de noche:** ¿los 14 tramos de noche, o se aceptan algunos al atardecer? *(Fase 3)*
6. **Créditos:** ¿qué nombres y roles van? *(Fase 8)*
