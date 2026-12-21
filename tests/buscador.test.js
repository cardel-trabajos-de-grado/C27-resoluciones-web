import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { MODELOS, UMBRAL, armarModelo, buscar, prepararDocumentos, similares } from "../sitio/buscador.js";
const leer = (r) => readFileSync(new URL(r, import.meta.url)), json = (r) => JSON.parse(leer(r));
const modelo = (m) => armarModelo(json(`../sitio/datos/${m}.json`), new Int8Array(leer(`../sitio/datos/${m}.bin`)));
const documentos = prepararDocumentos(json("../sitio/datos/resoluciones.json"));
for (const m of Object.keys(MODELOS)) test(`${m}: los vectores compactos dan los términos del modelo original`, () => {
  const w = modelo(m);
  for (const [consulta, esperado] of Object.entries(json(`${m}.json`))) {
    const dio = similares(w, consulta.split(" ")), t = new Map(dio);
    assert.ok(esperado.filter(([p]) => t.has(p)).length >= 26, `${consulta}: ${dio.length}`);
    for (const [p, s] of esperado) if (t.has(p)) assert.ok(Math.abs(t.get(p) - s) < 0.01, p);
  }
});
test("son 260 resoluciones, cada una con asunto y palabras clave", () => { assert.equal(documentos.length, 260); assert.ok(documentos.every((d) => d.asunto.trim() && d.claves.length)); });
test("las palabras escritas van primero y se pueden quitar", () => {
  const w = modelo("word2vec"), con = buscar(w, documentos, "matrícula"), sin = buscar(w, documentos, "matrícula", { propias: false });
  assert.ok(con.resultados[0].terminos.includes("matricula")); assert.ok(sin.resultados.every((r) => !r.terminos.includes("matricula")));
  assert.ok(con.parecidos.every(([, s]) => s > UMBRAL));
});
test("una palabra desconocida no rompe la búsqueda", () => { const r = buscar(modelo("cbow"), documentos, "xilófono"); assert.deepEqual(r.desconocidas, ["xilofono"]); assert.equal(r.resultados.length, 0); });
