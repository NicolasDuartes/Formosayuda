# Ayuda Formosa

HTML y CSS puro para el diseño, con JavaScript para los datos. Para verla, hace falta un servidor local, por ejemplo Live Server en VS Code. Abriendo el archivo directamente no se cargan los datos.

## Organización

```
index.html          Inicio
pages/              Las demás páginas
componentes/        Lo que se repite, escrito una sola vez. Lo usan todas las páginas
js/                 Conexión y lógica de cada página
supabase/           SQL de la base, ya aplicado
estilos/            principal.css reúne a los demás
fuentes/  imagenes/
```

| Quiero cambiar... | Archivo |
|---|---|
| Mail y WhatsApp de sugerencias | `pages/sugerencias.html` |
| Menú, teléfonos de emergencia, barrios o categorías de las listas | `componentes/componentes.js` (arriba de todo) |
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

Una lista desplegable se completa sola con `<select data-lista="unidades">`. Para elegir barrio, `<selector-barrios>` incluye el buscador.

Los nombres siguen la forma `bloque-parte`: `tarjeta-contacto`, `tarjeta-contacto-nombre`.

## Para quienes programan la lógica

- **Prioridad:** `prioridad-urgente`, `prioridad-alta`, `prioridad-media`, `prioridad-baja`.
- **Estado:** `estado-pendiente`, `estado-en-revision`, `estado-asignado`, `estado-en-camino`, `estado-entregado`, `estado-cancelado`, `estado-duplicado`, `estado-disponible`, `estado-publicado`, `estado-dado-de-baja`. Se usan junto con `etiqueta`.
- **Página:** `data-pagina` en `<body>` indica qué función de `js/app.js` se ejecuta.
- **Publicación (política A):** las necesidades y los contactos se publican automáticamente (moderación posterior). "Verificado" significa que la coordinación revisó los datos. Para sacar un contacto, poner `estado` en `dado-de-baja`; para ocultar una necesidad, `publicada` en `false`.
- **Valores:** en la base se guarda `agua-potable`, y `legible()` muestra "Agua potable".
- **Colores de las categorías:** cada una tiene su clase, como `categoria-fletes`, y sus colores en `variables.css`. Al sumar una categoría, agregar los dos.
- **Borrar o editar una tarjeta:** al publicarla, la persona recibe un enlace privado con `#codigo`. Desde el mismo dispositivo también ve "Borrar mi tarjeta" y "Editar mi tarjeta" en Contactos. Las donaciones reciben un enlace privado para editarlas mientras sigan pendientes; los centros, uno para editarlos o borrarlos, y la coordinación puede hacerlo con cualquiera desde el panel; los pedidos se editan con número y teléfono mientras estén pendientes o en revisión. Los vehículos se eligen en `medio_traslado text[]`.
- **Reportes:** la página existe, pero hoy ningún enlace lleva a ella. Con 3 reportes de conexiones distintas, un contacto sin verificar se da de baja solo. Se ven en el panel, en Contactos.
- **Límite de envíos:** cada 10 minutos y por conexión, 20 pedidos, 10 donaciones, 5 contactos, 5 centros y 10 reportes. Se cambia en `supabase/5-reportes-y-limite.sql`.
- **Netlify:** publica esta carpeta con cada cambio en `main`. La configuración está en `netlify.toml`.
- **Recuperar contraseña:** todavía es solo visual.

## Dar acceso a un coordinador

1. En Supabase, **Authentication > Users > Add user**, con su correo.
2. En **SQL Editor**, con ese mismo correo:

```sql
insert into public.coordinadores
select id from auth.users where email = 'correo@ejemplo.com';
```

## Antes de publicar

- Completar los teléfonos de emergencia, con una fuente oficial, en `componentes/componentes.js`.
- Cargar los centros reales en la tabla `centros`.
- Desactivar el registro público en Authentication.
- Quitar `noindex` de `netlify.toml` para aparecer en Google.
- Crear las páginas del pie: Sobre el proyecto, Contacto, Privacidad y Términos.
