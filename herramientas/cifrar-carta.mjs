/*
  cifrar-carta.mjs

  Que hace:
    Cifra la carta para que en GitHub no se pueda leer. La pagina la
    descifra en el telefono cuando se escribe la clave correcta.

  Como se ejecuta (desde la carpeta del proyecto):
    node herramientas/cifrar-carta.mjs "la clave"

  Que necesita:
    - Node.js
    - privado/carta.html con el texto de la carta (esa carpeta no se
      sube a GitHub)

  Que produce:
    carta.cifrada.json, que si se sube.
*/

// fs: leer la carta y guardar el resultado
import { readFileSync, writeFileSync } from "node:fs";
// webcrypto: el mismo cifrado que traen los navegadores
import { webcrypto } from "node:crypto";

// Cuantas veces se "muele" la clave. Mientras mas alto, mas lento es
// para alguien probar muchas claves seguidas.
const ITERACIONES = 2000000;
const LARGO_SAL_BYTES = 16;
const LARGO_IV_BYTES = 12;

// Paso 1: la clave, escrita igual como la compara la pagina
const claveEscrita = process.argv[2];
if (!claveEscrita) {
  console.error('Falta la clave. Uso: node herramientas/cifrar-carta.mjs "la clave"');
  process.exit(1);
}
const clave = claveEscrita.trim().toLowerCase();
const carta = readFileSync("privado/carta.html", "utf-8");

// Paso 2: convertir la clave en una llave de cifrado
const codificador = new TextEncoder();
const sal = webcrypto.getRandomValues(new Uint8Array(LARGO_SAL_BYTES));
const iv = webcrypto.getRandomValues(new Uint8Array(LARGO_IV_BYTES));
const base = await webcrypto.subtle.importKey("raw", codificador.encode(clave), "PBKDF2", false, ["deriveKey"]);
const llave = await webcrypto.subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: ITERACIONES },
  base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);

// Paso 3: cifrar y guardar todo como texto
const cifrada = await webcrypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, llave, codificador.encode(carta));
const resultado = {
  iteraciones: ITERACIONES,
  sal: Buffer.from(sal).toString("base64"),
  iv: Buffer.from(iv).toString("base64"),
  datos: Buffer.from(cifrada).toString("base64"),
};
writeFileSync("carta.cifrada.json", JSON.stringify(resultado, null, 2) + "\n");
console.log("Lista: carta.cifrada.json");
