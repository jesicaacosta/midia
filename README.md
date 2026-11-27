# Mi Día

Mi Día es un organizador personal para planificar tareas, agruparlas por áreas de la vida y consultar la agenda en distintas escalas de tiempo. Está pensado para usarse desde el navegador, tanto en escritorio como en dispositivos móviles.

> **Estado del proyecto:** aplicación de frontend estática. No requiere cuenta ni servidor de datos. La información se guarda en el navegador donde se utiliza.

## Contenido

- [Qué permite hacer](#qué-permite-hacer)
- [Cómo funciona](#cómo-funciona)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo ejecutar la aplicación](#cómo-ejecutar-la-aplicación)
- [Datos y privacidad](#datos-y-privacidad)
- [Personalización y mantenimiento](#personalización-y-mantenimiento)
- [Mejoras futuras](#mejoras-futuras)
- [Actualizaciones y publicación](#actualizaciones-y-publicación)

## Qué permite hacer

### Organizar el día

- Consultar las tareas asignadas a la fecha de hoy, ordenadas por hora.
- Ver el avance del día y marcar tareas como completadas o pendientes.
- Crear tareas desde el inicio: elegir una tarea ya guardada, asociarla a una actividad o crear una tarea general.

### Agrupar tareas por actividades

- Crear actividades para organizar áreas personales, por ejemplo, trabajo, estudio o salud.
- Asignar nombre e ícono a cada actividad y administrar las tareas asociadas.
- Mantener tareas sin fecha para usarlas como pendientes y agendarlas más adelante.

### Planificar y consultar la agenda

- Consultar la agenda por día, semana, mes o año.
- Asignar fecha, hora y duración a una tarea, o quitarla de la agenda sin eliminarla.
- Mover tareas entre fechas y horas arrastrándolas en las vistas compatibles.
- Revisar las tareas de un día desde las vistas de mes y año.

### Editar tareas y notas

- Cambiar título, actividad, duración, fecha, hora, ícono y estado.
- Agregar notas con bloques de texto, títulos, listas, listas de tareas, citas, enlaces y separadores.
- Adjuntar una portada a una tarea o actividad desde un archivo, pegándola, arrastrándola o usando un enlace directo a una imagen.

### Personalizar la apariencia

- Elegir tema automático, claro u oscuro.
- Cambiar el color principal, la densidad de la interfaz y el tamaño del texto.
- Configurar la hora de inicio y finalización del día en la agenda.
- Mostrar u ocultar la portada y administrar sus imágenes, textos y orden.

La interfaz se adapta a pantallas pequeñas. El menú **Desarrollador** muestra los datos de contacto configurados en el código.

## Cómo funciona

Mi Día usa HTML, CSS y JavaScript ejecutados directamente en el navegador. No utiliza un framework ni necesita compilarse para funcionar.

1. Cada página HTML carga los mismos archivos JavaScript en un orden establecido.
2. `js/core.js` define el estado inicial, las preferencias, las utilidades y las funciones de persistencia.
3. `js/modules/features.js` dibuja la portada, las tareas, las actividades y las vistas de agenda.
4. `js/modules/events.js` conecta los controles de la interfaz con las acciones: crear, editar, completar, mover y eliminar elementos.
5. `js/app.js` inicia el renderizado y muestra el contenido correspondiente a cada página.
6. El estado se serializa como JSON en el almacenamiento local del navegador con la clave `miDia5`.

El estado contiene las actividades, las tareas, las preferencias visuales y la vista seleccionada de la agenda. Las páginas de `pages/` comparten la misma aplicación; la página de personalización abre sus preferencias al cargarse y la página del desarrollador presenta los datos configurados.

## Estructura del proyecto

```text
.
├── index.html                    # Inicio: vista de hoy
├── pages/
│   ├── activities.html           # Página de actividades
│   ├── agenda.html               # Página de agenda
│   ├── settings.html             # Página de personalización
│   └── contact.html              # Información del desarrollador
├── assets/
│   ├── css/app.css               # Estilos y diseño adaptable
│   └── images/                   # Portadas y logo
└── js/
    ├── core.js                   # Estado, preferencias y persistencia
    ├── app.js                    # Inicialización
    └── modules/
        ├── features.js           # Renderizado de las funciones
        └── events.js             # Interacciones y edición
```

## Cómo ejecutar la aplicación

No hay que instalar dependencias ni ejecutar un paso de compilación. Se recomienda servir la carpeta con un servidor HTTP local para que las rutas y los recursos funcionen igual que en un sitio publicado.

Desde la carpeta del proyecto, ejecutá:

```bash
python -m http.server 8000
```

Después abrí [http://localhost:8000](http://localhost:8000). Para detener el servidor, usá `Ctrl+C` en la terminal.

También se puede usar cualquier otro servidor estático. La aplicación no incluye una suite de pruebas automatizadas ni comandos de build.

## Datos y privacidad

- Los datos permanecen en `localStorage` del navegador; no se envían a un servidor de Mi Día.
- El almacenamiento pertenece al navegador, perfil y origen del sitio utilizados. No se comparte automáticamente entre dispositivos o navegadores.
- Borrar los datos del sitio o usar una sesión privada puede eliminar la información guardada. Actualmente no hay una función incorporada de exportación o copia de seguridad.
- Las imágenes cargadas también pueden guardarse dentro de los datos locales del navegador.
- La tipografía se solicita a Google Fonts cuando hay conexión; si no está disponible, se utilizan fuentes alternativas del dispositivo.

## Personalización y mantenimiento

### Datos del desarrollador

Editá el objeto `CREATOR` al comienzo de [js/core.js](./js/core.js) para actualizar el nombre y los enlaces públicos. Los enlaces vacíos no se muestran en la interfaz.

### Logo e imágenes

- El logo utilizado en los encabezados está en [assets/images/logo.svg](./assets/images/logo.svg).
- La portada predeterminada está en `assets/images/default-carousel.png`.
- Para reemplazar una imagen, conservá la ruta esperada o actualizá también la referencia que la carga en `js/core.js`.

### Cambios en el código

- Los estilos compartidos y adaptables están en `assets/css/app.css`.
- Las funciones de interfaz están en `js/modules/features.js`.
- Los eventos y controles están en `js/modules/events.js`.
- Las páginas secundarias están en `pages/`; cuando agregues una, mantené correctamente las rutas relativas a `assets/` y `js/`.

La app usa el esquema de datos guardado bajo `miDia5`. Si una actualización cambia la estructura de tareas, actividades o preferencias, agregá una migración compatible con datos existentes antes de publicarla. En esta versión no hay un sistema general de versiones o migraciones del almacenamiento.

## Mejoras futuras

Estas son propuestas; todavía no forman parte de la aplicación:

1. **Respaldo de datos:** permitir exportar e importar la información en JSON y avisar claramente si el almacenamiento local falla o se queda sin espacio.
2. **Pruebas automatizadas:** cubrir creación y edición de tareas, persistencia, navegación y las vistas de agenda; agregar una comprobación visual en móvil y escritorio.
3. **Búsqueda y filtros:** encontrar tareas por texto, actividad, estado y fecha.
4. **Tareas recurrentes y recordatorios:** facilitar rutinas y ofrecer avisos opcionales con permiso explícito del navegador.
5. **Sincronización entre dispositivos:** diseñar un servicio con cuentas, almacenamiento remoto, resolución de conflictos y controles de privacidad antes de introducirlo.
6. **Uso sin conexión e instalación:** evaluar una PWA con caché de recursos y una estrategia segura para actualizar la aplicación.
7. **Evolución técnica:** modularizar JavaScript con módulos ES, centralizar componentes compartidos de las páginas y documentar las migraciones de datos.

Se recomienda priorizar las copias de seguridad y las pruebas antes de añadir sincronización: son pasos importantes para proteger los datos personales que hoy existen solo en el navegador.

## Actualizaciones y publicación

Para publicar una actualización de esta versión:

1. Actualizá los archivos HTML, CSS, JavaScript o imágenes necesarios.
2. Probá la app localmente desde `index.html` y recorriendo las páginas del menú.
3. Comprobá creación, edición, finalización y movimiento de tareas; también las vistas día, semana, mes y año, las preferencias y la adaptación a móvil.
4. Si cambió el formato de los datos, probá la migración con información guardada por una versión anterior.
5. Publicá la carpeta completa en un alojamiento de sitios estáticos.

El logo apunta a `/index.html`, por lo que la aplicación debe publicarse en la raíz del dominio o configurarse el alojamiento para que esa ruta lleve al inicio. Si se publica bajo una subruta, actualizá ese enlace.

Como el proyecto no tiene backend, instalación de paquetes ni proceso de build, una actualización consiste en desplegar los archivos estáticos. Conservá el almacenamiento `miDia5` de quienes ya usan la app y no cambies su estructura sin una migración.
