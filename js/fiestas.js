/*
  fiestas.js

  Que hace:
    Viste la pagina segun la fecha: Año Nuevo, San Valentin, aniversario,
    Fiestas Patrias, Halloween y Navidad. Cambia la pregunta de entrada,
    pone una guirnalda, hace caer adornos y agrega una seccion con el
    saludo. Año Nuevo ademas trae cuenta regresiva, fuegos artificiales y
    las doce uvas de la suerte.

  Como se usa:
    Se carga antes del script principal de index.html, que lee
    fiestaDeHoy para saber que preguntar. Para ver una fiesta otro dia,
    en el PC: index.html?fecha=2026-12-31&hora=23:59&preguntar=1

  Que se edita:
    Solo el bloque CONFIGURACION.
*/

/* ==========================================================
   CONFIGURACION
   ========================================================== */

// Cada fiesta tiene:
//   id         nombre corto, sin espacios
//   desde, hasta  "MM-DD", ambos dias incluidos (puede cruzar el año)
//   pregunta   lo que se pregunta al entrar
//   consola    texto de la consolita verde de la entrada
//   titulo, mensaje  lo que dice la seccion de la fiesta ("" = sin seccion)
//   guirnalda  "luces", "corazones" o "banderines"
//   adornos    lo que cae: "confeti", "corazones" o "copos"
//   colores    colores de la guirnalda y los adornos
const FIESTAS = [
  {
    id: "anio-nuevo", desde: "12-26", hasta: "01-02",
    pregunta: "", consola: "", titulo: "", mensaje: "",   // los pone textosDeAnioNuevo()
    guirnalda: "luces", adornos: "confeti",
    colores: ["#ffd166", "#fff3cf", "#4dd8ff", "#d98e32"],
  },
  {
    id: "san-valentin", desde: "02-13", hasta: "02-14",
    pregunta: "¿Quieres ser mi San Valentín?",
    consola: "> pulso acelerado: causa conocida",
    titulo: "Feliz San Valentín",
    mensaje: "Hoy hay excusa oficial para lo que pienso todos los días: te elijo a ti.",
    guirnalda: "corazones", adornos: "corazones",
    colores: ["#ff6f91", "#e2697a", "#ffc2d1", "#ffd166"],
  },
  {
    id: "fiestas-patrias", desde: "09-17", hasta: "09-19",
    pregunta: "¿Quieres pasar este 18 conmigo?",
    consola: "> empanadas detectadas en las cercanías",
    titulo: "Felices Fiestas Patrias",
    mensaje: "Empanada en una mano y tú en la otra. No necesito más.",
    guirnalda: "banderines", adornos: "confeti",
    colores: ["#e5484d", "#ffffff", "#3b6fe0"],
  },
  {
    id: "halloween", desde: "10-30", hasta: "10-31",
    pregunta: "¿Dulce, travesura o yo?",
    consola: "> presencia extraña en la nave (eres tú, qué susto más lindo)",
    titulo: "Feliz Halloween",
    mensaje: "Disfraz recomendado: el que quieras, pero conmigo al lado.",
    guirnalda: "luces", adornos: "confeti",
    colores: ["#ff8c32", "#b58cff", "#58c472"],
  },
  {
    id: "aniversario", desde: "11-14", hasta: "11-14",
    pregunta: "", consola: "", titulo: "", mensaje: "",   // la explosion la pone index.html
    guirnalda: "corazones", adornos: "corazones",
    colores: ["#4dd8ff", "#d98e32", "#58c472"],
  },
  {
    id: "navidad", desde: "12-20", hasta: "12-25",
    pregunta: "¿Quieres pasar esta Navidad conmigo?",
    consola: "> trineo en el radar",
    titulo: "Feliz Navidad",
    mensaje: "El mejor regalo ya lo tengo, y no cabe debajo del árbol.",
    guirnalda: "luces", adornos: "copos",
    colores: ["#e5484d", "#58c472", "#ffd166", "#ffffff"],
  },
];

// Los doce deseos de las uvas, en orden
const DESEOS = [
  "Un viaje nuevo",
  "Más cerros juntos",
  "Otra carrera, a nuestro ritmo",
  "Recetas que salgan bien (y las otras también)",
  "Salud para los nuestros",
  "Series y pelis hasta tarde",
  "Muchas tonteras",
  "Paciencia en los días difíciles",
  "Más fotos de cabina",
  "Domingos sin apuro",
  "Una meta cumplida cada uno",
  "Seguir eligiéndonos",
];

/* ==========================================================
   De aqui hacia abajo no hace falta tocar nada
   ========================================================== */

// Con "reducir movimiento" activado no hay adornos cayendo ni fuegos
const fiestaSinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Busca la fiesta que corresponde a una fecha.
 *
 * Parametros:
 *   fecha  objeto Date
 *
 * Retorna:
 *   el objeto de FIESTAS, o null si ese dia no hay ninguna
 */
function buscarFiesta(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  const hoy = mes + "-" + dia;
  for (let i = 0; i < FIESTAS.length; i++) {
    const fiesta = FIESTAS[i];
    let estaDentro = false;
    if (fiesta.desde <= fiesta.hasta) {
      estaDentro = hoy >= fiesta.desde && hoy <= fiesta.hasta;
    } else {
      // el rango cruza el año: vale el final de diciembre o el principio de enero
      estaDentro = hoy >= fiesta.desde || hoy <= fiesta.hasta;
    }
    if (estaDentro) {
      return fiesta;
    }
  }
  return null;
}

/**
 * Completa los textos de Año Nuevo, que dependen del dia y del año.
 *
 * Parametros:
 *   fiesta  el objeto "anio-nuevo" de FIESTAS (se modifica)
 *   fecha   objeto Date con la fecha de hoy
 */
function textosDeAnioNuevo(fiesta, fecha) {
  const yaLlego = fecha.getMonth() === 0;
  if (yaLlego) {
    fiesta.anio = fecha.getFullYear();
    fiesta.pregunta = "¿Quieres pasar el " + fiesta.anio + " conmigo?";
    fiesta.consola = "> nueva órbita iniciada";
    fiesta.titulo = "¡Feliz " + fiesta.anio + "!";
    fiesta.mensaje = "Primera página en blanco del año, y ya sé con quién la quiero escribir.";
  } else {
    fiesta.anio = fecha.getFullYear() + 1;
    fiesta.pregunta = "¿Quieres pasar este fin de año conmigo?";
    if (fecha.getDate() === 31) {
      fiesta.pregunta = "¿Quieres recibir el " + fiesta.anio + " conmigo?";
    }
    fiesta.consola = "> preparando los motores para otra vuelta al sol";
    fiesta.titulo = "Rumbo al " + fiesta.anio;
    fiesta.mensaje = "Queda poco para dar otra vuelta. Abróchate el cinturón, que vamos juntos.";
  }
  fiesta.yaLlego = yaLlego;
}

const fiestaDeHoy = buscarFiesta(new Date());
if (fiestaDeHoy && fiestaDeHoy.id === "anio-nuevo") {
  textosDeAnioNuevo(fiestaDeHoy, new Date());
}

// ----- Lienzo de adornos y fuegos artificiales -----
// Un solo <canvas> transparente sobre toda la pantalla. No recibe toques.

const lienzo = document.createElement("canvas");
lienzo.className = "fiesta-lienzo";
lienzo.setAttribute("aria-hidden", "true");
const pincel = lienzo.getContext("2d");
// Adornos que caen todo el rato, y chispas de los fuegos artificiales
const adornos = [];
let chispasFuego = [];
// Momento del ultimo cuadro dibujado, en milisegundos
let ultimoCuadroMs = 0;

/** Ajusta el lienzo al tamaño de la pantalla (nitido en pantallas Retina). */
function ajustarLienzo() {
  const DENSIDAD_MAXIMA = 2;
  const densidad = Math.min(window.devicePixelRatio || 1, DENSIDAD_MAXIMA);
  lienzo.width = window.innerWidth * densidad;
  lienzo.height = window.innerHeight * densidad;
  pincel.setTransform(densidad, 0, 0, densidad, 0, 0);
}

/** Elige un elemento al azar de una lista. */
function elegirAlAzar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

/** Crea los adornos que caen, repartidos por toda la pantalla. */
function crearAdornos() {
  // pocos a proposito: tienen que acompañar, no tapar
  const PIXELES_POR_ADORNO = 26000;
  const cantidad = Math.min(46, Math.round(window.innerWidth * window.innerHeight / PIXELES_POR_ADORNO));
  for (let i = 0; i < cantidad; i++) {
    adornos.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      tamanio: 3 + Math.random() * 4,                 // pixeles
      velocidad: 12 + Math.random() * 22,             // pixeles por segundo
      vaiven: Math.random() * 6.28,
      giro: Math.random() * 6.28,
      color: elegirAlAzar(fiestaDeHoy.colores),
    });
  }
}

/**
 * Dibuja un corazon centrado en (0, 0).
 *
 * Parametros:
 *   medida  mitad del ancho, en pixeles
 */
function dibujarCorazon(medida) {
  pincel.beginPath();
  pincel.moveTo(0, medida);
  pincel.bezierCurveTo(-medida * 1.6, -medida * 0.1, -medida * 0.8, -medida * 1.2, 0, -medida * 0.35);
  pincel.bezierCurveTo(medida * 0.8, -medida * 1.2, medida * 1.6, -medida * 0.1, 0, medida);
  pincel.fill();
}

/** Mueve y dibuja un adorno. segundos: tiempo desde el cuadro anterior. */
function dibujarAdorno(adorno, segundos) {
  // Paso 1: caer con un vaiven suave, y volver arriba al salir
  adorno.y = adorno.y + adorno.velocidad * segundos;
  adorno.vaiven = adorno.vaiven + segundos;
  adorno.giro = adorno.giro + segundos * 0.9;
  adorno.x = adorno.x + Math.sin(adorno.vaiven) * 9 * segundos;
  if (adorno.y > window.innerHeight + 12) {
    adorno.y = -12;
    adorno.x = Math.random() * window.innerWidth;
  }
  // Paso 2: dibujar la figura que corresponde
  pincel.save();
  pincel.translate(adorno.x, adorno.y);
  pincel.fillStyle = adorno.color;
  pincel.globalAlpha = 0.5;
  if (fiestaDeHoy.adornos === "corazones") {
    pincel.rotate(Math.sin(adorno.vaiven) * 0.35);
    dibujarCorazon(adorno.tamanio);
  } else if (fiestaDeHoy.adornos === "copos") {
    pincel.beginPath();
    pincel.arc(0, 0, adorno.tamanio * 0.45, 0, 6.29);
    pincel.fillStyle = "#ffffff";
    pincel.fill();
  } else {
    // confeti: un papelito que gira sobre si mismo
    pincel.rotate(adorno.giro);
    pincel.scale(1, Math.abs(Math.cos(adorno.giro * 1.7)) * 0.9 + 0.1);
    pincel.fillRect(-adorno.tamanio * 0.6, -adorno.tamanio * 0.35, adorno.tamanio * 1.2, adorno.tamanio * 0.7);
  }
  pincel.restore();
}

/** Mueve y dibuja una chispa de fuego artificial, con su estela. */
function dibujarChispa(chispa, segundos) {
  const GRAVEDAD_PX_S2 = 95;
  const anteriorX = chispa.x;
  const anteriorY = chispa.y;
  chispa.vx = chispa.vx * (1 - 1.5 * segundos);        // roce del aire
  chispa.vy = chispa.vy * (1 - 1.5 * segundos) + GRAVEDAD_PX_S2 * segundos;
  chispa.x = chispa.x + chispa.vx * segundos;
  chispa.y = chispa.y + chispa.vy * segundos;
  chispa.vida = chispa.vida - segundos;
  if (chispa.vida <= 0) {
    return;
  }
  pincel.globalAlpha = Math.min(1, chispa.vida);
  pincel.strokeStyle = chispa.color;
  pincel.lineWidth = 2.1;
  pincel.lineCap = "round";
  pincel.beginPath();
  pincel.moveTo(anteriorX - chispa.vx * 0.045, anteriorY - chispa.vy * 0.045);
  pincel.lineTo(chispa.x, chispa.y);
  pincel.stroke();
}

/** Dibuja un cuadro completo y pide el siguiente. */
function animarLienzo(ahoraMs) {
  // al volver de otra app el salto seria enorme: se limita a 0,05 s
  const segundos = Math.min(0.05, (ahoraMs - ultimoCuadroMs) / 1000);
  ultimoCuadroMs = ahoraMs;
  pincel.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let i = 0; i < adornos.length; i++) {
    dibujarAdorno(adornos[i], segundos);
  }
  const vivas = [];
  for (let i = 0; i < chispasFuego.length; i++) {
    dibujarChispa(chispasFuego[i], segundos);
    if (chispasFuego[i].vida > 0) {
      vivas.push(chispasFuego[i]);
    }
  }
  chispasFuego = vivas;
  pincel.globalAlpha = 1;
  requestAnimationFrame(animarLienzo);
}

/**
 * Hace estallar un fuego artificial.
 *
 * Parametros:
 *   x, y  punto del estallido, en pixeles desde arriba a la izquierda
 */
function lanzarFuego(x, y) {
  const CANTIDAD = 64;
  const alcance = 150 + Math.random() * 130;           // pixeles por segundo
  const colorPrincipal = elegirAlAzar(fiestaDeHoy.colores);
  for (let i = 0; i < CANTIDAD; i++) {
    const angulo = 6.283 * i / CANTIDAD;
    const fuerza = alcance * (0.35 + Math.random() * 0.75);
    let color = colorPrincipal;
    if (i % 4 === 0) {
      color = "#ffffff";
    }
    chispasFuego.push({
      x: x, y: y, color: color, vida: 1.1 + Math.random() * 0.8,
      vx: Math.cos(angulo) * fuerza, vy: Math.sin(angulo) * fuerza - 40,
    });
  }
}

/**
 * Lanza una tanda de fuegos artificiales en lugares al azar.
 *
 * Parametros:
 *   cantidad   cuantos estallidos
 *   cadaMs     milisegundos entre uno y otro
 */
function espectaculoDeFuegos(cantidad, cadaMs) {
  if (fiestaSinMovimiento) {
    return;
  }
  for (let i = 0; i < cantidad; i++) {
    setTimeout(function () {
      lanzarFuego(window.innerWidth * (0.12 + Math.random() * 0.76),
                  window.innerHeight * (0.12 + Math.random() * 0.42));
    }, i * cadaMs + Math.random() * cadaMs * 0.6);
  }
}

// ----- Guirnalda -----

/**
 * Arma la guirnalda que cuelga arriba: un cable en ondas con luces,
 * corazones o banderines.
 *
 * Retorna:
 *   el <div> con la guirnalda, listo para agregar
 */
function crearGuirnalda() {
  const ONDAS = 5;
  const COLGANTES_POR_ONDA = 5;
  const ANCHO = 1000;
  const anchoOnda = ANCHO / ONDAS;
  const CAIDA = 34;            // cuanto cuelga el cable en cada onda
  let cable = "M 0 6";
  let colgantes = "";
  let numero = 0;
  for (let onda = 0; onda < ONDAS; onda++) {
    const inicio = onda * anchoOnda;
    cable = cable + " Q " + (inicio + anchoOnda / 2) + " " + (6 + CAIDA * 2) + " " + (inicio + anchoOnda) + " 6";
    for (let i = 0; i < COLGANTES_POR_ONDA; i++) {
      const avance = (i + 0.5) / COLGANTES_POR_ONDA;
      const x = inicio + anchoOnda * avance;
      const y = 6 + CAIDA * 4 * avance * (1 - avance);
      const color = fiestaDeHoy.colores[numero % fiestaDeHoy.colores.length];
      const retraso = "animation-delay:" + (numero * 0.37 % 2.4).toFixed(2) + "s";
      if (fiestaDeHoy.guirnalda === "banderines") {
        colgantes += '<path class="colgante" d="M ' + (x - 13) + " " + y + " h 26 l -13 27 z\" fill=\"" + color + '"/>';
      } else if (fiestaDeHoy.guirnalda === "corazones") {
        colgantes += '<path class="colgante foco" style="' + retraso + '" fill="' + color + '" d="M ' + x + " " + (y + 24) +
          " c -20 -13 -12 -25 0 -15 c 12 -10 20 2 0 15 z\"/>";
      } else {
        colgantes += '<g class="foco" style="' + retraso + '"><rect x="' + (x - 3.5) + '" y="' + y + '" width="7" height="6" rx="1.5" fill="#4a5468"/>' +
          '<ellipse cx="' + x + '" cy="' + (y + 14) + '" rx="6.5" ry="9" fill="' + color + '"/>' +
          '<circle cx="' + x + '" cy="' + (y + 14) + '" r="17" fill="' + color + '" opacity="0.16"/></g>';
      }
      numero = numero + 1;
    }
  }
  const caja = document.createElement("div");
  caja.className = "fiesta-guirnalda";
  caja.setAttribute("aria-hidden", "true");
  caja.innerHTML = '<svg viewBox="0 0 ' + ANCHO + ' 90" preserveAspectRatio="xMidYMin slice">' +
    '<path d="' + cable + '" fill="none" stroke="#56617a" stroke-width="2"/>' + colgantes + "</svg>";
  return caja;
}

// ----- Seccion de la fiesta -----

/** Crea un elemento con su clase y su texto. */
function crearElemento(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  if (texto) {
    elemento.textContent = texto;
  }
  return elemento;
}

/**
 * Agrega la cuenta regresiva a la medianoche del 31. Al llegar a cero
 * cambia los textos y lanza los fuegos, sin recargar la pagina.
 *
 * Parametros:
 *   seccion  la seccion de la fiesta, con su titulo y su mensaje
 */
function agregarCuentaRegresiva(seccion) {
  // Paso 1: las cuatro casillas, con el mismo aspecto del contador
  const contador = crearElemento("div", "contador fiesta-cuenta", "");
  const numeros = [];
  const nombres = ["Días", "Horas", "Minutos", "Segundos"];
  for (let i = 0; i < nombres.length; i++) {
    const unidad = crearElemento("div", "unidad", "");
    const numero = crearElemento("div", "numero", "0");
    unidad.appendChild(numero);
    unidad.appendChild(crearElemento("div", "etiqueta", nombres[i]));
    contador.appendChild(unidad);
    numeros.push(numero);
  }
  seccion.querySelector(".fiesta-mensaje").after(contador);

  // Paso 2: actualizarlas cada segundo
  const medianoche = new Date(fiestaDeHoy.anio, 0, 1);
  function actualizar() {
    const faltanSegundos = Math.ceil((medianoche - new Date()) / 1000);
    if (faltanSegundos <= 0) {
      clearInterval(reloj);
      llegoElAnioNuevo(seccion, contador);
      return;
    }
    numeros[0].textContent = Math.floor(faltanSegundos / 86400);
    numeros[1].textContent = Math.floor(faltanSegundos / 3600) % 24;
    numeros[2].textContent = Math.floor(faltanSegundos / 60) % 60;
    numeros[3].textContent = faltanSegundos % 60;
  }
  const reloj = setInterval(actualizar, 1000);
  actualizar();
}

/** Lo que pasa a medianoche: textos nuevos, sin cuenta y con fuegos. */
function llegoElAnioNuevo(seccion, contador) {
  textosDeAnioNuevo(fiestaDeHoy, new Date(fiestaDeHoy.anio, 0, 1));
  seccion.querySelector(".titulo-seccion").textContent = fiestaDeHoy.titulo;
  seccion.querySelector(".fiesta-mensaje").textContent = fiestaDeHoy.mensaje;
  contador.remove();
  const pregunta = document.querySelector(".intro-pregunta");
  if (pregunta) {
    pregunta.textContent = fiestaDeHoy.pregunta;
  }
  espectaculoDeFuegos(34, 480);
}

/**
 * Agrega el racimo de las doce uvas: cada una que se toca muestra un
 * deseo; al terminar hay fuegos artificiales.
 */
function agregarUvas(seccion) {
  const FILAS = [4, 3, 3, 2];   // uvas por fila, suman 12
  let comidas = 0;
  const caja = crearElemento("div", "uvas", "");
  caja.appendChild(crearElemento("p", "uvas-titulo", "Doce uvas, doce deseos"));
  const racimo = crearElemento("div", "racimo", "");
  const deseo = crearElemento("p", "uvas-deseo", "Toca una uva por cada deseo");
  deseo.setAttribute("aria-live", "polite");
  for (let f = 0; f < FILAS.length; f++) {
    const fila = crearElemento("div", "racimo-fila", "");
    for (let i = 0; i < FILAS[f]; i++) {
      const uva = crearElemento("button", "uva", "");
      uva.type = "button";
      uva.setAttribute("aria-label", "Comer una uva");
      uva.addEventListener("click", function () {
        deseo.textContent = (comidas + 1) + ". " + DESEOS[comidas];
        comidas = comidas + 1;
        uva.disabled = true;
        if (comidas === DESEOS.length) {
          espectaculoDeFuegos(12, 380);
        }
      });
      fila.appendChild(uva);
    }
    racimo.appendChild(fila);
  }
  caja.appendChild(racimo);
  caja.appendChild(deseo);
  seccion.appendChild(caja);
}

/** Arma la seccion de la fiesta y la pone justo despues de la portada. */
function agregarSeccionDeFiesta() {
  const seccion = crearElemento("section", "fiesta aparece", "");
  seccion.id = "fiesta";
  const encabezado = crearElemento("div", "encabezado", "");
  encabezado.appendChild(crearElemento("span", "etiqueta-seccion", "Edición especial"));
  encabezado.appendChild(crearElemento("h2", "titulo-seccion", fiestaDeHoy.titulo));
  seccion.appendChild(encabezado);
  seccion.appendChild(crearElemento("p", "fiesta-mensaje", fiestaDeHoy.mensaje));
  document.querySelector(".hero").after(seccion);

  if (fiestaDeHoy.id === "anio-nuevo") {
    if (!fiestaDeHoy.yaLlego) {
      agregarCuentaRegresiva(seccion);
    }
    if (!fiestaSinMovimiento) {
      const boton = crearElemento("button", "fiesta-boton", "Lanzar fuegos artificiales");
      boton.type = "button";
      boton.addEventListener("click", function () { espectaculoDeFuegos(7, 260); });
      seccion.appendChild(boton);
    }
    agregarUvas(seccion);
  }
}

/** Viste la pagina para la fiesta de hoy. */
function decorarPagina() {
  document.documentElement.classList.add("hay-fiesta");
  document.documentElement.style.setProperty("--fiesta", fiestaDeHoy.colores[0]);
  document.querySelector(".hero").prepend(crearGuirnalda());
  document.getElementById("intro").prepend(crearGuirnalda());
  if (fiestaDeHoy.titulo) {
    agregarSeccionDeFiesta();
  }
  if (!fiestaSinMovimiento) {
    document.body.appendChild(lienzo);
    ajustarLienzo();
    window.addEventListener("resize", ajustarLienzo);
    crearAdornos();
    requestAnimationFrame(animarLienzo);
  }
}
if (fiestaDeHoy) {
  decorarPagina();
}
