# Banesco · Prototipo desde Figma

Dos pantallas editables en React + TypeScript + CSS. Referencia de 375 × 812 píxeles; el visor escala la pantalla para que quepa en la ventana.

El desenfoque inferior del home tiene 168 px de alto; el del comprobante conserva 200 px.

## Ejecutar

```sh
cd banesco-figma
nvm use # Opcional, si tienes nvm instalado
npm ci
npm run dev
```

Abrir http://127.0.0.1:5173. El servidor se limita a la máquina local.

- Inicio: http://127.0.0.1:5173/#home
- Comprobante: http://127.0.0.1:5173/#comprobante
- Sin controles del visor: http://127.0.0.1:5173/?embed=1#home
- Producción: `npm run build`; los archivos resultantes quedan en `dist/`.

## Dónde iterar

- `src/App.tsx`: pantallas, componentes reutilizables, navegación y acciones.
- `src/styles.css`: tokens, medidas, tipografía, material de vidrio y efectos.
- `src/data.ts`: nombre, saldos, cuentas, movimientos y comprobante.
- `public/assets/`: 24 assets originales, guardados localmente. No hay dependencias de URLs temporales en la aplicación.
- `design-reference/`: referencias locales de lectura obtenidas de Figma; se excluyen de Git y de la compilación. No son necesarias para ejecutar el proyecto.

## Interacciones

“Enviar” y “Pagomovil” abren el comprobante como puente provisional entre los dos frames. “Volver al inicio” regresa al home. Se pueden añadir las pantallas intermedias sin cambiar las tarjetas o el comprobante.

Las cuentas se desplazan horizontalmente con gesto, trackpad o flechas del teclado al enfocar el carrusel. Los movimientos pueden desplazarse verticalmente y la navegación inferior permanece fija.

Copiar referencia usa el portapapeles del navegador. Compartir abre una vista previa que permite compartir mediante el sistema cuando está disponible, copiar como alternativa o descargar un archivo de texto. El archivo exportado se identifica como un comprobante de prototipo. El prototipo no realiza pagos ni se conecta a un banco.

Los controles sin una pantalla diseñada muestran información breve. Mi QR abre un panel explicativo; todavía no genera un QR de pago.

## Fidelidad y límites

Fuentes: [Banesco home](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-25800) y [Banesco transaction](https://www.figma.com/design/QX0nd3vScvln0yTmSlPIoL/01.-Porfolio?node-id=5799-25985).

Se preservan los importes y textos de cada frame, incluso la diferencia entre el saldo de la cabecera y el saldo total. El comprobante es independiente de los movimientos de ejemplo del home.

SF Pro se obtiene de la fuente del sistema en dispositivos Apple. En otros sistemas se utiliza la alternativa sans-serif disponible, con posibles diferencias de ancho. No se distribuye un archivo de fuente de Apple.

Los iconos y el fondo se toman de los assets originales. Los efectos de vidrio y desenfoque progresivo se aproximan con CSS y pueden diferir de Figma y del material nativo de iOS. La referencia Code Connect para `LiquidGlassRegularSmall` no incluía un import ni una dependencia disponible; el proyecto contiene una implementación local con ese nombre.

Las exploraciones anteriores de la carpeta principal no fueron modificadas. Las pantallas de la fintech quedan pendientes de recibir sus enlaces.

## Validación

- Compilación estricta de TypeScript y build de Vite.
- Inspección visual de las dos pantallas y geometría de referencia de 375 × 812 en el navegador.
- Comprobación de carga y dimensiones de todos los iconos visibles y del fondo.
- Navegación de ida y vuelta; carrusel con teclado; panel de compartir; acción de copiar referencia; acción de descarga; cierre del panel con Escape.
- Compartir a otra aplicación no se ejecutó durante la revisión.
