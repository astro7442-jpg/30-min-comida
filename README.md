# Reloj 30 (PWA)

Reloj digital rojo sobre fondo negro, con el día de la semana en letras grandes arriba.
El botón rojo **INICIAR** registra un ticket con la hora (y fecha) que marcará el reloj
dentro de 30 minutos.

- Máximo **2 tickets**. Si ya hay 2 y presionas INICIAR, se borran y se registra uno nuevo.
- Los tickets se guardan en el iPhone: al cerrar y volver a abrir la app siguen ahí.
  Si los abres otro día, conservan su hora pero muestran la fecha de hoy.
- Hora en formato de 24 horas.
- Funciona 100% sin internet (service worker). No usa ningún recurso externo.

## Publicar en GitHub Pages
1. Crea un repositorio nuevo (público) y sube todo el contenido de esta carpeta a la raíz.
2. `Settings → Pages` → `Deploy from a branch` → rama `main` → carpeta `/ (root)`.
3. Abre la URL en **Safari** del iPhone → **Compartir → Agregar a inicio**.
4. Abre la app una vez con internet para que quede guardada; después funciona sin conexión.

## Archivos
- `logic.js` — lógica de tickets, cambio de día y formatos.
- `app.js` — reloj de 7 segmentos, botón y pantalla.
- `styles.css`, `index.html`, `manifest.webmanifest`, `service-worker.js`, `icons/`.
