# Ayuda Formosa: parte visual

HTML y CSS puro, sin JavaScript ni librerías. Para verla, abrí `index.html` en el navegador.

## Estilos

| Archivo | Contenido |
|---|---|
| `estilos/variables.css` | Colores, tipografía y medidas |
| `estilos/iconos.css` | Íconos: `icono icono-casa`, `icono icono-camion`, etc. |
| `estilos/estilos.css` | Todo el sitio público, con índice al comienzo |
| `estilos/panel.css` | Solo las páginas `panel-*.html` y `operacion-asignada.html` |

Los nombres siguen la forma `bloque-parte`: `tarjeta-contacto`, `tarjeta-contacto-nombre`.

## Para quienes programan la lógica

- **Prioridad:** `prioridad-urgente`, `prioridad-alta`, `prioridad-media`, `prioridad-baja`.
- **Estado:** `estado-pendiente`, `estado-en-revision`, `estado-asignado`, `estado-en-camino`, `estado-entregado`, `estado-cancelado`, `estado-duplicado`, `estado-disponible`, `estado-publicado`, `estado-dado-de-baja`. Se usan junto con `etiqueta`.
- **Sin resultados:** en `contactos.html`, quitar `hidden` de `mensaje-sin-resultados`.
- **Quiero ayudar:** los campos de lugar, traslado y matrícula aparecen con CSS (`:has()`). Falta validar que estén completos cuando se muestran y que haya al menos una categoría y una localidad.
- **Formularios:** usan `method="post"` y llevan a la página de confirmación. Cambiar `action` por la dirección del servidor. No usar `get`, porque los datos personales quedarían en la URL.
- **Acceso:** el formulario de coordinadores es solo visual. El panel no está protegido.

## Antes de publicar

- Completar los teléfonos de emergencia con una fuente oficial.
- Reemplazar todos los datos ficticios.
- Crear las páginas del pie: Sobre el proyecto, Contacto, Privacidad y Términos.
