# Base de datos

PostgreSQL en Supabase, proyecto `ayuda-formosa` (San Pablo).
`01_tablas_y_permisos.sql` **ya está aplicado**: no hace falta volver a ejecutarlo.

| Tabla | El público puede | Quién la completa |
|---|---|---|
| `centros` | Leer los que tienen `visible` | Coordinadores |
| `necesidades` | Leer las que tienen `visible` | Coordinadores, sin datos personales |
| `contactos` | Leer los que tienen `publicado` y enviar el suyo | Formulario "Quiero ayudar" |
| `pedidos` | Solo enviar | Formularios "Necesito ayuda" (`tipo = ayuda`) y "Quiero donar" (`tipo = donacion`) |

## Trabajo diario, desde el editor de tablas de Supabase

1. **Pedido nuevo:** contactar a la persona y actualizar `estado`. Si hay que publicarlo, crear una fila en `necesidades` con un resumen sin nombre, teléfono ni dirección.
2. **Contacto nuevo:** verificarlo por WhatsApp y marcar `publicado`. La fecha `confirmado_en` se completa sola. En Veterinaria y Salud, pedir también la matrícula.
3. **Centro:** cargarlo y marcar `visible` cuando esté confirmado.

## Para programar

- En la página se usa solo la clave pública (`sb_publishable_...`). La secreta nunca va en el repo.
- Al enviar un formulario, no pedir la fila de vuelta: con supabase-js, usar `insert()` sin `.select()`.
- En `contactos`, pedir las columnas por su nombre. `select("*")` da error, porque las notas internas no son públicas.
- Los valores se guardan como en los formularios: `agua-potable`, `el-colorado`.

## Cuidados

- Los datos de `pedidos` son privados. No subir exportaciones al repo.
- El plan gratuito no incluye copias diarias: exportar las tablas y guardarlas en un lugar privado.
- Al crear una tabla nueva, activar RLS y revisar sus permisos.
