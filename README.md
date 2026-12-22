# Fintech prototypes

Prototipos interactivos de interfaces móviles creados a partir de diseños en Figma. React, TypeScript y Vite, con componentes editables y assets locales.

## Prototipos

- [`banesco-figma/`](./banesco-figma): inicio de Banesco y comprobante de una operación exitosa. Servidor local en el puerto **5173**.
- [`fintech-app/`](./fintech-app): home de la fintech y flujo completo de Convert (elegir cuenta y token, importe, comisiones, tipo de cambio, revisión, confirmación y Activity). Servidor local en el puerto **5174**.

- [`savings-app/`](./savings-app): home de ahorro con la hoja “Add Money” (importes rápidos, importe personalizado con teclado numérico y saldo que se actualiza al continuar). Tipografía Nunito. Servidor local en el puerto **5175**.

Cada aplicación tiene sus componentes, estilos, assets, datos de ejemplo y dependencias. Ambas usan una referencia de **375 × 812 px**.

### Banesco

La aplicación está en [`banesco-figma/`](./banesco-figma). Incluye el inicio de Banesco y un comprobante de operación exitosa, con referencia de **375 × 812 px**. El efecto de desenfoque inferior del inicio mide **168 px**.

Se puede navegar entre las pantallas, desplazar las cuentas, copiar una referencia y abrir una vista para compartir el comprobante de ejemplo. Es un prototipo visual con datos de referencia; no se conecta a servicios bancarios.

## Desarrollo local

Requiere Node.js 24 y npm. Desde la raíz del repositorio:

```sh
cd banesco-figma
nvm use # Opcional, si tienes nvm instalado
npm ci
npm run dev
```

Abrir [http://127.0.0.1:5173](http://127.0.0.1:5173).

```sh
npm run typecheck
npm run build
npm run preview
```

La compilación queda en `banesco-figma/dist/`. Las dependencias y el resultado de la compilación no se versionan.

Para trabajar en la fintech, utiliza los mismos comandos dentro de `fintech-app/`. Su guía está en [`fintech-app/README.md`](./fintech-app/README.md). Para el prototipo de ahorro, dentro de `savings-app/` ([guía](./savings-app/README.md)).

## Conectar a Vercel

Importa `joseebasanta/fintech-prototypes` en Vercel y configura:

Crea un proyecto por aplicación. Para Banesco usa la configuración siguiente; para la fintech cambia **Root Directory** a `fintech-app` (y a `savings-app` para el de ahorro) y conserva el resto de los ajustes.

- **Framework Preset:** Vite.
- **Root Directory:** `banesco-figma`.
- **Node.js Version:** 24.x, también indicada en `package.json`.
- **Install Command:** `npm ci`.
- **Build Command:** `npm run build`.
- **Output Directory:** `dist` (relativa a Root Directory).
- **Production Branch:** `main`.
- **Variables de entorno:** ninguna necesaria para el prototipo actual.

Las pantallas usan navegación por fragmentos (`#home` y `#comprobante`), por lo que no necesitan una regla adicional de reescritura para estas rutas. Los recursos están guardados en `public/assets/`.

Referencias: [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite), [configurar un build](https://vercel.com/docs/builds/configure-a-build).

## Iteraciones

- Mantener `main` como la versión estable.
- Crear ramas `codex/<cambio>` para nuevas pantallas o ajustes.
- Abrir pull requests en borrador, revisar su vista previa y comprobar que CI termine correctamente antes de integrar.
- Mantener los datos editables separados de la presentación. Se ampliará el mismo proyecto con las próximas pantallas.

GitHub Actions ejecuta `npm ci`, la comprobación de TypeScript y el build de **las tres aplicaciones**, en trabajos separados, en cada push a `main` y en cada pull request. Usa Node.js 24, permisos de lectura y acciones fijadas a un commit.

Más información sobre componentes, interacciones y diferencias de renderizado: [documentación del prototipo](./banesco-figma/README.md).
