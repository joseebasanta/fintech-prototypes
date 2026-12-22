# Savings · Prototipo desde Figma

Aplicación independiente en React, TypeScript y Vite: el home de ahorro con la hoja “Add Money”, a partir de los frames [Home · Future projection](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5924-923) (el home) y [Home + Add Money](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5909-23681) (la hoja). Referencia de **375 × 812 px**. Tipografía **Nunito** (servida desde `@fontsource-variable/nunito`, sin peticiones a Google Fonts); solo la barra de estado usa SF Pro, como iOS.

## Ejecutar

Requiere Node.js 24. Desde la raíz del repositorio:

```sh
cd savings-app
npm ci
npm run dev
```

- Prototipo: http://127.0.0.1:5175
- Vista sin controles: http://127.0.0.1:5175/?embed=1
- Marco de iPhone 17: http://127.0.0.1:5175/?frame=1 (o el botón “Marco iPhone” abajo a la derecha).
- `npm run typecheck`, `npm run build`, `npm run preview`.

## Qué hace

- La hoja “Add Money” está abierta al cargar, como en el primer frame. Se cierra con la X, tocando el fondo, con Escape o deslizándola hacia abajo (Base UI Drawer). El botón “Add Money” o tocar el saldo la vuelven a abrir, y cada apertura empieza en $5. Se puede cambiar de idea a mitad de cualquier animación: si se reabre mientras baja conserva lo elegido, y tocarla mientras baja la atrapa (`catchSheet` en `src/AddMoneySheet.tsx`).
- Elegir un importe ($5, $10, $20, $50, $100) actualiza el importe grande y la línea verde: “+$0.80 / year with this deposit” es el importe por el 4,00 % anual.
- “Custom” oculta los importes, sube la hoja y muestra el teclado numérico (el mismo de `fintech-app`). Las cifras entran como centavos (1, 2, 5, 0 → $12.50; máximo 7 cifras), ⌫ borra, y el teclado físico también escribe. Tocar el importe, Enter o Escape guardan el teclado; “Continue” se desactiva con $0.00.
- “Continue” cierra la hoja y, mientras termina de bajar, el saldo y “$9.62 / year” ruedan a sus nuevos valores (NumberFlow). Un instante después responde la proyección (etiqueta y curva punteada) y por último aparece el aviso “Added $12.50 to your balance”; las dos filas de abajo cambian sin animación, porque repiten esos valores. Los tiempos están al principio de `src/HomeScreen.tsx` y en `answer` (`src/GrowthProjection.tsx`). Se guarda solo en memoria: al recargar vuelve a $240.54.
- Bajo el saldo, la tarjeta “Future projection” (basada en la pantalla del mismo nombre de Aave en Mobbin): el valor estimado de todo el saldo, con los depósitos incluidos, al 4,00 % anual en el año elegido, de hoy a 30 años. El valor va en una etiqueta que se mueve con el asa, de la que baja una barra gris hasta el pie del gráfico, para que el saldo sea el único número grande de la pantalla. La franja gris es el dinero que ya hay y la zona sobre ella, los intereses (la curva empieza en la franja, no en cero, así que su forma es la misma con cualquier saldo); las dos filas de abajo (saldo actual e intereses) suman ese valor. El año se elige arrastrando sobre la curva (el asa crece un poco al tomarla y sigue al dedo; al soltar se ajusta al año más cercano, un gesto rápido la lanza más lejos y en los extremos ofrece resistencia) o con las flechas del teclado. Tras un depósito, la curva sin ese depósito queda punteada.
- En un teléfono de verdad (pantalla táctil de hasta 480 px) la app ocupa toda la pantalla: sin marco, sin la barra de estado ni la de inicio dibujadas, y el contenido respeta el notch y la barra de inicio reales (`phoneLayout` en `src/App.tsx`). Desde “Añadir a pantalla de inicio” se abre sin las barras del navegador. `?embed=1` muestra siempre el frame tal como está en Figma.
- Los botones de perfil e informes muestran un aviso: no forman parte del prototipo todavía.
- Con movimiento reducido la hoja aparece con un fundido y las cifras cambian sin rodar.

## Estructura

- `src/HomeScreen.tsx`: barra de estado, botones de vidrio, saldo y estado del depósito.
- `src/GrowthProjection.tsx`: proyección de crecimiento (curva SVG, asa arrastrable y etiqueta con el valor).
- `src/useYearSlider.ts`: física del arrastre del asa; los valores para ajustarla (lanzamiento, resistencia, resorte) están al principio.
- `src/AddMoneySheet.tsx`: hoja “Add Money”: importe, rendimiento, importes rápidos, teclado y “Continue”.
- `src/Numpad.tsx`, `src/RollingNumber.tsx`: copiados de `fintech-app` para que las apps sigan siendo independientes.
- `src/data.ts`: saldo inicial, APY e importes de ejemplo. `src/money.ts`: rendimiento y formatos.
- `src/ui.tsx`: assets, barra de estado, indicador de inicio y botón de vidrio.
- `src/styles.css`: tokens del frame, el visor y los estilos de la pantalla.
- `public/assets/`: los 9 SVG originales de Figma y el marco de iPhone.

## Fidelidad

- El frame dice “5$”; se muestra “$5”, igual que los importes rápidos.
- En el frame el asa está 3 px a la izquierda de la línea de 10 años; aquí va justo sobre el año elegido. La barra gris bajo el asa tampoco está en el frame.
- En el render de Figma, las esquinas inferiores de la tarjeta salen cortadas por la sombra; aquí son redondas (32 px), como indica la capa.
- Los botones “Add Money” y “Continue” usan colores medidos en el render de Figma: el efecto Glass oscurece el degradado declarado (#e6e7e9 → #060709) y lo curva en los extremos.
- Los botones de vidrio reproducen el efecto Glass de Figma (sin equivalente en CSS) con degradados medidos en su render a 4x: cuerpo oscuro arriba a la izquierda y blanco abajo a la derecha, borde blanco de 1px y la sombra del frame (0 8px 40px, 22 %).
- El frame tiene ahora oculta la capa “Modal Overlay”; el prototipo la mantiene cuando la hoja está abierta.

## Vercel

Igual que los otros prototipos, con **Root Directory** `savings-app`.
