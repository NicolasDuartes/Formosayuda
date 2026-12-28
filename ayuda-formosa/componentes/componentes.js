/* ==========================================================
   COMPONENTES COMPARTIDOS
   Lo que se repite en varias páginas se escribe una sola vez acá.

   Etiquetas disponibles
     <encabezado-sitio>      Franja de emergencias, marca y menú
     <pie-sitio>             Pie de página
     <volver-inicio>         Enlace "Volver al inicio"
     <menu-panel>            Navegación del panel de coordinación
     <selector-barrios>      Lista de barrios con buscador
                             multiple: permite elegir varios
     <mostrar-telefono>      Pregunta si el teléfono se publica en Necesidades

   Listas desplegables
     <select data-lista="unidades"> se completa con LISTAS.unidades
   ========================================================== */


/* ---------- Datos que se usan en todo el sitio ---------- */

// Números de emergencia mostrados en la franja superior con enlace tel:
const TELEFONOS_EMERGENCIA = [
  { nombre: "Policía", numero: "911" },
  { nombre: "SIPEC", numero: "107" },
  { nombre: "Bomberos", numero: "100" },
  { nombre: "Defensa Civil", numero: "103" },
];

// Enlaces del menú público del encabezado
const MENU_PRINCIPAL = [
  { nombre: "Inicio", pagina: "index.html" },
  { nombre: "Necesidades", pagina: "pages/necesidades.html" },
  { nombre: "Contactos", pagina: "pages/contactos.html" },
  { nombre: "Centros", pagina: "pages/centros.html" },
  { nombre: "Sugerencias", pagina: "pages/sugerencias.html" },
];

// Enlaces de navegación del panel de coordinación
const MENU_PANEL = [
  { nombre: "Resumen", pagina: "pages/panel-resumen.html", icono: "resumen" },
  { nombre: "Donaciones", pagina: "pages/panel-donaciones.html", icono: "caja" },
  { nombre: "Asignaciones", pagina: "pages/panel-asignaciones.html", icono: "asignacion" },
  { nombre: "Contactos", pagina: "pages/panel-contactos.html", icono: "persona" },
  { nombre: "Centros", pagina: "pages/panel-centros.html", icono: "casa" },
];


// Catálogos compartidos de opciones: barrios, categorías, estados y medios de traslado
const LISTAS = {
  // Barrios de Formosa capital, según el anexo del informe Hestía 2024 del Poder Judicial de Formosa
  barrios: [
    "1 de Mayo", "2 de Abril", "6 de Enero", "7 de Mayo", "7 de Noviembre", "8 de Marzo",
    "8 de Octubre", "8 de Octubre Bis", "12 de Octubre", "16 de Julio", "17 de Octubre",
    "20 de Julio", "60 Viviendas", "Antenor Gauna", "Bernardino Rivadavia",
    "Carlitos Menem Junior", "Centro", "Cobio", "Colluccio", "Complejo Las Américas",
    "Cono Sur", "Divino Niño", "Don Bosco", "El Mistol", "El Palmar", "El Palomar",
    "El Porvenir", "El Quebracho", "El Quebranto", "El Resguardo", "Emilio Tomás", "Eva Perón",
    "Evita", "Fachini", "Facundo Quiroga", "Federación", "Fontana", "Guadalupe", "Guayaibí",
    "Hipólito Yrigoyen", "Ibirá Pitá", "Illia I", "Illia II", "Incone", "Independencia",
    "Itatí I", "Itatí II", "Jardines de Formosa", "John Kennedy (ex Fleming)",
    "Juan Domingo Perón", "Juan Manuel de Rosas", "La Alborada", "La Floresta", "La Maroma",
    "La Paz", "La Pilar", "La Rosa", "Laguna Siam", "Las Delicias", "Las Orquídeas",
    "Laura Vicuña", "Libertad", "Liborsi", "Lisbel Rivira", "Los Inmigrantes", "Lote 4",
    "Lote 33", "Lote 67", "Lote 68", "Lote 110", "Lote 111", "Lote Rural 3 Bis", "Luján",
    "Malvinas", "Mariano Moreno", "Militar", "Municipal", "Namqom", "Norte Bis",
    "Nueva Formosa", "Nueva Pompeya", "Obrero", "Parque Industrial", "Parque Urbano I",
    "Parque Urbano II", "Pío XI", "Pirané", "República Argentina", "Ricardo Balbín",
    "Sagrado Corazón", "San Agustín", "San Andrés", "San Antonio", "San Francisco",
    "San Hilario", "San Isidro Labrador", "San Jorge", "San José", "San Juan Bautista",
    "San Juan I", "San Juan II", "San Martín", "San Miguel", "San Pedro", "Santa Isabel",
    "Santa Rosa", "Simón Bolívar", "Solidaridad", "Stella Maris", "Urbanización España",
    "Urbanización Maradona", "Urbanización San Isidro", "Urunday", "Venezuela", "Vial",
    "Villa Belgrano", "Villa del Rosario", "Villa Hermosa", "Villa Jardín", "Villa Lourdes",
    "Villa Virgen del Carmen",
  ],
  // Categorías de necesidades de quienes piden ayuda
  necesidades: [
    "Alimentos",
    "Agua potable",
    "Medicamentos",
    "Ropa y calzado",
    "Higiene y limpieza",
    "Transporte",
    "Alojamiento",
    "Otros",
  ],
  // Categorías de ayuda ofrecida por voluntarios
  ayudas: [
    "Veterinaria",
    "Rescate y traslado de animales",
    "Traslado de donaciones",
    "Traslado de personas",
    "Fletes",
    "Alojamiento",
    "Alimentos y agua",
    "Salud",
    "Otros",
  ],
  // Niveles de prioridad de una necesidad
  prioridades: ["Urgente", "Alta", "Media", "Baja"],
  // Estados posibles de pedidos y necesidades
  estados: [
    "Pendiente",
    "En revisión",
    "Asignado",
    "En camino",
    "Entregado",
    "Cancelado",
    "Duplicado",
  ],
  // Unidades de medida de las donaciones
  unidades: ["Unidades", "Kilos", "Litros", "Cajas", "Bolsas"],
  // Medios de traslado ofrecidos por los contactos
  mediosDeTraslado: ["Lancha", "Bote a remo", "Auto", "Camioneta", "Camión", "Otro"],
};


/* ---------- Funciones de apoyo ---------- */

// Carpeta principal del sitio, para que los enlaces sirvan desde index y desde pages
const CARPETA_PRINCIPAL = new URL("../", document.currentScript.src);

// Resuelve una ruta relativa desde la carpeta principal del sitio
function direccionDe(pagina) {
  return pagina ? new URL(pagina, CARPETA_PRINCIPAL).href : "#";
}

// Compara la ruta de una página con la actual para resaltar el enlace activo
function esPaginaActual(pagina) {
  const limpiar = (ruta) => ruta.replace(/index\.html$/, "").replace(/\.html$/, "");
  return limpiar(new URL(direccionDe(pagina)).pathname) === limpiar(location.pathname);
}

// Devuelve el atributo aria-current cuando la página es la actual
function marcaDeActual(pagina) {
  return esPaginaActual(pagina) ? 'aria-current="page"' : "";
}

// "Agua potable" se convierte en "agua-potable"
function convertirEnValor(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Genera un icono decorativo por nombre, oculto para lectores de pantalla
function icono(nombre) {
  return `<span class="icono icono-${nombre}" aria-hidden="true"></span>`;
}

// Devuelve el logotipo enlazado al inicio
function marca() {
  return `
    <a class="marca" href="${direccionDe("index.html")}">
      <span class="marca-distintivo">${icono("marca")}</span>
      <span>
        <span class="marca-nombre">AYUDA FORMOSA</span>
        <span class="marca-descripcion">RED SOLIDARIA</span>
      </span>
    </a>`;
}

// Dibuja una tarjeta de emergencia con enlace tel: al número
function telefonoEmergencia({ nombre, numero }) {
  const etiqueta = numero ? `${nombre}, llamar al ${numero}` : nombre;
  return `
    <li>
      <a class="telefono-emergencia" ${numero ? `href="tel:${numero}"` : ""} aria-label="${etiqueta}">
        ${nombre}
      </a>
    </li>`;
}


/* ---------- Encabezado del sitio ---------- */

// Encabezado compartido: franja de emergencias, marca y menú principal
class EncabezadoSitio extends HTMLElement {
  // Renderiza la franja de emergencias y el encabezado al insertarse en el DOM
  connectedCallback() {
    const enlaces = MENU_PRINCIPAL.map(({ nombre, pagina }) => `
      <li><a class="enlace-menu" href="${direccionDe(pagina)}" ${marcaDeActual(pagina)}>${nombre}</a></li>`);

    this.innerHTML = `
      <a class="saltar-al-contenido" href="#contenido">Saltar al contenido</a>

      <aside class="franja-emergencias" aria-label="Teléfonos de emergencia">
        <div class="contenedor franja-emergencias-contenido">
          <p class="aviso-emergencias">${icono("alerta")} Emergencias</p>
          <ul class="lista-telefonos-emergencia">
            ${TELEFONOS_EMERGENCIA.map(telefonoEmergencia).join("")}
          </ul>
        </div>
      </aside>

      <header class="encabezado">
        <div class="contenedor encabezado-contenido">
          ${marca()}
          <input class="interruptor-menu" type="checkbox" id="interruptor-menu" aria-label="Abrir o cerrar el menú">
          <label class="boton-menu" for="interruptor-menu">
            ${icono("menu")}${icono("cerrar")} Menú
          </label>
          <nav class="menu-principal" aria-label="Menú principal">
            <ul class="lista-menu">${enlaces.join("")}</ul>
          </nav>
        </div>
      </header>`;
  }
}


/* ---------- Enlace para volver al inicio ---------- */

// Enlace estandarizado para volver al inicio
class VolverInicio extends HTMLElement {
  // Renderiza el enlace al inicio al insertarse en el DOM
  connectedCallback() {
    this.innerHTML = `
      <a class="enlace-volver" href="${direccionDe("index.html")}">${icono("volver")} Volver al inicio</a>`;
  }
}


/* ---------- Navegación del panel ---------- */

// Navegación lateral del panel de coordinación
class MenuPanel extends HTMLElement {
  // Renderiza el menú del panel al insertarse en el DOM
  connectedCallback() {
    const enlaces = MENU_PANEL.map((enlace) => `
      <li>
        <a class="enlace-panel" href="${direccionDe(enlace.pagina)}" ${marcaDeActual(enlace.pagina)}>
          ${icono(enlace.icono)} ${enlace.nombre}
        </a>
      </li>`);

    this.innerHTML = `
      <nav class="navegacion-panel" aria-label="Panel de coordinación">
        <a class="marca-panel" href="${direccionDe("index.html")}">${icono("casa")} AYUDA FORMOSA</a>
        <p class="nombre-area">COORDINACIÓN</p>
        <ul class="lista-panel">${enlaces.join("")}</ul>
      </nav>`;
  }
}


/* ---------- Selector de barrios con buscador ---------- */
// Uso: <selector-barrios id="barrio" nombre="barrio" titulo="Barrio" obligatorio></selector-barrios>
//
//   multiple       Permite elegir varios barrios
//   filtro         Agrega "Todos los barrios"
//   obligatorio    No deja enviar el formulario sin elegir, si el selector está a la vista
//   aviso-otro     Texto que aparece al elegir "Otro barrio"

// Selector de barrios con buscador, selección única o múltiple
class SelectorBarrios extends HTMLElement {
  // Arma el desplegable, opciones y eventos al insertarse en el DOM
  connectedCallback() {
    const nombre = this.getAttribute("nombre");
    const titulo = this.getAttribute("titulo");
    this.multiple = this.hasAttribute("multiple");
    this.filtro = this.hasAttribute("filtro");
    this.textoVacio = this.filtro
      ? "Todos los barrios"
      : this.multiple ? "Elegí uno o más barrios" : "Elegí tu barrio";

    const barrio = (texto) => ({ texto, valor: convertirEnValor(texto) });
    const opciones = LISTAS.barrios.map(barrio);
    // Las opciones fijas siguen a la vista aunque la búsqueda no las incluya
    if (this.filtro) opciones.unshift({ texto: "Todos los barrios", valor: "", fija: true });
    if (this.multiple) opciones.unshift({ ...barrio("Toda la ciudad"), fija: true });
    else opciones.push({ ...barrio("Otro barrio"), fija: true });

    this.innerHTML = `
      <div class="campo selector-barrios">
        <span class="nombre-campo" id="titulo-${nombre}">${titulo}</span>
        <details class="selector-barrios-desplegable">
          <summary class="selector-barrios-boton" aria-describedby="titulo-${nombre}">
            <span class="barrios-elegidos">${this.textoVacio}</span>
            ${icono("desplegar")}
          </summary>
          <div class="selector-barrios-panel">
            <input class="entrada-texto buscador-barrios" type="search" placeholder="Buscar barrio" aria-label="Buscar barrio" autocomplete="off">
            <div class="lista-barrios" role="${this.multiple ? "group" : "radiogroup"}" aria-labelledby="titulo-${nombre}">
              ${opciones.map(({ texto, valor, fija }) => `
                <label class="opcion opcion-barrio" ${fija ? "data-fija" : ""} data-busqueda="${convertirEnValor(texto)}">
                  <input class="${this.multiple ? "casilla" : "boton-radio"}" type="${this.multiple ? "checkbox" : "radio"}" name="${nombre}" value="${valor}" data-nombre="${texto}">
                  ${texto}
                </label>`).join("")}
            </div>
            <p class="sin-barrios" role="status" hidden>No encontramos ese barrio.</p>
          </div>
        </details>
        <p class="error-barrio" role="alert" hidden>Elegí ${this.multiple ? "al menos un barrio" : "un barrio"} de la lista.</p>
        <p class="aviso-otro-barrio" hidden>${this.getAttribute("aviso-otro") || ""}</p>
      </div>`;

    this.desplegable = this.querySelector("details");
    this.boton = this.querySelector("summary");
    this.buscador = this.querySelector(".buscador-barrios");

    this.buscador.addEventListener("input", () => this.buscar());
    // El buscador no forma parte de los datos: su "change" no tiene que llegar a los filtros
    this.buscador.addEventListener("change", (evento) => evento.stopPropagation());
    this.addEventListener("change", () => this.mostrarElegidos());
    this.addEventListener("keydown", (evento) => this.usarTeclado(evento));

    this.desplegable.addEventListener("toggle", () => {
      if (!this.desplegable.open) return;
      this.buscador.value = "";
      this.buscar();
      this.buscador.focus();
    });

    // Con el mouse o el dedo, elegir un barrio cierra la lista
    this.querySelector(".lista-barrios").addEventListener("click", (evento) => {
      if (!this.multiple && evento.target.matches("input") && this.tocoLaLista) this.cerrar();
    });
    this.querySelector(".lista-barrios").addEventListener("pointerdown", () => { this.tocoLaLista = true; });

    document.addEventListener("click", (evento) => {
      if (!this.contains(evento.target)) this.desplegable.open = false;
    });

    if (this.hasAttribute("obligatorio")) {
      this.closest("form").addEventListener("submit", (evento) => this.revisar(evento));
    }
  }

  // Permite leer el filtro igual que un <select>
  get value() {
    return this.querySelector(".lista-barrios :checked")?.value ?? "";
  }

  // Permite precargar barrios al editar una publicación
  set value(valores) {
    const elegidos = [valores].flat().map(convertirEnValor).filter(Boolean);
    this.querySelectorAll(".lista-barrios input").forEach((input) => {
      input.checked = elegidos.includes(input.value);
    });
    this.mostrarElegidos();
  }

  // Filtra las opciones del desplegable según el texto buscado
  buscar() {
    const palabras = convertirEnValor(this.buscador.value).split("-").filter(Boolean);
    let encontrados = 0;
    this.querySelectorAll(".opcion-barrio").forEach((opcion) => {
      const coincide = palabras.every((palabra) => opcion.dataset.busqueda.includes(palabra));
      opcion.hidden = !coincide && !("fija" in opcion.dataset);
      if (coincide) encontrados += 1;
    });
    this.querySelector(".sin-barrios").hidden = encontrados > 0;
  }

  // Maneja Escape, Enter y la navegación con teclado del buscador
  usarTeclado(evento) {
    if (evento.target.matches("input")) this.tocoLaLista = false;
    if (evento.key === "Escape" && this.desplegable.open) this.cerrar();
    if (evento.key !== "Enter" || !evento.target.matches("input")) return;
    evento.preventDefault();
    if (evento.target === this.buscador) {
      const primera = [...this.querySelectorAll(".opcion-barrio:not([hidden]):not([data-fija]) input")][0];
      if (!this.buscador.value.trim() || !primera) return;
      primera.checked = true;
      primera.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (!this.multiple) this.cerrar();
  }

  // Cierra el desplegable y devuelve el foco al botón
  cerrar() {
    this.desplegable.open = false;
    this.boton.focus();
  }

  // Actualiza el resumen de barrios elegidos y los avisos
  mostrarElegidos() {
    const elegidos = [...this.querySelectorAll(".lista-barrios :checked")];
    this.querySelector(".barrios-elegidos").textContent =
      elegidos.map((opcion) => opcion.dataset.nombre).join(", ") || this.textoVacio;
    this.querySelector(".error-barrio").hidden = true;
    const aviso = this.querySelector(".aviso-otro-barrio");
    aviso.hidden = this.value !== "otro-barrio" || !aviso.textContent;
  }

  // Valida que se haya elegido un barrio antes de enviar el formulario
  revisar(evento) {
    const estaOculto = this.boton.getClientRects().length === 0;
    if (estaOculto || this.querySelector(".lista-barrios :checked")) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    this.querySelector(".error-barrio").hidden = false;
    this.boton.focus();
    this.boton.scrollIntoView({ block: "center" });
  }
}


/* ---------- Listas desplegables ---------- */

// Completa los <select data-lista> con los valores de LISTAS
function completarListas() {
  document.querySelectorAll("select[data-lista]").forEach((lista) => {
    LISTAS[lista.dataset.lista].forEach((texto) => {
      lista.add(new Option(texto, convertirEnValor(texto)));
    });
  });
}


/* ---------- Registro ---------- */

/* ---------- Elegir si el teléfono se publica ---------- */

// Se usa al pedir ayuda y al modificar el pedido. No viene nada marcado: la persona tiene que elegir
class MostrarTelefono extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <fieldset class="elegir-telefono">
        <legend class="elegir-telefono-titulo">¿Querés que te llamen para ayudarte?</legend>

        <label class="opcion opcion-telefono opcion-telefono-si" for="mostrar-telefono-si">
          <input class="boton-radio" type="radio" id="mostrar-telefono-si" name="mostrar-telefono" value="si" required>
          <span>
            <strong class="opcion-telefono-respuesta">SÍ, mostrar mi teléfono</strong>
            Todos los que entren a la página van a ver tu número. Te pueden llamar o escribir por WhatsApp.
          </span>
        </label>

        <label class="opcion opcion-telefono" for="mostrar-telefono-no">
          <input class="boton-radio" type="radio" id="mostrar-telefono-no" name="mostrar-telefono" value="no" required>
          <span>
            <strong class="opcion-telefono-respuesta">NO, no mostrar mi teléfono</strong>
            Tu número lo ve solo el equipo de esta página.
          </span>
        </label>

        <p class="cuidado-telefono">${icono("alerta")} <span><strong>Cuidado:</strong> la ayuda es gratis. No mandes plata y no le des claves ni códigos a nadie.</span></p>
      </fieldset>`;
  }
}


// Registra los Web Components del sitio
customElements.define("encabezado-sitio", EncabezadoSitio);
customElements.define("volver-inicio", VolverInicio);
customElements.define("menu-panel", MenuPanel);
customElements.define("selector-barrios", SelectorBarrios);
customElements.define("mostrar-telefono", MostrarTelefono);

// Completa los selectores de listas cuando el DOM está listo
document.addEventListener("DOMContentLoaded", completarListas);
