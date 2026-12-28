// Cliente de Supabase importado desde supabase.js
import { supabase as db } from './supabase.js';

// Busca el primer elemento del DOM que coincide con el selector
const $ = (s) => document.querySelector(s);
// Escapa caracteres especiales antes de insertar texto en HTML
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Convierte una etiqueta legible en el valor guardado en la base
const slug = (v) => convertirEnValor(String(v ?? ''));
// Ejecuta una consulta de Supabase y lanza su error si falla
const pedir = async (consulta) => { const { data, error } = await consulta; if (error) throw error; return data; };
// Acepta números escritos con +54, 9 o 0 adelante
const sinPrefijos = (t) => String(t).replace(/\D/g, '').replace(/^(?:54)?9?0?/, '');
const wa = (t) => `https://wa.me/549${sinPrefijos(t)}`;
// Con código de área son 10 dígitos. Si faltan, se marca tal como lo escribieron
const llamada = (t) => sinPrefijos(t).length === 10 ? `tel:+549${sinPrefijos(t)}` : `tel:${String(t).replace(/[^\d+]/g, '')}`;
// En la base se guarda "agua-potable" y en la página se muestra "Agua potable". LISTAS viene de componentes.js
const NOMBRES = Object.fromEntries([...Object.values(LISTAS).flat(), 'Otro barrio', 'Toda la ciudad', 'A domicilio', 'En un lugar fijo', 'Ambas', 'Publicado', 'Dado de baja', 'Disponible', 'Asignada'].map((t) => [slug(t), t]));
// Traduce valores slug a etiquetas legibles separadas por coma
const legible = (v) => esc([v].flat().map((x) => NOMBRES[x] ?? x ?? '').join(', '));
// Describe dónde se retira una donación según su modalidad de entrega
const dondeSeRetira = (d) => d.zona ? `Retirar en: ${legible(d.zona)}${d.direccion_retiro ? `, ${esc(d.direccion_retiro)}` : ''}` : 'La lleva quien dona';
// Devuelve el barrio legible de una necesidad
const lugar = (n) => legible(n.barrio);
// La web es solo para Formosa capital
const LOCALIDAD = 'formosa';
// Etiqueta HTML con clase de color según categoría o estado
const chip = (clase, v) => `<span class="etiqueta ${clase}-${slug(v)}">${legible(v)}</span>`;
// Cada categoría tiene su color en estilos.css (categoria-salud, categoria-fletes...)
const pildoras = (categorias) => `<ul class="lista-categorias">${categorias.map((v) => `<li>${chip('categoria', v)}</li>`).join('')}</ul>`;
// Solo se ve en el panel
const verificacion = (c) => c.confirmado_el ? '<span class="etiqueta estado-confirmado">Verificado</span>' : '<span class="etiqueta estado-sin-verificar">Sin verificar</span>';
// Textos legibles de los motivos de reporte
const MOTIVOS = { 'numero-equivocado': 'número equivocado', estafa: 'posible estafa', 'trato-inadecuado': 'trato inadecuado', 'ya-no-ayuda': 'ya no ayuda', otro: 'otro motivo' };
// Muestra los reportes recibidos de un contacto
const reportes = (c) => c.reportes?.length ? `<p class="reportes-contacto">Reportes (${c.reportes.length}): ${c.reportes.map((r) => esc(MOTIVOS[r.motivo] + (r.detalle ? ` (${r.detalle})` : ''))).join('; ')}</p>` : '';
// Botón genérico que dispara una acción por data-accion
const boton = (texto, accion, id) => `<button class="boton boton-secundario" type="button" data-accion="${accion}" data-id="${id}">${texto}</button>`;
// Un centro puede tener teléfono fijo: con el 0 adelante funciona para fijos y celulares
const llamarCentro = (t) => t ? `<a class="boton boton-secundario" href="${sinPrefijos(t).length === 10 ? `tel:0${sinPrefijos(t)}` : `tel:${String(t).replace(/[^\d+]/g, '')}`}">Llamar</a>` : '';
// Botones para escribirle por WhatsApp o llamar a la persona
const enlacesContacto = (t) => `<a class="boton boton-secundario" href="${wa(t)}" target="_blank" rel="noopener">WhatsApp</a><a class="boton boton-secundario" href="${llamada(t)}">Llamar</a>`;

// Códigos para borrar las tarjetas creadas desde este dispositivo: { id: codigo }
const misTarjetas = () => { try { return JSON.parse(localStorage.getItem('misTarjetas')) ?? {}; } catch { return {}; } };
// Guarda el mapa de códigos privados de borrado en localStorage
const guardarMisTarjetas = (tarjetas) => { try { localStorage.setItem('misTarjetas', JSON.stringify(tarjetas)); } catch { /* Sin almacenamiento, queda el enlace para borrar */ } };
// Códigos de los centros agregados desde este dispositivo: { id: codigo }
const misCentros = () => { try { return JSON.parse(localStorage.getItem('misCentros')) ?? {}; } catch { return {}; } };
const guardarMisCentros = (centros) => { try { localStorage.setItem('misCentros', JSON.stringify(centros)); } catch { /* Sin almacenamiento, queda el enlace para editar */ } };
// Datos que se cargan y editan de cada centro
const CAMPOS_CENTRO = ['nombre', 'tipo', 'direccion', 'telefono', 'horario', 'recibe'];
// Los códigos privados son UUID y viajan después de # en el enlace
const esCodigo = (codigo) => /^[0-9a-f-]{36}$/i.test(codigo);
// Borra una tarjeta por su código y quita el registro local
async function borrarTarjeta(codigo) {
  const borrada = await pedir(db.rpc('borrar_contacto', { p_codigo: codigo }));
  guardarMisTarjetas(Object.fromEntries(Object.entries(misTarjetas()).filter(([, c]) => c !== codigo)));
  return borrada;
}

// Muestra mensajes de éxito o error en el formulario
function mensajeFormulario(texto, tipo = 'error') {
  const el = $('.mensaje-formulario');
  if (!el) { if (tipo === 'error') alert(texto); return; }
  el.hidden = !texto;
  el.textContent = texto;
  el.classList.toggle('mensaje-error', tipo === 'error');
}

// Maneja promesas rechazadas sin capturar y muestra el error al usuario
window.addEventListener('unhandledrejection', (e) => { console.error(e.reason); mensajeFormulario(e.reason?.message ?? 'Ocurrió un error. Intentá de nuevo.'); });

// Envuelve el submit del formulario principal: bloquea el botón y entrega FormData
function alEnviar(accion) {
  const f = $('main form');
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    mensajeFormulario('');
    const b = f.querySelector('[type="submit"]');
    b.disabled = true;
    try { await accion(new FormData(f)); } finally { b.disabled = false; }
  });
}
// Exige al menos una opción seleccionada en un grupo de checkboxes
const marcadas = (d, nombre) => { const v = d.getAll(nombre); if (!v.length) throw new Error('Elegí al menos una opción'); return v; };
// Marca los checkboxes cuyo valor aparece en la lista recibida
const marcar = (nombre, valores) => {
  const elegidos = [valores].flat().filter(Boolean);
  document.querySelectorAll(`input[name="${nombre}"]`).forEach((i) => { i.checked = elegidos.includes(i.value); });
};

// Filtra y dibuja una lista según los selectores indicados
function filtrar(lista, filas, pintar, filtros) {
  const dibujar = () => {
    const visibles = filas.filter((fila) => Object.entries(filtros).every(([id, campo]) => {
      const elegido = $('#' + id).value;
      return !elegido || [fila[campo]].flat().some((v) => slug(v) === slug(elegido) || v === 'toda-la-ciudad');
    }));
    $(lista).innerHTML = visibles.map(pintar).join('') || '<li class="tarjeta">No hay resultados.</li>';
  };
  Object.keys(filtros).forEach((id) => $('#' + id).addEventListener('change', dibujar));
  dibujar();
}

// Despacha acciones de los botones data-accion y recarga al terminar
function acciones(mapa) {
  $('main').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-accion]');
    if (!b) return;
    if (await mapa[b.dataset.accion](Number(b.dataset.id)) !== false) location.reload();
  });
}

// Trae las necesidades publicadas ordenadas de más nuevas a más viejas
const publicas = () => pedir(db.from('necesidades').select('id,categoria,localidad,barrio,prioridad,resumen,estado,creado_el,telefono_publico').eq('publicada', true).in('estado', ['pendiente', 'en-revision', 'asignado', 'en-camino']).order('creado_el', { ascending: false }));

// Enrutador por data-pagina: cada método inicializa una página
const paginas = {
  // Necesidades: lista filtrable con botón para ofrecer ayuda
  async necesidades() {
    const filas = await publicas();
    $('.encabezado-resultados .etiqueta').textContent = `${filas.length} publicadas`;
    // Transporte y alojamiento se ofrecen en "Quiero ayudar". Lo ya asignado no lleva botón
    const puedoAyudar = (n) => !['pendiente', 'en-revision'].includes(n.estado) ? '' : `<a class="boton boton-secundario" href="${['transporte', 'alojamiento'].includes(n.categoria) ? 'quiero-ayudar' : 'quiero-donar'}.html">Puedo ayudar</a>`;
    filtrar('.lista-necesidades', filas, (n) => `<li class="tarjeta tarjeta-necesidad">
      <h3 class="tarjeta-necesidad-titulo">${legible(n.categoria)}</h3><p class="tarjeta-necesidad-lugar">${lugar(n)}</p>
      ${chip('prioridad', n.prioridad)}${n.resumen ? `<p>${esc(n.resumen)}</p>` : ''}<p class="tarjeta-necesidad-estado">${chip('estado', n.estado)}</p>
      <div class="grupo-botones">${n.telefono_publico ? enlacesContacto(n.telefono_publico) : ''}${puedoAyudar(n)}</div></li>`,
      { 'filtro-barrio': 'barrio', 'filtro-categoria': 'categoria', 'filtro-prioridad': 'prioridad' });
  },
  // Centros: lista de puntos de ayuda con enlace al mapa
  async centros() {
    // La coordinación puede editar cualquiera. El resto, solo los que agregó desde este dispositivo
    const { session } = (await db.auth.getSession()).data;
    const coordina = session && await pedir(db.rpc('es_coordinador')).catch(() => false);
    const filas = await pedir(db.from('centros').select(`id,nombre,tipo,direccion,telefono,horario,recibe,actualizado_el${coordina ? ',codigo_edicion' : ''}`).eq('visible', true));
    const mios = coordina ? Object.fromEntries(filas.map((c) => [c.id, c.codigo_edicion])) : misCentros();
    $('.lista-centros').innerHTML = filas.map((c) => `<li class="tarjeta tarjeta-centro"><div>
      <h2 class="tarjeta-centro-nombre">${esc(c.nombre)}</h2><p class="tarjeta-centro-tipo">${esc(c.tipo)}</p>
      <div class="tarjeta-centro-datos"><p>${esc(c.direccion)}</p>${c.telefono ? `<p>Teléfono: ${esc(c.telefono)}</p>` : ''}<p>Horario: ${esc(c.horario)}</p><p>Recibe: ${esc(c.recibe)}</p><p class="fecha-actualizacion">Actualizado: ${esc(c.actualizado_el)}</p></div></div>
      <div class="grupo-botones"><a class="boton boton-secundario" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.direccion + ', Formosa, Argentina')}">Ver en el mapa</a>${llamarCentro(c.telefono)}${mios[c.id] ? `<a class="boton boton-secundario" href="editar-centro.html#${mios[c.id]}">Editar o borrar</a>` : ''}</div></li>`).join('') || '<li class="tarjeta mensaje-sin-resultados"><h2 class="titulo-sin-resultados">Todavía no hay centros cargados</h2><p class="texto-secundario">Mientras tanto, podés buscar ayuda directa en Contactos o revisar las necesidades publicadas.</p><div class="lista-accesos"><a class="boton boton-secundario" href="contactos.html">Ver contactos</a><a class="boton boton-secundario" href="necesidades.html">Ver necesidades</a></div></li>';
  },
  // Contactos: lista con medios de traslado y enlaces privados de edición y borrado
  async contactos() {
    const filas = await pedir(db.from('contactos').select('id,nombre,whatsapp,categorias,modalidad,barrios,direccion_lugar,medio_traslado').eq('estado', 'publicado'));
    const mias = misTarjetas();
    filtrar('.lista-contactos', filas, (c) => `<li class="tarjeta tarjeta-contacto">${pildoras(c.categorias)}
      <h2 class="tarjeta-contacto-nombre">${esc(c.nombre)}</h2><div class="tarjeta-contacto-datos"><p>Modalidad: ${legible(c.modalidad)}</p><p>Barrios: ${legible(c.barrios)}</p>${c.direccion_lugar ? `<p>Dirección: ${esc(c.direccion_lugar)}</p>` : ''}${c.medio_traslado ? `<p>Medios de traslado: ${legible(c.medio_traslado)}</p>` : ''}</div>
      <div class="grupo-botones">${enlacesContacto(c.whatsapp)}${mias[c.id] ? `<a class="boton boton-secundario" href="editar-contacto.html#${mias[c.id]}">Editar mi tarjeta</a>${boton('Borrar mi tarjeta', 'borrar', c.id)}` : ''}</div></li>`,
      { 'filtro-categoria': 'categorias', 'filtro-barrio': 'barrios' });
    acciones({ borrar: (id) => confirm('¿Borrar tu tarjeta? No se puede deshacer.') && borrarTarjeta(mias[id]) });
  },
  // Reportar: valida el contacto y envía el motivo del reporte
  async reportar() {
    const id = Number(new URLSearchParams(location.search).get('id'));
    const [contacto] = id ? await pedir(db.from('contactos').select('nombre').eq('id', id).eq('estado', 'publicado')) : [];
    if (!contacto) return location.replace('contactos.html');
    $('.nombre-reportado').textContent = contacto.nombre;
    alEnviar(async (d) => {
      await pedir(db.rpc('reportar_contacto', { p_contacto: id, p_motivo: d.get('motivo'), p_detalle: d.get('detalle') }));
      location.href = 'reporte-recibido.html';
    });
  },
  // Pedir ayuda: crea el pedido y guarda el número en sessionStorage
  pedir() {
    alEnviar(async (d) => {
      const numero = await pedir(db.rpc('crear_pedido', {
        p_nombre: d.get('nombre'), p_telefono: d.get('telefono'), p_localidad: LOCALIDAD, p_barrio: d.get('barrio'),
        p_categorias: marcadas(d, 'necesidad'), p_personas: Number(d.get('cantidad-personas')), p_urgencia: slug(d.get('urgencia')),
        p_descripcion: d.get('descripcion'), p_referencia: d.get('referencia'), p_mostrar_telefono: d.get('mostrar-telefono') === 'si' }));
      sessionStorage.setItem('numeroPedido', numero);
      sessionStorage.setItem('telefonoPublico', d.get('mostrar-telefono'));
      location.href = 'solicitud-recibida.html';
    });
  },
  // Solicitud recibida: muestra el número de referencia y si el teléfono quedó público
  recibida() {
    $('.referencia-valor').textContent = sessionStorage.getItem('numeroPedido') ?? '—';
    const publico = sessionStorage.getItem('telefonoPublico') === 'si';
    $('.aviso-telefono').textContent = publico ? ', con tu teléfono para que te llamen. Si querés sacarlo, tocá “Modificar mi solicitud”' : ', sin tu teléfono';
  },
  // Consultar pedido: valida número y teléfono y guarda el estado
  consultar() {
    const numero = sessionStorage.getItem('numeroPedido');
    if (numero) $('#numero-solicitud').value = numero;
    alEnviar(async (d) => {
      const estado = await pedir(db.rpc('consultar_pedido', { p_numero: d.get('numero-solicitud'), p_telefono: d.get('telefono') }));
      if (!estado) return mensajeFormulario('No encontramos un pedido con esos datos. Revisá el número y el teléfono.');
      sessionStorage.setItem('numeroPedido', d.get('numero-solicitud').trim());
      sessionStorage.setItem('estadoPedido', estado);
      location.href = 'estado-pedido.html';
    });
  },
  // Estado del pedido: muestra el estado guardado o consulta uno nuevo
  estado() {
    const numero = sessionStorage.getItem('numeroPedido');
    const e = sessionStorage.getItem('estadoPedido');
    if (numero) $('#numero-solicitud').value = numero;
    // Dibuja el resultado de estado del pedido
    const mostrar = (estado, num) => {
      $('#estado-etiqueta').innerHTML = chip('estado', estado);
      $('#estado-numero').textContent = num || '';
      $('#resultado-estado').hidden = false;
    };
    if (e) mostrar(e, numero);
    alEnviar(async (d) => {
      const estado = await pedir(db.rpc('consultar_pedido', { p_numero: d.get('numero-solicitud'), p_telefono: d.get('telefono') }));
      if (!estado) { $('#resultado-estado').hidden = true; return mensajeFormulario('No encontramos un pedido con esos datos. Revisá el número y el teléfono.'); }
      sessionStorage.setItem('numeroPedido', d.get('numero-solicitud').trim());
      sessionStorage.setItem('estadoPedido', estado);
      mostrar(estado, d.get('numero-solicitud').trim());
    });
  },
  // Quiero ayudar: publica el contacto con medios de traslado y código privado
  ayudar() {
    alEnviar(async (d) => {
      const fila = { categorias: marcadas(d, 'ayuda'), localidades: [LOCALIDAD], barrios: marcadas(d, 'barrios') };
      for (const c of ['nombre', 'whatsapp', 'modalidad', 'matricula', 'disponibilidad']) fila[c] = d.get(c);
      fila.nombre_lugar = d.get('nombre-lugar');
      fila.direccion_lugar = d.get('direccion-lugar');
      fila.medio_traslado = d.getAll('medio-traslado').length ? d.getAll('medio-traslado') : null;
      fila.codigo_borrado = crypto.randomUUID?.() ?? null;
      const [{ id }] = await pedir(db.from('contactos').insert(fila).select('id'));
      if (fila.codigo_borrado) {
        guardarMisTarjetas({ ...misTarjetas(), [id]: fila.codigo_borrado });
        sessionStorage.setItem('codigoBorrado', fila.codigo_borrado);
      }
      location.href = 'contacto-recibido.html';
    });
  },
  // Contacto recibido: arma los enlaces privados de borrado y edición
  contactoRecibido() {
    const codigo = sessionStorage.getItem('codigoBorrado');
    if (!codigo) return;
    // El código va después de # para que no quede en los registros del servidor
    const enlace = $('#enlace-borrado');
    enlace.value = new URL(`borrar-contacto.html#${codigo}`, location.href).href;
    $('#enlace-editar').href = new URL(`editar-contacto.html#${codigo}`, location.href).href;
    $('.datos-borrado').hidden = false;
    $('#copiar-enlace').addEventListener('click', async (e) => {
      enlace.select();
      try { await navigator.clipboard.writeText(enlace.value); } catch { document.execCommand('copy'); }
      e.target.textContent = 'Enlace copiado';
    });
  },
  // Borrar contacto: valida el UUID del hash y confirma el borrado
  borrarContacto() {
    const codigo = location.hash.slice(1);
    if (!/^[0-9a-f-]{36}$/i.test(codigo)) {
      $('main form').hidden = true;
      $('.mensaje-borrado').textContent = 'El enlace está incompleto. Abrí el que te dimos al publicar tu tarjeta.';
      return;
    }
    alEnviar(async () => {
      const borrada = await borrarTarjeta(codigo);
      $('main form').hidden = true;
      $('.titulo-confirmacion').textContent = borrada ? 'Tu tarjeta se borró' : 'Esa tarjeta ya no existe';
      $('.mensaje-borrado').textContent = borrada ? 'Ya no aparece en Contactos. Gracias por haber ayudado.' : 'Puede que ya la hayas borrado antes.';
    });
  },
  // Editar contacto: precarga la tarjeta y guarda los cambios por código privado
  async editarContacto() {
    const codigo = location.hash.slice(1);
    // Oculta el formulario y muestra el motivo del rechazo
    const fallar = (texto) => {
      $('main form').hidden = true;
      $('.mensaje-edicion').textContent = texto;
      $('.mensaje-edicion').hidden = false;
    };
    if (!/^[0-9a-f-]{36}$/i.test(codigo)) return fallar('El enlace está incompleto. Abrí el que te dimos al publicar tu tarjeta.');
    const [c] = await pedir(db.rpc('obtener_contacto', { p_codigo: codigo }));
    if (!c) return fallar('El enlace no es válido o esta tarjeta ya no se puede modificar.');

    $('#nombre').value = c.nombre ?? '';
    $('#whatsapp').value = c.whatsapp ?? '';
    marcar('ayuda', c.categorias);
    marcar('medio-traslado', c.medio_traslado ?? []);
    const modalidad = document.querySelector(`input[name="modalidad"][value="${c.modalidad}"]`);
    if (modalidad) modalidad.checked = true;
    $('#nombre-lugar').value = c.nombre_lugar ?? '';
    $('#direccion-lugar').value = c.direccion_lugar ?? '';
    $('#barrios').value = c.barrios ?? [];
    $('#matricula').value = c.matricula ?? '';
    $('#disponibilidad').value = c.disponibilidad ?? '';
    $('#enlace-borrar').href = `borrar-contacto.html#${codigo}`;

    alEnviar(async (d) => {
      const medios = d.getAll('medio-traslado');
      const ok = await pedir(db.rpc('editar_contacto', {
        p_codigo: codigo, p_nombre: d.get('nombre'), p_whatsapp: d.get('whatsapp'),
        p_categorias: marcadas(d, 'ayuda'), p_modalidad: d.get('modalidad'),
        p_barrios: marcadas(d, 'barrios'), p_nombre_lugar: d.get('nombre-lugar'),
        p_direccion_lugar: d.get('direccion-lugar'), p_medio_traslado: medios.length ? medios : null,
        p_matricula: d.get('matricula'), p_disponibilidad: d.get('disponibilidad')
      }));
      if (!ok) throw new Error('El enlace dejó de ser válido.');
      sessionStorage.setItem('codigoBorrado', codigo);
      location.href = 'contacto-recibido.html';
    });
  },
  // Editar donación: precarga la donación y exige dirección si hay retiro
  async editarDonacion() {
    const codigo = location.hash.slice(1);
    // Oculta el formulario y muestra el motivo del rechazo
    const fallar = (texto) => {
      $('main form').hidden = true;
      $('.mensaje-edicion').textContent = texto;
      $('.mensaje-edicion').hidden = false;
    };
    if (!/^[0-9a-f-]{36}$/i.test(codigo)) return fallar('El enlace está incompleto. Abrí el que te dimos al registrar tu donación.');
    const [d] = await pedir(db.rpc('obtener_donacion', { p_codigo: codigo }));
    if (!d) return fallar('El enlace no es válido o esta donación ya no se puede modificar.');

    $('#nombre').value = d.nombre ?? '';
    $('#telefono').value = d.telefono ?? '';
    marcar('donacion', d.tipos);
    $('#cantidad').value = d.cantidad ?? '';
    $('#unidad').value = d.unidad ?? '';
    $('#descripcion').value = d.descripcion ?? '';
    const entrega = document.querySelector(`input[name="entrega"][value="${d.entrega}"]`);
    if (entrega) entrega.checked = true;
    $('#barrio-retiro').value = d.zona ? [d.zona] : [];
    $('#direccion-retiro').value = d.direccion_retiro ?? '';
    $('#detalle-retiro').value = d.detalle_retiro ?? '';
    $('#disponibilidad').value = d.disponibilidad ?? '';
    const direccion = $('#direccion-retiro');
    const exigirDireccion = () => { direccion.required = $('#entrega-sin-movilidad').checked; };
    document.querySelectorAll('[name="entrega"]').forEach((opcion) => opcion.addEventListener('change', exigirDireccion));
    exigirDireccion();

    alEnviar(async (f) => {
      const ok = await pedir(db.rpc('editar_donacion', {
        p_codigo: codigo, p_tipos: marcadas(f, 'donacion'),
        p_cantidad: Number(f.get('cantidad')), p_unidad: f.get('unidad'),
        p_entrega: f.get('entrega'), p_zona: $('#barrio-retiro').value,
        p_direccion_retiro: f.get('direccion-retiro'), p_detalle_retiro: f.get('detalle-retiro'),
        p_nombre: f.get('nombre'), p_telefono: f.get('telefono'),
        p_descripcion: f.get('descripcion'), p_disponibilidad: f.get('disponibilidad')
      }));
      if (!ok) throw new Error('El enlace dejó de ser válido.');
      sessionStorage.setItem('codigoDonacion', codigo);
      location.href = 'donacion-registrada.html';
    });
  },
  // Donación registrada: habilita el enlace privado de edición
  donacionRegistrada() {
    const codigo = sessionStorage.getItem('codigoDonacion');
    if (!codigo) return;
    $('#enlace-editar').href = new URL(`editar-donacion.html#${codigo}`, location.href).href;
    $('.datos-edicion').hidden = false;
  },
  // Editar pedido: autoriza con número y teléfono antes de mostrar el formulario
  async editarPedido() {
    const autorizar = $('#form-autorizar');
    const editar = $('#form-editar');
    const numero = sessionStorage.getItem('numeroPedido');
    if (numero) $('#numero-solicitud').value = numero;

    autorizar.addEventListener('submit', async (e) => {
      e.preventDefault();
      mensajeFormulario('');
      const b = autorizar.querySelector('[type="submit"]');
      b.disabled = true;
      try {
        const f = new FormData(autorizar);
        const n = f.get('numero-solicitud').trim();
        const [p] = await pedir(db.rpc('obtener_pedido', { p_numero: n, p_telefono: f.get('telefono') }));
        if (!p) return mensajeFormulario('No encontramos un pedido pendiente con esos datos.');
        sessionStorage.setItem('numeroPedido', n);
        $('#nombre').value = p.nombre ?? '';
        $('#barrio').value = p.barrio ? [p.barrio] : [];
        marcar('necesidad', p.categorias);
        $('#cantidad-personas').value = p.personas ?? '';
        $('#urgencia').value = p.urgencia ?? 'media';
        $('#descripcion').value = p.descripcion ?? '';
        $('#referencia').value = p.referencia ?? '';
        $(p.mostrar_telefono ? '#mostrar-telefono-si' : '#mostrar-telefono-no').checked = true;
        autorizar.hidden = true;
        editar.hidden = false;
      } finally { b.disabled = false; }
    });

    editar.addEventListener('submit', async (e) => {
      e.preventDefault();
      mensajeFormulario('');
      const b = editar.querySelector('[type="submit"]');
      b.disabled = true;
      try {
        const f = new FormData(editar);
        const ok = await pedir(db.rpc('editar_pedido', {
          p_numero: $('#numero-solicitud').value.trim(), p_telefono: $('#telefono').value,
          p_nombre: f.get('nombre'), p_barrio: $('#barrio').value,
          p_personas: Number(f.get('cantidad-personas')), p_categorias: marcadas(f, 'necesidad'),
          p_urgencia: slug(f.get('urgencia')), p_descripcion: f.get('descripcion'),
          p_referencia: f.get('referencia'), p_mostrar_telefono: f.get('mostrar-telefono') === 'si'
        }));
        if (!ok) throw new Error('El pedido ya no se puede modificar.');
        location.href = 'estado-pedido.html';
      } finally { b.disabled = false; }
    });
  },
  // Donar: registra la donación con código privado de edición
  donar() {
    const direccion = $('#direccion-retiro');
    const exigirDireccion = () => { direccion.required = $('#entrega-sin-movilidad').checked; };
    document.querySelectorAll('[name="entrega"]').forEach((opcion) => opcion.addEventListener('change', exigirDireccion));
    exigirDireccion();
    alEnviar(async (d) => {
      const fila = { tipos: marcadas(d, 'donacion'), localidad: LOCALIDAD, cantidad: Number(d.get('cantidad')), entrega: d.get('entrega') };
      for (const c of ['nombre', 'telefono', 'unidad', 'descripcion', 'disponibilidad']) fila[c] = d.get(c);
      // El barrio y la dirección solo hacen falta si hay que pasar a buscarla
      if (fila.entrega === 'retiro-a-domicilio') {
        fila.zona = d.get('barrio-retiro');
        fila.direccion_retiro = d.get('direccion-retiro').trim();
        fila.detalle_retiro = d.get('detalle-retiro').trim() || null;
      }
      fila.codigo_edicion = crypto.randomUUID?.() ?? null;
      await pedir(db.from('donaciones').insert(fila));
      if (fila.codigo_edicion) sessionStorage.setItem('codigoDonacion', fila.codigo_edicion);
      location.href = 'donacion-registrada.html';
    });
  },
  // Acceso de coordinadores: inicia sesión con correo y contraseña
  acceso() {
    alEnviar(async (d) => {
      await pedir(db.auth.signInWithPassword({ email: d.get('correo'), password: d.get('contrasena') }));
      location.href = 'panel-resumen.html';
    });
  },
  // Resumen del panel: totales, solicitudes filtrables y acciones de coordinación
  async resumen() {
    const filas = await pedir(db.from('necesidades').select('*, pedidos(numero,telefono)').order('creado_el', { ascending: false }));
    // Cuenta filas de una tabla con un valor exacto
    const contar = async (tabla, col, val) => { const { count, error } = await db.from(tabla).select('*', { count: 'exact', head: true }).eq(col, val); if (error) throw error; return count; };
    const totales = [await contar('pedidos', 'estado', 'pendiente'), filas.filter((n) => n.prioridad === 'urgente').length,
      await contar('donaciones', 'estado', 'disponible'), (await pedir(db.from('contactos').select('id').eq('estado', 'publicado').not('medio_traslado', 'is', null))).length,
      await contar('pedidos', 'estado', 'en-camino'), await contar('pedidos', 'estado', 'entregado')];
    document.querySelectorAll('.cantidad-indicador').forEach((el, i) => el.textContent = totales[i]);
    filtrar('.lista-solicitudes', filas, (n) => `<li class="solicitud"><div class="solicitud-datos"><p class="solicitud-numero">${esc(n.pedidos.numero)}</p>
      <h3 class="solicitud-categoria">${legible(n.categoria)}</h3><p class="solicitud-lugar">${lugar(n)}</p><p class="solicitud-prioridad">${chip('prioridad', n.prioridad)}</p><p class="solicitud-estado">${chip('estado', n.estado)}</p><p class="solicitud-fecha">${n.creado_el.slice(0, 10)}</p></div>
      <div class="grupo-acciones"><a class="boton boton-secundario" href="panel-asignaciones.html?id=${n.id}">Ver asignación</a>${enlacesContacto(n.pedidos.telefono)}
      ${boton(n.publicada ? 'Ocultar' : 'Publicar', 'publicar', n.id)}${boton('Confirmar urgencia', 'urgencia', n.id)}${boton('Cambiar estado', 'estado', n.id)}</div></li>`,
      { 'filtro-barrio': 'barrio', 'filtro-prioridad': 'prioridad', 'filtro-estado': 'estado' });
    // Actualiza una necesidad por id
    const cambiar = (id, datos) => pedir(db.from('necesidades').update(datos).eq('id', id));
    // Busca una necesidad ya cargada en memoria
    const una = (id) => filas.find((n) => n.id === id);
    acciones({
      publicar: (id) => {
        if (una(id).publicada) return cambiar(id, { publicada: false });
        const resumen = prompt('Resumen público (sin datos personales):', una(id).resumen ?? '');
        return resumen ? cambiar(id, { publicada: true, resumen }) : false;
      },
      urgencia: (id) => { const p = prompt('urgente, alta, media o baja', una(id).prioridad); return p ? cambiar(id, { prioridad: slug(p) }) : false; },
      estado: async (id) => {
        const e = prompt('pendiente, en-revision, asignado, en-camino, entregado, cancelado o duplicado', una(id).estado);
        if (!e) return false;
        await pedir(db.from('pedidos').update({ estado: slug(e) }).eq('id', una(id).pedido_id));
        await pedir(db.from('necesidades').update({ estado: slug(e) }).eq('pedido_id', una(id).pedido_id));
      },
    });
  },
  // Panel de contactos: revisión, verificación y publicación
  async panelContactos() {
    const filas = await pedir(db.from('contactos').select('*, reportes(motivo,detalle,creado_el)').order('creado_el', { ascending: false }));
    // Recorta una marca de tiempo a la fecha YYYY-MM-DD
    const fecha = (v) => v ? v.slice(0, 10) : '';
    // Dibuja una tarjeta de contacto del panel
    const tarjeta = (c) => `<li class="tarjeta tarjeta-registro"><p class="registro-categoria">${legible(c.categorias)}</p><h2 class="registro-titulo">${esc(c.nombre)}</h2>${chip('estado', c.estado)}${verificacion(c)}
      <div class="registro-datos"><p>${legible(c.modalidad)} · ${legible(c.barrios)}</p>${c.matricula ? `<p>Matrícula: ${esc(c.matricula)}</p>` : ''}<p>${esc(c.disponibilidad)}</p><p class="fecha-actualizacion">Cargado: ${fecha(c.creado_el)}</p>${reportes(c)}</div>
      <div class="grupo-acciones">${enlacesContacto(c.whatsapp)}${c.confirmado_el ? '' : boton('Marcar verificado', 'verificar', c.id)}${c.estado === 'publicado' ? boton('Dar de baja', 'baja', c.id) : boton('Publicar', 'publicar', c.id)}</div></li>`;
    const dibujar = () => {
      const f = $('#filtro-estado-contacto')?.value || '';
      const visibles = filas.filter((c) => !f || (f === 'sin-verificar' ? !c.confirmado_el && c.estado === 'publicado' : c.estado === f));
      $('.lista-registros').innerHTML = visibles.map(tarjeta).join('') || '<li class="tarjeta">No hay contactos para este filtro.</li>';
    };
    $('#filtro-estado-contacto')?.addEventListener('change', dibujar);
    dibujar();
    // Actualiza un contacto por id
    const poner = (id, datos) => pedir(db.from('contactos').update(datos).eq('id', id));
    acciones({ verificar: (id) => poner(id, { confirmado_el: new Date().toISOString() }), publicar: (id) => poner(id, { estado: 'publicado' }), baja: (id) => poner(id, { estado: 'dado-de-baja' }) });
  },
  // Panel de donaciones: listado y cambio de estado a disponible
  async panelDonaciones() {
    const filas = await pedir(db.from('donaciones').select('*').order('creado_el', { ascending: false }));
    $('.lista-registros').innerHTML = filas.map((d) => `<li class="tarjeta tarjeta-registro"><h2 class="registro-titulo">${legible(d.tipos)}</h2>${chip('estado', d.estado)}
      <div class="registro-datos"><p>${d.cantidad} ${legible(d.unidad)}</p><p>${esc(d.descripcion)}</p><p>${dondeSeRetira(d)}</p>${d.detalle_retiro ? `<p>Detalles: ${esc(d.detalle_retiro)}</p>` : ''}<p>${esc(d.disponibilidad)}</p></div>
      <div class="grupo-acciones">${enlacesContacto(d.telefono)}${d.estado === 'pendiente' ? boton('Marcar disponible', 'disponible', d.id) : ''}</div></li>`).join('');
    acciones({ disponible: (id) => pedir(db.from('donaciones').update({ estado: 'disponible' }).eq('id', id)) });
  },
  // Alta pública de centros, sin iniciar sesión
  agregarCentro() {
    alEnviar(async (d) => {
      const fila = { localidad: LOCALIDAD };
      for (const c of CAMPOS_CENTRO) fila[c] = d.get(c).trim() || null;
      if (!fila.nombre || !fila.tipo || !fila.direccion) throw new Error('Completá nombre, tipo y dirección.');
      fila.codigo_edicion = crypto.randomUUID?.();
      const [{ id }] = await pedir(db.from('centros').insert(fila).select('id'));
      if (fila.codigo_edicion) {
        guardarMisCentros({ ...misCentros(), [id]: fila.codigo_edicion });
        sessionStorage.setItem('codigoCentro', fila.codigo_edicion);
      }
      location.href = 'centro-recibido.html';
    });
  },
  // Centro recibido: muestra el enlace privado para editarlo o borrarlo
  centroRecibido() {
    const codigo = sessionStorage.getItem('codigoCentro');
    if (!codigo) return;
    const enlace = $('#enlace-centro');
    enlace.value = new URL(`editar-centro.html#${codigo}`, location.href).href;
    $('.datos-borrado').hidden = false;
    $('#copiar-enlace').addEventListener('click', async (e) => {
      enlace.select();
      try { await navigator.clipboard.writeText(enlace.value); } catch { document.execCommand('copy'); }
      e.target.textContent = 'Enlace copiado';
    });
  },
  // Editar centro: precarga los datos y permite guardarlos o borrar el centro
  async editarCentro() {
    const codigo = location.hash.slice(1);
    // Oculta el formulario y muestra el motivo
    const cerrar = (texto) => {
      $('main form').hidden = true;
      $('.mensaje-edicion').textContent = texto;
      $('.mensaje-edicion').hidden = false;
    };
    if (!esCodigo(codigo)) return cerrar('El enlace está incompleto. Abrí el que te dimos al agregar el centro.');
    const [c] = await pedir(db.rpc('obtener_centro', { p_codigo: codigo }));
    if (!c) return cerrar('El enlace no es válido o este centro ya no se puede modificar.');
    CAMPOS_CENTRO.forEach((campo) => { $('#' + campo).value = c[campo] ?? ''; });
    $('main form').hidden = false;

    alEnviar(async (d) => {
      const ok = await pedir(db.rpc('editar_centro', { p_codigo: codigo, ...Object.fromEntries(CAMPOS_CENTRO.map((campo) => ['p_' + campo, d.get(campo)])) }));
      if (!ok) throw new Error('El enlace dejó de ser válido.');
      location.href = 'centros.html';
    });
    $('#borrar-centro').addEventListener('click', async (e) => {
      if (!confirm('¿Borrar este centro? No se puede deshacer.')) return;
      e.target.disabled = true;
      try {
        await pedir(db.rpc('borrar_centro', { p_codigo: codigo }));
        guardarMisCentros(Object.fromEntries(Object.entries(misCentros()).filter(([, guardado]) => guardado !== codigo)));
        cerrar('El centro se borró. Ya no aparece en la lista.');
      } finally { e.target.disabled = false; }
    });
  },
  // Panel de centros: carga nuevos puntos y permite ocultarlos o mostrarlos
  async panelCentros() {
    alEnviar(async (d) => {
      const fila = { localidad: LOCALIDAD };
      for (const c of CAMPOS_CENTRO) fila[c] = d.get(c).trim() || null;
      if (!fila.nombre || !fila.tipo || !fila.direccion) throw new Error('Completá nombre, tipo y dirección.');
      await pedir(db.from('centros').insert(fila));
      location.reload();
    });
    // El .select() permite detectar si la base no cambió ninguna fila
    const poner = async (id, visible) => {
      const cambiadas = await pedir(db.from('centros').update({ visible }).eq('id', id).select('id'));
      if (!cambiadas.length) throw new Error('No se pudo cambiar el centro: revisá los permisos.');
    };
    acciones({ ocultar: (id) => poner(id, false), mostrar: (id) => poner(id, true) });
    const filas = await pedir(db.from('centros').select('*').order('id', { ascending: false }));
    $('.lista-registros').innerHTML = filas.map((c) => `<li class="tarjeta tarjeta-registro"><p class="registro-categoria">${esc(c.tipo)}</p><h2 class="registro-titulo">${esc(c.nombre)}</h2>
      <div class="registro-datos"><p>${esc(c.direccion)}</p>${c.telefono ? `<p>Teléfono: ${esc(c.telefono)}</p>` : ''}<p>Horario: ${esc(c.horario)}</p><p>Recibe: ${esc(c.recibe)}</p><p>${c.visible ? 'Visible en la web' : 'Oculto'}</p></div>
      <div class="grupo-acciones">${llamarCentro(c.telefono)}${c.codigo_edicion ? `<a class="boton boton-secundario" href="editar-centro.html#${c.codigo_edicion}">Editar o borrar</a>` : ''}${c.visible ? boton('Ocultar', 'ocultar', c.id) : boton('Mostrar', 'mostrar', c.id)}</div></li>`).join('') || '<li class="tarjeta">Todavía no hay centros cargados.</li>';
  },
  // Asignaciones: elige donación y vehículo para una necesidad
  async asignar() {
    const id = new URLSearchParams(location.search).get('id');
    let q = db.from('necesidades').select('*, pedidos(numero)').in('estado', ['pendiente', 'en-revision']);
    if (id) q = q.eq('id', id);
    const [n] = await pedir(q.limit(1));
    if (!n) { $('main form').hidden = $('.solicitud-destacada').hidden = true; const m = $('.mensaje-formulario'); if (m) { m.hidden = false; m.textContent = 'No hay solicitudes para asignar.'; m.classList.add('mensaje-error'); } else alert('No hay solicitudes para asignar.'); return; }
    $('.solicitud-destacada').innerHTML = `<p class="antetitulo-panel">${esc(n.pedidos.numero)}</p><h2 class="titulo-solicitud-destacada" id="titulo-solicitud">${legible(n.categoria)}</h2><p>${lugar(n)}</p>${chip('prioridad', n.prioridad)}`;
    // Dibuja una opción radio de donación o vehículo
    const recurso = (nombre, valor, titulo, detalle) => `<label class="tarjeta recurso"><input class="boton-radio" type="radio" name="${nombre}" value="${valor}" required><span class="recurso-nombre">${legible(titulo)}</span><span class="recurso-detalle">${esc(detalle)}</span></label>`;
    const [donaciones, vehiculos] = document.querySelectorAll('.lista-recursos');
    donaciones.innerHTML = (await pedir(db.from('donaciones').select('*').eq('estado', 'disponible'))).map((d) => recurso('donacion', d.id, d.tipos, `${d.cantidad} ${NOMBRES[d.unidad] ?? d.unidad} · ${d.zona ? `Retirar en ${NOMBRES[d.zona] ?? d.zona}` : 'La lleva quien dona'}`)).join('');
    vehiculos.innerHTML = (await pedir(db.from('contactos').select('*').eq('estado', 'publicado').not('medio_traslado', 'is', null))).map((c) => recurso('vehiculo', c.id, c.medio_traslado, c.nombre)).join('');
    alEnviar(async (d) => {
      await pedir(db.rpc('asignar', { p_necesidad: n.id, p_donacion: Number(d.get('donacion')), p_contacto: Number(d.get('vehiculo')) }));
      location.href = 'operacion-asignada.html';
    });
  },
};

// Página actual declarada en data-pagina del body
const pagina = document.body.dataset.pagina;
// Verifica el rol de coordinador en el panel antes de despachar la página
if (document.body.classList.contains('pagina-panel') && !(await pedir(db.rpc('es_coordinador')).catch(() => false))) {
  location.replace('acceso-coordinadores.html');
} else {
  await paginas[pagina]?.();
}