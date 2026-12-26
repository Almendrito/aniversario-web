/*
  sw.js

  Que hace:
    Permite abrir la pagina sin internet. Con internet siempre se pide la
    version nueva y se guarda una copia; sin internet se usa la copia.
    La musica, Spotify y los mensajes necesitan conexion.
*/

const NOMBRE_COPIA = "aniversario-v1";

// Al activarse, borra las copias viejas de esta misma pagina (no las de
// otras paginas del mismo dominio, como Mi Semana)
self.addEventListener("activate", function (evento) {
  evento.waitUntil(caches.keys().then(function (nombres) {
    const borradas = [];
    for (let i = 0; i < nombres.length; i++) {
      if (nombres[i].indexOf("aniversario-") === 0 && nombres[i] !== NOMBRE_COPIA) {
        borradas.push(caches.delete(nombres[i]));
      }
    }
    return Promise.all(borradas);
  }));
});

/** Pide el archivo a internet y guarda una copia; si falla, usa la copia. */
async function pedirYGuardar(pedido) {
  const copia = await caches.open(NOMBRE_COPIA);
  try {
    const respuesta = await fetch(pedido);
    if (respuesta.status === 200) {
      copia.put(pedido, respuesta.clone());
    }
    return respuesta;
  } catch (error) {
    const guardada = await copia.match(pedido, { ignoreSearch: true });
    if (guardada) {
      return guardada;
    }
    throw error;
  }
}

self.addEventListener("fetch", function (evento) {
  const direccion = new URL(evento.request.url);
  // Solo archivos propios. El audio se deja pasar: Safari lo pide por
  // pedazos y eso no se lleva bien con las copias.
  if (evento.request.method !== "GET" || direccion.origin !== self.location.origin ||
      direccion.pathname.endsWith(".mp3")) {
    return;
  }
  evento.respondWith(pedirYGuardar(evento.request));
});
