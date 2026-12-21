import { $, crear, boton, vistas } from "./comun.js";
import { MODELOS, armarModelo, buscar, enlacePDF, prepararDocumentos, separar } from "./buscador.js";
const mostrar = vistas();
const CLAVE = "resoluciones-votos", POR_PAGINA = 15, listos = {};
let votos = {}, actual = null, visibles = 0;
try { votos = JSON.parse(localStorage.getItem(CLAVE)) ?? {}; } catch { votos = {}; }
const documentos = prepararDocumentos(await (await fetch("datos/resoluciones.json")).json());
const modelo = async (m) => listos[m] ??= Promise.all([fetch(`datos/${m}.json`).then((r) => r.json()), fetch(`datos/${m}.bin`).then((r) => r.arrayBuffer())]).then(([v, b]) => armarModelo(v, new Int8Array(b)));
for (const [k, n] of Object.entries(MODELOS)) $("modelo").append(new Option(n, k));

function votar(k, valor, fila) { votos[k] = valor; try { localStorage.setItem(CLAVE, JSON.stringify(votos)); } catch { /* sin almacenamiento */ } marcar(k, fila); precision(); }
const marcar = (k, fila) => { for (const b of fila.querySelectorAll("button")) b.setAttribute("aria-pressed", votos[k] === b.dataset.v); };
function precision() {
  const filas = Object.entries(MODELOS).map(([m, n]) => { const v = Object.entries(votos).filter(([k]) => k.startsWith(m + "|")).map(([, x]) => x), si = v.filter((x) => x === "si").length; return [n, v.length, si, v.length ? (si / v.length).toLocaleString("es-CO", { maximumFractionDigits: 2 }) : "sin votos"]; });
  $("precision").replaceChildren(...filas.map((f) => crear("tr", {}, ...f.map((x, i) => crear("td", { className: i ? "n" : "" }, String(x))))));
}
function tarjeta({ documento: d, terminos }) {
  const k = `${$("modelo").value}|${$("consulta").value.trim().toLowerCase()}|${d.nombre}`, con = new Set(terminos), esta = (c) => [...c.formas].some((f) => con.has(f));
  const claves = [...d.claves].sort((a, b) => esta(b) - esta(a)).slice(0, 8);
  const voto = crear("span", { className: "fila voto" }, "¿Le sirvió?", ...[["si", "Sí"], ["no", "No"]].map(([v, t]) => { const b = boton(t, () => votar(k, v, voto)); b.dataset.v = v; b.setAttribute("aria-label", `${t}, ${d.nombre}`); return b; }));
  marcar(k, voto);
  return crear("li", { className: "caja" }, crear("h3", {}, d.asunto || "Asunto ilegible en el documento escaneado"),
    crear("p", { className: "suave" }, "Archivo: ", crear("a", { href: enlacePDF(d.nombre) }, d.nombre + ".pdf")),
    crear("p", { className: "claves" }, ...claves.map((c) => crear(esta(c) ? "mark" : "span", {}, c.texto))), voto);
}
function masResultados() {
  const lote = actual.resultados.slice(visibles, visibles + POR_PAGINA); visibles += lote.length;
  $("resultados").append(...lote.map(tarjeta)); $("mas").hidden = visibles >= actual.resultados.length;
  return lote.length;
}
async function hacer(e) {
  e?.preventDefault(); const texto = $("consulta").value;
  if (!separar(texto).length) { $("estado").textContent = "Escriba al menos una palabra."; return; }
  $("estado").textContent = "Buscando…"; let m;
  try { m = await modelo($("modelo").value); } catch { delete listos[$("modelo").value]; $("estado").textContent = "No se pudo cargar el modelo. Revise la conexión y vuelva a buscar."; return; }
  actual = buscar(m, documentos, texto, { propias: $("propias").checked }); visibles = 0; $("resultados").replaceChildren();
  const n = actual.resultados.length, d = actual.desconocidas;
  $("estado").textContent = (n ? `${n} ${n === 1 ? "resolución" : "resoluciones"}, de la más cercana a la menos cercana.` : "Ninguna resolución coincide.") + (d.length ? ` El modelo no conoce: ${d.join(", ")}.` : "");
  $("terminos").hidden = !actual.parecidos.length; $("lista-terminos").replaceChildren(...actual.parecidos.map(([p, s]) => crear("li", {}, p, crear("span", { className: "suave" }, " " + s.toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })))));
  masResultados();
}
$("formulario").onsubmit = hacer; $("modelo").onchange = $("propias").onchange = () => actual && hacer();
$("mas").onclick = () => { const desde = visibles; masResultados(); $("resultados").children[desde]?.querySelector("a").focus(); };
$("ejemplos").append(...["reingreso y traslado", "exención de matrícula", "trabajo de grado", "semilleros de investigación"].map((t) => boton(t, () => { $("consulta").value = t; hacer(); })));
$("borrar").onclick = () => { votos = {}; try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ } precision(); for (const b of document.querySelectorAll(".voto button")) b.setAttribute("aria-pressed", false); };
for (const b of document.querySelectorAll("[data-buscar]")) b.onclick = () => { $("consulta").value = b.dataset.buscar; mostrar("v-buscador"); $("consulta").focus(); hacer(); };
precision();
