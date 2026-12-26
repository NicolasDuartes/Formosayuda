# Ayuda Formosa: parte visual

HTML y CSS puro para el diseño, sin librerías ni instalación. Para verla, abrí `index.html` en el navegador.

## Organización

```
index.html          Inicio
pages/              Las demás páginas
componentes/        Lo que se repite, escrito una sola vez
estilos/            principal.css reúne a los demás
fuentes/  imagenes/
```

| Quiero cambiar... | Archivo |
|---|---|
| Menú, pie, teléfonos de emergencia, localidades o categorías de las listas | `componentes/componentes.js` (arriba de todo) |
| Colores, tipografía y medidas | `estilos/variables.css` |
| Diseño del sitio público | `estilos/estilos.css` |
| Diseño del panel | `estilos/panel.css` |
| Íconos (`icono icono-casa`) | `estilos/iconos.css` |

## Crear una página nueva

Guardala en `pages/`. Hereda el encabezado, el pie y los estilos:

```html
<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Título | Ayuda Formosa</title>
  <link rel="stylesheet" href="../estilos/principal.css">
  <script src="../componentes/componentes.js"></script>
</head>
<body>
  <encabezado-sitio></encabezado-sitio>
  <main class="contenido-principal" id="contenido">
    <div class="contenedor contenido-pagina">
      <volver-inicio></volver-inicio>
      <!-- Contenido -->
    </div>
  </main>
  <pie-sitio></pie-sitio>
</body>
</html>
```

Las páginas del panel usan `<body class="pagina-panel">` y `<menu-panel></menu-panel>`.

Una lista desplegable se completa sola con `<select data-lista="localidades">`.

Los nombres siguen la forma `bloque-parte`: `tarjeta-contacto`, `tarjeta-contacto-nombre`.

## Para quienes programan la lógica

- **Prioridad:** `prioridad-urgente`, `prioridad-alta`, `prioridad-media`, `prioridad-baja`.
- **Estado:** `estado-pendiente`, `estado-en-revision`, `estado-asignado`, `estado-en-camino`, `estado-entregado`, `estado-cancelado`, `estado-duplicado`, `estado-disponible`, `estado-publicado`, `estado-dado-de-baja`. Se usan junto con `etiqueta`.
- **Sin resultados:** en `contactos.html`, quitar `hidden` de `mensaje-sin-resultados`.
- **Quiero ayudar:** los campos de lugar, traslado y matrícula aparecen con CSS (`:has()`). Falta validar que estén completos cuando se muestran y que haya al menos una categoría y una localidad.
- **Formularios:** usan `method="post"` y llevan a la página de confirmación. Cambiar `action` por la dirección del servidor. No usar `get`, porque los datos personales quedarían en la URL.
- **Casillas de categorías:** en los tres formularios están escritas en el HTML, porque de ellas dependen los campos que aparecen y desaparecen.
- **Acceso:** el formulario de coordinadores es solo visual. El panel no está protegido.

## Antes de publicar

- Completar los teléfonos de emergencia, con una fuente oficial, en `componentes/componentes.js`.
- Reemplazar todos los datos ficticios.
- Crear las páginas del pie: Sobre el proyecto, Contacto, Privacidad y Términos.
