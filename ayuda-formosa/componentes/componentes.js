/* ==========================================================
   COMPONENTES COMPARTIDOS
   Lo que se repite en varias páginas se escribe una sola vez acá.

   Etiquetas disponibles
     <encabezado-sitio>      Franja de emergencias, marca y menú
     <pie-sitio>             Pie de página
     <volver-inicio>         Enlace "Volver al inicio"
     <menu-panel>            Navegación del panel de coordinación
     <selector-localidades>  Localidades con selección múltiple

   Listas desplegables
     <select data-lista="localidades"> se completa con LISTAS.localidades
   ========================================================== */


/* ---------- Datos que se usan en todo el sitio ---------- */

const TELEFONOS_EMERGENCIA = [
  // Al confirmar cada número, completar "numero". Ejemplo: numero: "100"
  { nombre: "Llamar a emergencias", numero: "" },
  { nombre: "Llamar por evacuación", numero: "" },
];

const MENU_PRINCIPAL = [
  { nombre: "Inicio", pagina: "index.html" },
  { nombre: "Necesidades", pagina: "pages/necesidades.html" },
  { nombre: "Contactos", pagina: "pages/contactos.html" },
  { nombre: "Centros", pagina: "pages/centros.html" },
  { nombre: "Quiero ayudar", pagina: "pages/quiero-ayudar.html" },
];

const MENU_PANEL = [
  { nombre: "Resumen", pagina: "pages/panel-resumen.html", icono: "resumen" },
  { nombre: "Donaciones", pagina: "pages/panel-donaciones.html", icono: "caja" },
  { nombre: "Asignaciones", pagina: "pages/panel-asignaciones.html", icono: "asignacion" },
  { nombre: "Contactos", pagina: "pages/panel-contactos.html", icono: "persona" },
];

// Al crear estas páginas, completar "pagina"
const ENLACES_PIE = [
  { nombre: "Sobre el proyecto", pagina: "" },
  { nombre: "Contacto", pagina: "" },
  { nombre: "Privacidad", pagina: "" },
  { nombre: "Términos y condiciones", pagina: "" },
];

const LISTAS = {
  localidades: ["Formosa", "Clorinda", "El Colorado"],
  barrios: ["Barrio Ejemplo Norte", "Barrio Ejemplo Centro", "Barrio Ejemplo Sur"],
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
  ayudas: [
    "Veterinaria",
    "Rescate y traslado de animales",
    "Traslado de donaciones",
    "Alojamiento",
    "Alimentos y agua",
    "Salud",
    "Otros",
  ],
  prioridades: ["Urgente", "Alta", "Media", "Baja"],
  estados: [
    "Pendiente",
    "En revisión",
    "Asignado",
    "En camino",
    "Entregado",
    "Cancelado",
    "Duplicado",
  ],
  unidades: ["Unidades", "Kilos", "Litros", "Cajas", "Bolsas"],
  mediosDeTraslado: ["Lancha", "Bote a remo", "Auto", "Camioneta", "Camión", "Otro"],
};


/* ---------- Funciones de apoyo ---------- */

// Carpeta principal del sitio, para que los enlaces sirvan desde index y desde pages
const CARPETA_PRINCIPAL = new URL("../", document.currentScript.src);

function direccionDe(pagina) {
  return pagina ? new URL(pagina, CARPETA_PRINCIPAL).href : "#";
}

function esPaginaActual(pagina) {
  const limpiar = (ruta) => ruta.replace(/index\.html$/, "").replace(/\.html$/, "");
  return limpiar(new URL(direccionDe(pagina)).pathname) === limpiar(location.pathname);
}

function marcaDeActual(pagina) {
  return esPaginaActual(pagina) ? 'aria-current="page"' : "";
}

// "El Colorado" se convierte en "el-colorado"
function convertirEnValor(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

function icono(nombre) {
  return `<span class="icono icono-${nombre}" aria-hidden="true"></span>`;
}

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

function telefonoEmergencia({ nombre, numero }) {
  return `
    <li>
      <a class="telefono-emergencia" ${numero ? `href="tel:${numero}"` : ""}>
        ${nombre}
        <span class="numero-emergencia">${numero || "[número a confirmar]"}</span>
      </a>
    </li>`;
}


/* ---------- Encabezado del sitio ---------- */

class EncabezadoSitio extends HTMLElement {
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


/* ---------- Pie de página ---------- */

class PieSitio extends HTMLElement {
  connectedCallback() {
    const enlaces = ENLACES_PIE.map(({ nombre, pagina }) => `
      <li><a class="enlace-pie" href="${direccionDe(pagina)}">${nombre}</a></li>`);

    this.innerHTML = `
      <footer class="pie-pagina">
        <div class="contenedor pie-pagina-contenido">
          ${marca()}
          <ul class="lista-enlaces-pie">
            ${enlaces.join("")}
            <li>
              <a class="enlace-pie enlace-pie-destacado" href="${direccionDe("pages/acceso-coordinadores.html")}">Acceso coordinadores</a>
            </li>
          </ul>
        </div>
      </footer>`;
  }
}


/* ---------- Enlace para volver al inicio ---------- */

class VolverInicio extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <a class="enlace-volver" href="${direccionDe("index.html")}">${icono("volver")} Volver al inicio</a>`;
  }
}


/* ---------- Navegación del panel ---------- */

class MenuPanel extends HTMLElement {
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


/* ---------- Selector de varias localidades ---------- */

class SelectorLocalidades extends HTMLElement {
  connectedCallback() {
    const opciones = LISTAS.localidades.map((localidad) => {
      const valor = convertirEnValor(localidad);
      return `
        <label class="opcion" for="cubre-${valor}">
          <input class="casilla" type="checkbox" id="cubre-${valor}" name="localidades" value="${valor}" data-nombre="${localidad}">
          ${localidad}
        </label>`;
    });

    this.innerHTML = `
      <div class="campo">
        <span class="nombre-campo" id="nombre-localidades">Localidades que cubrís</span>
        <details class="selector-localidades">
          <summary class="selector-localidades-boton" aria-describedby="nombre-localidades">
            <span class="localidades-elegidas"></span>
            ${icono("desplegar")}
          </summary>
          <div class="lista-opciones" role="group" aria-labelledby="nombre-localidades">
            ${opciones.join("")}
          </div>
        </details>
      </div>`;

    this.addEventListener("change", () => this.mostrarElegidas());
    this.mostrarElegidas();
  }

  mostrarElegidas() {
    const elegidas = [...this.querySelectorAll(":checked")].map((casilla) => casilla.dataset.nombre);
    this.querySelector(".localidades-elegidas").textContent =
      elegidas.join(", ") || "Elegí una o más localidades";
  }
}


/* ---------- Listas desplegables ---------- */

function completarListas() {
  document.querySelectorAll("select[data-lista]").forEach((lista) => {
    LISTAS[lista.dataset.lista].forEach((texto) => {
      lista.add(new Option(texto, convertirEnValor(texto)));
    });
  });
}


/* ---------- Registro ---------- */

customElements.define("encabezado-sitio", EncabezadoSitio);
customElements.define("pie-sitio", PieSitio);
customElements.define("volver-inicio", VolverInicio);
customElements.define("menu-panel", MenuPanel);
customElements.define("selector-localidades", SelectorLocalidades);

document.addEventListener("DOMContentLoaded", completarListas);
