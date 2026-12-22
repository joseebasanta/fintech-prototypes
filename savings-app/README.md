# Savings · Prototipo desde Figma

Aplicación independiente en React, TypeScript y Vite: el home de ahorro con la hoja “Add Money”, a partir del frame [Home + Add Money](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5909-23681). Referencia de **375 × 812 px**. Tipografía **Nunito** (servida desde `@fontsource-variable/nunito`, sin peticiones a Google Fonts); solo la barra de estado usa SF Pro, como iOS.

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

- La hoja “Add Money” está abierta al cargar, como en el frame. Se cierra con la X, tocando el fondo, con Escape o deslizándola hacia abajo (Base UI Drawer). Tocar el saldo la vuelve a abrir (el frame no tiene un botón “Add”), y cada apertura empieza en $5.
- Elegir un importe ($5, $10, $20, $50, $100) actualiza el importe grande y la línea verde: “+$0.80 / year with this deposit” es el importe por el 4,00 % anual.
- “Custom” oculta los importes, sube la hoja y muestra el teclado numérico (el mismo de `fintech-app`). Las cifras entran como centavos (1, 2, 5, 0 → $12.50; máximo 7 cifras), ⌫ borra, y el teclado físico también escribe. Tocar el importe, Enter o Escape guardan el teclado; “Continue” se desactiva con $0.00.
- “Continue” cierra la hoja y, cuando termina de bajar, el saldo y “$9.62 / year” ruedan a sus nuevos valores (NumberFlow) y aparece un aviso “Added $12.50 to your balance”. Se guarda solo en memoria: al recargar vuelve a $240.54.
- Bajo el saldo, la tarjeta “Future projection” (basada en la pantalla del mismo nombre de Aave en Mobbin, no está en el frame): el valor estimado de todo el saldo, con los depósitos incluidos, al 4,00 % anual en el año elegido, de hoy a 30 años. El valor va en una etiqueta negra que se mueve con el asa, para que el saldo sea el único número grande de la pantalla. La franja gris es el dinero que ya hay y la zona sobre ella, los intereses; las dos filas de abajo (saldo actual e intereses) suman ese valor. El año se elige arrastrando sobre la curva, con los chips 1Y–30Y o con las flechas del teclado. Tras un depósito, la curva sin ese depósito queda punteada.
- El botón “Add Money” de abajo (tampoco está en el frame) abre la hoja, igual que tocar el saldo.
- Los botones de perfil e informes muestran un aviso: no forman parte del prototipo todavía.
- Con movimiento reducido la hoja aparece con un fundido y las cifras cambian sin rodar.

## Estructura

- `src/HomeScreen.tsx`: barra de estado, botones de vidrio, saldo y estado del depósito.
- `src/GrowthProjection.tsx`: proyección de crecimiento (curva SVG, asa arrastrable y chips de año).
- `src/AddMoneySheet.tsx`: hoja “Add Money”: importe, rendimiento, importes rápidos, teclado y “Continue”.
- `src/Numpad.tsx`, `src/RollingNumber.tsx`: copiados de `fintech-app` para que las apps sigan siendo independientes.
- `src/data.ts`: saldo inicial, APY e importes de ejemplo. `src/money.ts`: rendimiento y formatos.
- `src/ui.tsx`: assets, barra de estado, indicador de inicio y botón de vidrio.
- `src/styles.css`: tokens del frame, el visor y los estilos de la pantalla.
- `public/assets/`: los 7 SVG originales de Figma y el marco de iPhone.

## Fidelidad

- El frame dice “5$”; se muestra “$5”, igual que los importes rápidos.
- El degradado metálico del saldo se coloca sobre las cifras con `mix-blend-mode: lighten`, porque NumberFlow dibuja las cifras en un shadow root donde `background-clip: text` no llega. Requiere un fondo liso y claro (el #f7f7f7 del frame).
- El botón “Continue” usa colores medidos en el render de Figma: las capas de Liquid Glass oscurecen el degradado declarado (#e6e7e9 → #060709).
- Los botones de vidrio reproducen el efecto Glass de Figma (sin equivalente en CSS) con degradados medidos en su render a 4x: cuerpo oscuro arriba a la izquierda y blanco abajo a la derecha, borde blanco de 1px y la sombra del frame (0 8px 40px, 22 %). Dependen del fondo #f7f7f7.
- El frame tiene ahora oculta la capa “Modal Overlay”; el prototipo la mantiene cuando la hoja está abierta.

## Vercel

Igual que los otros prototipos, con **Root Directory** `savings-app`.
