/**
 * Stands in for satellite.js's WebAssembly builds (`#wasm-single-thread`, `#wasm-multi-thread`) in the extension:
 * the engine only uses its JavaScript SGP4 (`json2satrec`, `propagate`), and extension pages forbid WebAssembly
 * without `wasm-unsafe-eval`. Never called.
 */
export default function createWasmModule(): never {
  throw new Error('satellite.js WebAssembly is not bundled in the extension');
}
