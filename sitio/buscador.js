export const normal = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const separar = (t) => normal(t).split(/[^a-z0-9ñ]+/).filter(Boolean);
export const MODELOS = { cbow: "Word2VCbow", skipgram: "Word2VSkip", word2vec: "Word2V" };
export const UMBRAL = 0.79;

/** Arma el modelo con su vocabulario y sus vectores de un byte por componente. */
export function armarModelo({ dimension, palabras }, datos) {
  const normas = new Float64Array(palabras.length);
  for (let i = 0; i < palabras.length; i++) { let s = 0; for (let j = 0; j < dimension; j++) s += datos[i * dimension + j] ** 2; normas[i] = Math.sqrt(s); }
  return { dimension, palabras, datos, normas, indice: new Map(palabras.map((p, i) => [p, i])) };
}

/** Los términos más parecidos al promedio de los vectores de la consulta. */
export function similares(modelo, terminos, cuantos = 30) {
  const { dimension: d, datos, normas, palabras, indice } = modelo, usados = new Set(terminos.map((t) => indice.get(t)).filter((i) => i !== undefined));
  if (!usados.size) return [];
  const centro = new Float64Array(d);
  for (const i of usados) for (let j = 0; j < d; j++) centro[j] += datos[i * d + j] / normas[i];
  const norma = Math.hypot(...centro), lista = [];
  for (let i = 0; i < palabras.length; i++) {
    if (usados.has(i)) continue;
    let s = 0; for (let j = 0; j < d; j++) s += centro[j] * datos[i * d + j];
    lista.push([palabras[i], s / (norma * normas[i])]);
  }
  return lista.sort((a, b) => b[1] - a[1]).slice(0, cuantos);
}

/** Cada documento queda con sus palabras clave y las formas, también mal leídas, en que aparecen. */
export const prepararDocumentos = (crudos) => crudos.map(([nombre, asunto, claves]) => {
  const lista = claves.map((c) => { const [texto, otras] = Array.isArray(c) ? c : [c, ""]; return { texto, formas: new Set([...separar(texto), ...separar(otras)]) }; });
  return { nombre, asunto, claves: lista, formas: new Set(lista.flatMap((c) => [...c.formas])) };
});

/** Busca los términos en las palabras clave. Con `propias`, también las palabras que escribió la persona. */
export function buscar(modelo, documentos, consulta, { propias = true } = {}) {
  const palabras = [...new Set(separar(consulta))], conocidas = palabras.filter((p) => modelo.indice.has(p));
  const parecidos = similares(modelo, conocidas).filter(([, s]) => s > UMBRAL);
  const terminos = [...(propias ? palabras.filter((p) => p.length > 3 || conocidas.includes(p)).map((p) => [p, 1]) : []), ...parecidos];
  const resultados = [];
  for (const documento of documentos) {
    const hallados = terminos.filter(([t]) => documento.formas.has(t));
    if (hallados.length) resultados.push({ documento, similitud: hallados[0][1], exactos: hallados.filter(([, s]) => s === 1).length, terminos: hallados.map(([t]) => t) });
  }
  resultados.sort((a, b) => b.exactos - a.exactos || b.similitud - a.similitud || b.terminos.length - a.terminos.length);
  return { conocidas, desconocidas: palabras.filter((p) => p.length > 3 && !conocidas.includes(p)), parecidos, resultados };
}

export const enlacePDF = (nombre) => "https://github.com/cardel-trabajos-de-grado/C27-AplicativoTesis/blob/master/static/Resoluciones/" + encodeURIComponent(nombre + ".pdf");
