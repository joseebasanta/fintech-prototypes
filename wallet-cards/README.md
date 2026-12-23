# Wallet cards · Prototipo

Cuatro tarjetas de wallet en una cuadrícula de 2 × 2. Al tocar una, crece y las otras tres pasan a una fila debajo; al tocarla de nuevo, todo vuelve a su lugar. Recreado a partir de una grabación de referencia, con React, TypeScript, Vite y [Motion](https://motion.dev).

## Ejecutar

Requiere Node.js 24. Desde la raíz del repositorio:

```sh
cd wallet-cards
npm ci
npm run dev
```

Abrir [http://127.0.0.1:5175](http://127.0.0.1:5175). También: `npm run typecheck`, `npm run build` y `npm run preview`.

## Estructura

- `src/data.ts`: nombres, saldos, colores y direcciones de ejemplo (no son cuentas reales).
- `src/layout.ts`: medidas de los tres tamaños de tarjeta (cuadrícula, abierta y pequeña) y su posición.
- `src/WalletCard.tsx`: la tarjeta, el resorte y el cambio entre `•••` y las acciones.
- `src/icons.tsx`: logos de los tokens (USDC, USDT y EURC), copiar y `•••`.
- `src/glass/`: los seis iconos de vidrio. `geometry.ts` tiene las formas, `tones.ts` los colores y `GlassIcon.tsx` los dibuja: `<GlassIcon name="vault" tone="green" />`.
- `icons.html`: galería con todos los iconos en los cuatro tonos ([/icons.html](http://127.0.0.1:5175/icons.html)).
- `src/styles.css`: los cuatro tonos (rosa, naranja, verde y azul) y el efecto de vidrio suave.

## Movimiento

- Un solo resorte sin rebote (`stiffness` 730, `damping` 54) mueve la tarjeta y su contenido. Para cambiar la velocidad sin añadir rebote, mantener `damping` = 2 × √`stiffness`.
- Se animan el ancho y el alto reales, así que el texto y las esquinas no se deforman. Se puede interrumpir en cualquier momento.
- La tarjeta que se abre pasa por debajo de las demás, como en la referencia.
- Con “reducir movimiento” activado, las tarjetas cambian de lugar sin desplazarse.

## Decisiones que no aparecen en la grabación

- Tocar una tarjeta pequeña abre esa directamente. Escape cierra la abierta.
- “Copy Address” copia la dirección de ejemplo y muestra “Copied”.
- El nombre, el saldo y “Copy Address” usan SF Pro Rounded. La licencia de Apple no permite incluirla, así que se toma del dispositivo; donde no existe se usa Nunito.
- El color, el borde degradado, los iconos y los logos de tokens vienen del diseño en Figma, no de la grabación. Los saldos son de ejemplo.
