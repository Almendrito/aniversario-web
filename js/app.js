/*
  app.js

  Que hace:
    Lo que convierte la pagina en una app: menu flotante, instrucciones
    para instalarla en iPhone, iPad o Mac, funcionamiento sin internet y
    recarga sola cuando se abre un dia distinto.

  Como se usa:
    Se carga despues del script principal de index.html.
*/

// Secciones que puede mostrar el menu, en el orden de la pagina
const SECCIONES_DEL_MENU = [
  { id: "fiesta", nombre: "Edición especial" },
  { id: "contador", nombre: "Tiempo juntos" },
  { id: "trayectoria", nombre: "Recuerdos" },
  { id: "galeria", nombre: "Fotos" },
  { id: "playlist", nombre: "Playlist" },
  { id: "bitacora", nombre: "Cosas que te escribo" },
  { id: "mensajes", nombre: "Mensajes" },
  { id: "carta", nombre: "La carta" },
];

/** Arma el menu flotante con las secciones que se ven hoy. */
function crearMenu() {
  // Paso 1: el boton y la lista
  const caja = document.createElement("nav");
  caja.className = "menu-flotante";
  caja.setAttribute("aria-label", "Secciones de la página");
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "menu-boton";
  boton.textContent = "Ir a";
  boton.setAttribute("aria-expanded", "false");
  const lista = document.createElement("div");
  lista.className = "menu-lista";
  lista.hidden = true;

  /** Abre o cierra la lista. */
  function mostrarLista(abrir) {
    lista.hidden = !abrir;
    boton.setAttribute("aria-expanded", String(abrir));
    if (abrir) {
      llenarLista();
    }
  }

  /** Vuelve a armar los enlaces: hay secciones que se esconden solas. */
  function llenarLista() {
    lista.innerHTML = "";
    for (let i = 0; i < SECCIONES_DEL_MENU.length; i++) {
      const seccion = document.getElementById(SECCIONES_DEL_MENU[i].id);
      if (!seccion || seccion.hidden) {
        continue;
      }
      const enlace = document.createElement("a");
      enlace.href = "#" + SECCIONES_DEL_MENU[i].id;
      enlace.textContent = SECCIONES_DEL_MENU[i].nombre;
      enlace.addEventListener("click", function () { mostrarLista(false); });
      lista.appendChild(enlace);
    }
  }

  // Paso 2: abrir con el boton; cerrar tocando afuera o con Escape
  boton.addEventListener("click", function () { mostrarLista(lista.hidden); });
  document.addEventListener("click", function (evento) {
    if (!caja.contains(evento.target)) {
      mostrarLista(false);
    }
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && !lista.hidden) {
      mostrarLista(false);
      boton.focus();
    }
  });
  caja.appendChild(lista);
  caja.appendChild(boton);
  document.body.appendChild(caja);
}
crearMenu();

/**
 * Muestra como instalar la pagina, segun el aparato. Si ya se abrio
 * como app, o no es un aparato de Apple, la seccion sigue escondida.
 */
function mostrarInstrucciones() {
  const seccion = document.getElementById("instalar");
  const yaEsApp = window.navigator.standalone === true ||
                  window.matchMedia("(display-mode: standalone)").matches;
  const esMovil = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
                  // el iPad se presenta como Mac, pero tiene pantalla tactil
                  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const esMac = /Macintosh/.test(navigator.userAgent) && !esMovil;
  if (yaEsApp || (!esMovil && !esMac)) {
    return;
  }
  document.getElementById("pasosMovil").hidden = !esMovil;
  document.getElementById("pasosMac").hidden = !esMac;
  seccion.hidden = false;
}
mostrarInstrucciones();

// La app instalada puede quedar abierta varios dias en segundo plano. Al
// volver a ella en otro dia se recarga, para que aparezca la pregunta
// nueva y, si toca, la fiesta.
const diaEnQueSeAbrio = claveFecha(new Date());
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && claveFecha(new Date()) !== diaEnQueSeAbrio) {
    location.reload();
  }
});

// sw.js guarda una copia de la pagina para abrirla sin internet. Solo en
// la pagina publicada, para que no moleste al probar cambios en el PC.
if ("serviceWorker" in navigator && location.hostname === "almendrito.github.io") {
  navigator.serviceWorker.register("sw.js");
}
