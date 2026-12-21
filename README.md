# Buscador de resoluciones, versión web

Encuentra resoluciones de la Universidad del Valle por la cercanía de significado con la consulta.

**En línea:** https://cardel-trabajos-de-grado.github.io/C27-resoluciones-web/

| | |
|---|---|
| Trabajo de grado | Desarrollo de un prototipo para el acceso a la información contenida en las resoluciones expedidas por la Universidad del Valle |
| Autores | Camilo Rebellón Girón y Mateo Echeverry Correa |
| Director | Carlos Andrés Delgado Saavedra |
| Universidad y programa | Universidad del Valle, sede Tuluá. Ingeniería de Sistemas |
| Año | 2021 |
| Código original | [Aplicación](https://github.com/cardel-trabajos-de-grado/C27-AplicativoTesis) y [procesamiento de los textos](https://github.com/cardel-trabajos-de-grado/C27-PLNTesis) |

## Qué trae

- **Búsqueda.** La consulta se amplía con los términos que el modelo considera parecidos. Se busca en las palabras clave de 260 resoluciones.
- **Tres modelos.** Son los que entrenaron los autores: Word2VCbow, Word2VSkip y Word2V.
- **Votos.** Cada resultado se puede marcar como útil o no. Con eso se calcula la precisión de cada modelo, como en el trabajo.
- **El trabajo, en pestañas.** El problema, cómo se hizo y los resultados, con las cifras del documento de grado.
- **Temas.** Los seis que identificaron los autores. Cada subtema abre su búsqueda.

## Cómo funciona

1. Promedia los vectores de las palabras de la consulta.
2. Toma los 30 términos más cercanos y deja los que superan 0,79 de similitud.
3. Busca esos términos en las palabras clave de cada resolución y ordena los resultados.

Los vectores se guardan con un byte por componente. Las pruebas comparan los resultados con los de los vectores originales.

## Diferencias con la aplicación original

- **Umbral.** Aquí cada término se compara con su propia similitud. El original la leía de otra lista.
- **Palabras de la consulta.** También se buscan, y van primero. Se puede desactivar.
- **Nombres de personas.** Se quitaron del vocabulario y de las palabras clave. Los homenajes aparecen como "Reconocimiento a una persona". Dos cátedras y un plan de becas conservan su nombre oficial.
- **Errores de lectura.** Algunas palabras mal reconocidas se corrigieron. Trece resoluciones aparecían sin asunto y se volvieron a leer. En RCA-027(4), RCA-134(4) y RCS-054(1) el documento no trae uno, y en RCS-018(2) es muy general. En esas cuatro se resumió lo que resuelven.
- **Votos.** Quedan en el navegador de cada persona.

## Nota sobre las cifras

El documento habla de 3000 modelos por variante. El código y las hojas de cálculo dan 2800, y esa es la cifra que usa la página.

## Cómo ejecutarla

```bash
python3 -m http.server -d sitio 8000
```

Las pruebas corren con Node 22: `node --test tests/buscador.test.js`.

## Licencia

El repositorio original no declara licencia. Los derechos del trabajo son de sus autores.
