# Fintech · Prototipo desde Figma

Aplicación independiente en React, TypeScript y Vite. Incluye el home, el primer paso de “Convert” y la revisión de un intercambio, con una referencia de **375 × 812 px**. Su código y sus assets están separados del prototipo de Banesco.

## Ejecutar

Requiere Node.js 24. Desde la raíz del repositorio:

```sh
cd fintech-app
nvm use # Opcional, si tienes nvm
npm ci
npm run dev
```

- Home: http://127.0.0.1:5174/#home
- Convert: http://127.0.0.1:5174/#convert
- Confirmation: http://127.0.0.1:5174/#confirmation
- Vista sin controles: http://127.0.0.1:5174/?embed=1#home
- Marco de iPhone 17: http://127.0.0.1:5174/?frame=1#home, o el botón “Marco iPhone” abajo a la derecha. Para grabar la demo: http://127.0.0.1:5174/?embed=1&frame=1#home (solo el teléfono, con un margen de 24 px). El marco es `public/assets/bezel/iphone-17.png` (450 × 920); su pantalla mide 402 × 874, así que el prototipo de 375 × 812 se escala ≈1,079 y se recorta con las esquinas redondeadas de la pantalla. Activar o quitar el marco no reinicia la app.
- Datos de prueba (solo en `npm run dev`): añade `?data=worst`, `?data=empty` o `?data=one` a la URL, o usa el selector “Demo data / Worst case / Empty / One” abajo en el centro (oculto con `?embed=1`, para grabar sin él). “Worst case” usa nombres largos, saldos de $0.00 y de millones, seis activos en una cuenta y un token sin precio (USDG); “Empty” no tiene cuentas ni tokens; “One” tiene una sola cuenta con un activo. Los datos están en `data.ts` y el selector no se incluye en la compilación.
- Comprobar tipos: `npm run typecheck`.
- Compilar: `npm run build`.
- Revisar la compilación: `npm run preview`.

## Estructura

- `src/HomeScreen.tsx`: saldo, accesos, movimientos, cuentas (“Pots” en Figma) y navegación.
- `src/ConvertScreen.tsx`: primer paso de “Convert”: cuenta de origen sin elegir, comisiones y token de destino.
- `src/AssetSheet.tsx`: hoja inferior “Select Asset” con los activos de cada cuenta (Base UI Drawer).
- `src/DestinationModal.tsx` y `src/Keyboard.tsx`: modal “Convert to” con buscador, tokens y teclado (Base UI Dialog).
- `src/FeeSheet.tsx`: hoja flotante “Fees breakdown” con el desglose de comisiones (Base UI Drawer).
- `src/RateSheet.tsx`: hoja inferior “Exchange Rate” con el tipo de cambio y su historial (Base UI Drawer).
- `src/SuccessSheet.tsx`: hoja “Conversion successful” que se cierra sola y lleva al home (Base UI Drawer).
- `src/Numpad.tsx`: teclado numérico para escribir el importe de origen.
- `src/ConfirmationScreen.tsx`: revisión del intercambio y sus controles, sobre el mismo fondo plano (#f2f4f8) que Convert.
- `src/ChromeCard.tsx`: composición de la tarjeta metálica con los SVG originales.
- `src/ui.tsx`: imágenes, barra de estado, tokens, material de vidrio y desenfoque.
- `src/data.ts`: textos e importes de ejemplo, separados de la presentación.
- `src/conversion.ts`: cálculo de comisión, total, tipo de cambio e importe recibido, y el borrador de Convert compartido con la revisión.
- `src/navigation.ts`: pantallas disponibles; se ampliará con los nuevos pasos.
- `src/App.tsx`: visor, marco de iPhone, navegación y mensajes de interacción.
- `src/ScreenStack.tsx`: pila de pantallas al estilo iOS: empujar, volver y deslizar desde el borde, movidos por un resorte.
- `src/spring.ts`: resorte (amortiguación y respuesta, como Apple), proyección del impulso, resistencia en los bordes y velocidad del dedo.
- `src/styles.css`: colores, medidas y estilos propios de la fintech.
- `public/assets/`: 67 archivos originales de Figma guardados localmente.

## Alcance actual y próximos flujos

“Convert” y la pestaña “Exchange” abren el primer paso de Convert. Su flecha vuelve al home y “Continue” lleva a la revisión, cuya flecha regresa a Convert (el botón “Cancel” de Figma se quitó). Tocar la tarjeta “Account” (como en Figma; las cuentas son los “Pots” del home, renombrados “Accounts”) abre la hoja “Select Asset”; se cierra con la X, Escape, tocando el fondo o deslizándola hacia abajo. Elegir un activo cierra la hoja y la tarjeta pasa al estado seleccionado: muestra la cuenta y su saldo (por ejemplo, “Every Day · 520.83 USDC”). Cada cuenta tiene su avatar (`JarAvatar` en `ui.tsx`, solo CSS: degradado del tono y borde superior iluminado, sin sombra exterior): las tres cuentas muestran el mismo icono de hucha del home, cada uno en su color: “Every Day” en amarillo, “Savings” en azul y “Yield” en verde. El mismo avatar aparece en la fila “From account” de la revisión y en las tres cuentas del home. En Figma la tarjeta usa un icono genérico de persona. La tarjeta y el resto del contenido mantienen su posición (el frame de Figma los sube 16 px; se descartó a propósito). Se puede volver a abrir la hoja para cambiar el activo. Tocar la tarjeta “Convert to” abre el modal “Convert to” con buscador, lista de tokens y teclado: el teclado escribe en el buscador (también el teclado físico) y filtra la lista; elegir un token lo muestra en la tarjeta. La lista empieza por Tether (USDT), que no está en el frame de Figma, para poder volver a elegirlo; con cinco tokens la lista se desplaza dentro de la tarjeta y el último asoma con un degradado. Tocar el importe de la tarjeta de origen abre el teclado numérico y “Continue” sube por encima de él: los dígitos entran como centavos (1, 0, 0, 0, 0 → $100.00) porque el teclado no tiene tecla decimal, ⌫ borra el último dígito y el máximo es de 9 dígitos. El teclado físico también escribe; se cierra tocando fuera, con Escape o Enter. Al escribir el importe se recalcula todo al instante: la comisión es el 0,5 % del importe, “Total amount to convert” es el importe menos la comisión y la tarjeta “Convert to” muestra el total multiplicado por el tipo de cambio (por ejemplo, $100.00 de USDT → $0.50 de comisión, $99.50 a convertir y $99.38 de USDC a 0.9988). El tipo de cambio sale de precios de ejemplo en USD de cada token (`conversionPricing` en `data.ts`, no son datos de mercado) y cambia al elegir otro activo de origen o destino; EURC se muestra en €. Sin importe escrito se mantienen los valores de referencia del frame junto al marcador $100.00; el importe recibido necesita un activo de origen para conocer el tipo de cambio. El buscador usa `inputMode="none"` para que en el teléfono no aparezca un segundo teclado; shift, borrar y retorno se dibujan con caracteres Unicode porque en Figma son SF Symbols. Tocar “fee” abre la hoja flotante “Fees breakdown” con cada comisión y su total, repartiendo la línea de comisión del 0,5 % a partes iguales entre “Conversion fee” y “Exchange provider fee” ($0.25 + $0.25 = $0.50 sobre $100, también con el marcador de $100.00 cuando no hay importe), así que el total siempre coincide con esa línea (Figma muestra $0.22 + $0.22 = $0.44); se cierra con la X, Escape, tocando el fondo o deslizándola hacia abajo. Tocar “Rate” abre la hoja “Exchange Rate”: muestra los iconos del par, “1 USDT = 0.9988 USDC” con el tipo de cambio en vivo del par elegido y el historial. El historial conserva la curva, la cuadrícula y el punto de Figma; las etiquetas del eje vertical son las del frame escaladas para que la última (“Today”) sea el tipo actual (con EURC, por ejemplo, van de 0.96309 a 0.92123). Sin activo de origen se muestra el par de referencia del frame (“1 USDT = 0.9997 USDC”). Se cierra con la X, Escape, tocando el fondo o deslizándola hacia abajo. El halo del punto final se recorta en círculo porque Chromium dibuja cuadrada la sombra extendida del SVG. La pestaña “Activity” y “See all” desplazan el home hacia los movimientos; las cuentas inferiores (la tarjeta “Pots” de Figma, renombrada “Accounts” en la app; el código conserva el nombre `pots`) se pueden consultar desplazando la pantalla.

La revisión muestra lo elegido en Convert: título “Confirm conversion of USDT to EURC”, iconos de ambos tokens, importe a convertir, importe recibido, comisión (la línea del 0,5 %), tipo de cambio y cuenta de origen (“From account”, como en Figma). “Continue” queda desactivado (en azul claro sólido, para que no se vea el contenido de detrás) hasta elegir una cuenta y escribir un importe. Si el importe supera el saldo del activo elegido (la comisión sale del propio importe), el importe y la línea del saldo se ponen en rojo (“Only 520.83 USDC available”), el importe se sacude una vez (sin sacudida con movimiento reducido) y “Continue” se desactiva hasta bajar el importe. Lo elegido se guarda en `App`, así que volver desde la revisión conserva el formulario; ir al home con la flecha de Convert empieza uno nuevo. Si se abre la revisión sin activo ni importe (desde el selector de pantallas o un enlace), muestra los valores de referencia del frame. “Confirm” abre la hoja “Conversion successful”: un check verde y “You convert $250 USDT for €229.16 EURC” con los importes reales (sin “.00”, como el frame; sin conversión elegida muestra “$100 USDT for $99.21 USDT”). Se cierra sola a los 4 segundos (si se mantiene pulsada, la cuenta atrás se pausa y al soltar continúa con lo que quedaba, al menos 1,2 s), o antes deslizándola hacia abajo, tocando el fondo o con Escape, y entonces vuelve al home con un Convert nuevo. Cada conversión confirmada aparece arriba en la tarjeta “Activity” del home (por ejemplo, “USDT → EURC · Today, 14:05 · +229.16 EURC / -250.00 USDT”, con los iconos de ambos tokens) y entra con un pequeño deslizamiento la primera vez; la tarjeta sigue mostrando dos filas, así que los movimientos de ejemplo bajan. Es un prototipo: las conversiones se guardan solo en memoria (se pierden al recargar) y no modifican saldos ni cuentas; salir sin confirmar no añade nada.

Para añadir un flujo, incorporar sus pantallas a `navigation.ts`, crear los componentes de cada paso y conectar las rutas desde las acciones actuales. El estado de formularios se añadirá cuando se conozcan sus campos y comportamiento.

### Movimiento

Los cambios de pantalla empujan como en iOS: la pantalla más profunda (Home → Convert → Confirmation) entra desde la derecha sobre la anterior, que se desplaza un 30 % a la izquierda y se oscurece; volver lo invierte. Un solo valor (cuánto se ha desplazado la pantalla de arriba) lo mueve todo, y lo mueve un resorte sin rebote (amortiguación 1, respuesta 0,35 s) en lugar de una duración fija: si se navega o se agarra la pantalla a mitad de camino, sigue desde donde está y a la velocidad que lleva. En Convert y en la revisión se puede volver deslizando desde el borde izquierdo (los primeros 20 px), con el dedo o con el ratón: la pantalla sigue al dedo 1:1 desde donde se agarró, ofrece resistencia si se tira hacia la izquierda y, al soltar, decide por adónde va el gesto (la posición más la proyección de la velocidad, como el desplazamiento de iOS), no por dónde se soltó: un golpe rápido basta para volver y un arrastre corto vuelve a su sitio, siempre continuando con la velocidad del dedo. Un toque en la flecha dentro de esa franja sigue funcionando como toque. La pantalla que se revela no se vuelve a montar al confirmar. Como en iOS, la barra de estado y el indicador de inicio no se mueven durante el cambio: cada pantalla oculta los suyos y una copia fija queda encima hasta que la pantalla nueva se asienta. Si se navega a mitad de una transición, la capa que se mueve da la vuelta desde donde está. La pantalla que sale queda montada e inerte hasta que termina; por eso el formulario de Convert se reinicia al salir del home y no al volver a él. En la hoja de éxito, el check entra con un pequeño rebote mientras la hoja aún sube y la frase lo sigue; al volver al home, la nueva fila de Activity entra cuando el home termina de asentarse. Los botones del home, las filas y la flecha de la revisión se encogen un poco al pulsarlos; la cuenta y el token elegidos aparecen con un fundido breve, y el estado de saldo insuficiente pasa a rojo con una transición. Las hojas usan la curva de un resorte sin rebote (respuesta 0,3 s, como las hojas de iOS) en `linear()`, que se asienta en 441 ms; Base UI acorta la animación según la velocidad del gesto. Se cierran más rápido de lo que se abren (350 ms). Al estirar una hoja inferior por encima de su posición abierta, Base UI ofrece resistencia y la hoja continúa por debajo del borde de la pantalla, así que no aparece un hueco. Además, los botones de texto se atenúan al pulsarlos y recuperan la opacidad con una transición, y los avisos (toasts) suben a su sitio en lugar de aparecer de golpe. En Safari para iPhone, deslizar desde el borde de la pantalla es también el gesto “atrás” del navegador, que puede adelantarse al de la app; dentro del marco de iPhone en un ordenador, o con la app añadida a la pantalla de inicio, no hay conflicto. Con movimiento reducido, los cambios de pantalla son un fundido de 200 ms, el deslizamiento desde el borde se desactiva (queda la flecha) y las entradas de la hoja de éxito y de las tarjetas no se animan.

En el home la barra de estado queda fija al desplazar la lista, como en iOS; cuando el contenido pasa por debajo aparece un desenfoque suave detrás de ella (sin desenfoque con transparencia reducida).

Las cifras de Convert ruedan al cambiar (`RollingNumber.tsx`, con [NumberFlow](https://number-flow.barvian.me)): la comisión, el total, el tipo de cambio y el importe recibido giran dígito a dígito con cada tecla, todos a la vez. El giro sigue un muelle sin rebote (respuesta 0,9 s, 1170 ms, con un fundido de 600 ms) para que los dígitos entren y se asienten con suavidad; una tecla nueva se suma al giro en curso sin reiniciarlo. El importe que se escribe no gira: responde a cada tecla al instante (las cifras cambian en su sitio, las nuevas aparecen con un fundido de 160 ms y el símbolo y el punto se desplazan en 200 ms). Al escribir la primera cifra las demás ruedan desde los marcadores de Figma ($0.50, $99.95, $100.00) y vuelven a ellos al borrar. NumberFlow añade un margen arriba y abajo para el degradado de los bordes; `styles.css` lo compensa para que las tarjetas mantengan su altura. Los lectores de pantalla leen una copia en texto plano y con movimiento reducido las cifras cambian sin animación.

### En el teléfono

`index.html` no bloquea el zoom y deja que el teclado del sistema reduzca la vista en Android (`interactive-widget=resizes-content`). La barra del navegador usa `#c4d2e1`, el color de la parte superior del home, y la app se declara solo en modo claro. En `styles.css`: sin destello gris al tocar, sin ajuste automático del tamaño de letra al girar, sin “tirar para recargar” ni rebote de la página (las hojas y el home se desplazan por su cuenta), toques inmediatos (`touch-action: manipulation`) y los botones no seleccionan su texto al mantenerlos pulsados. En pantallas táctiles el buscador del modal usa 16 px en lugar de los 14 px de Figma para que iOS no amplíe la página al enfocarlo. No se usa `viewport-fit=cover`: el prototipo dibuja su propia barra de estado e indicador de inicio, así que queda dentro del área segura. Estos ajustes solo se pueden confirmar en un teléfono real.

## Referencias y fidelidad

- [Home](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-26052).
- [Convert — Choose source account](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-26946).
- [Convert — Select source asset (Modal)](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-30877).
- [Convert — Source account selected](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-26953).
- [Convert — Select destination asset (Modal)](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32220).
- [Convert — Fees breakdown (Modal)](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32898).
- [Convert — Exchange rate (Modal)](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5827-34625).
- [Convert — Enter source amount](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-26960).
- [Convert — Conversion successful](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5826-32996).
- [Convert — Review and confirm](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5817-28761) (sustituye al frame anterior [Confirmation](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-26118), que tenía el fondo desenfocado del home).

Se corrigen las erratas de los frames (“Recibe” y “Recive” → “Receive”, “convertion” → “conversion”) y se conservan sus importes de referencia (salvo “$99.95”, que en el cálculo real con 0,5 % de comisión es $99.50); “Contunie” se corrige a “Continue” y la etiqueta del tipo de cambio es “Rate”, como en Figma. El fondo, reflejos, iconos, avatares y tokens son assets originales; las pantallas están construidas con componentes y texto editable.

SF Pro se obtiene del sistema en dispositivos Apple; en otros sistemas se utiliza la fuente sans-serif disponible. El acabado de vidrio y el desenfoque progresivo se aproximan en CSS. La extracción de Code Connect no proporciona una dependencia para `LiquidGlassRegularSmall`; se adapta la implementación visual local ya usada en el repositorio.

`design-reference/` contiene archivos locales de extracción y no se publica ni se necesita para ejecutar la aplicación. No hay URLs temporales de Figma en los recursos de ejecución.

## Vercel

Crear un segundo proyecto conectado al mismo repositorio:

- Framework: **Vite**.
- Root Directory: **fintech-app**.
- Install Command: **npm ci**.
- Build Command: **npm run build**.
- Output Directory: **dist**.
- Node.js: **24.x**.
- Rama de producción: **main**, una vez integrado el pull request.
- Variables de entorno: ninguna necesaria.

Los dos prototipos tienen servidores locales y compilaciones independientes. GitHub Actions valida ambos mediante una matriz de CI.
