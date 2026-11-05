export default function GeneratorPage() {
  return (
    <main style={{ padding: 24, fontFamily: "system-ui" }}>
      <h1>Generador de ads</h1>
      <p>
        Fase 1: importa un preset <code>.md</code>, lanza un static y consulta el
        historial. APIs: <code>/api/generator/presets</code>,{" "}
        <code>/api/generator/runs</code>.
      </p>
    </main>
  );
}
