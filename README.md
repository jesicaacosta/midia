# Mi Día — estructura modular

## Inicio
Abrí `index.html` en un navegador. Para probar rutas y navegación de forma más fiel a producción, serví la carpeta con un servidor estático local (por ejemplo `python -m http.server 8000`) y entrá a `http://localhost:8000`.

## Estructura
- `index.html`: página principal Hoy.
- `pages/activities.html`: gestión de actividades.
- `pages/agenda.html`: vistas de agenda.
- `pages/settings.html`: preferencias de usuario.
- `pages/contact.html`: contacto del desarrollador.
- `assets/css/app.css`: estilos compartidos y responsive.
- `assets/images/`: recursos gráficos locales.
- `js/core.js`: estado, configuración, utilidades y persistencia.
- `js/modules/features.js`: funciones de interfaz (Hoy, actividades, agenda, edición, carrusel y preferencias).
- `js/modules/events.js`: eventos, teclado, drag & drop y controles.
- `js/app.js`: inicialización de la aplicación.

## Persistencia
Se conserva `localStorage` en el navegador con la clave `miDia5`. Los datos no se sincronizan entre dispositivos.

## Escalabilidad / siguiente etapa
La estructura separa rutas, estilos, recursos, estado y controladores. Para producción conviene migrar `core.js` a módulos ES (`export/import`), añadir una capa de repositorio/API, autenticación, base de datos, migraciones de esquema, tests y despliegue con rutas configuradas. No se incluye backend ni sincronización en este paquete.
# midia
