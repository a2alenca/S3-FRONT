/**
 * Configuración de Babel exclusiva para Jest.
 *
 * El proyecto usa Vite, por lo que no se modifica su build. Babel solo se usa
 * para transformar JSX y módulos ESM a CommonJS durante las pruebas.
 *
 * El plugin local reemplaza `import.meta` por un objeto equivalente para que
 * Jest pueda ejecutar módulos que usan `import.meta.env` (BASE_URL, DEV,
 * VITE_MSW_ENABLED) sin tocar el código fuente ni la configuración de Vite.
 */
function reemplazarImportMeta({ types: t }) {
  return {
    name: "reemplazar-import-meta-para-jest",
    visitor: {
      MetaProperty(ruta) {
        if (
          t.isIdentifier(ruta.node.meta, { name: "import" }) &&
          t.isIdentifier(ruta.node.property, { name: "meta" })
        ) {
          ruta.replaceWith(
            t.objectExpression([
              t.objectProperty(
                t.identifier("env"),
                t.memberExpression(
                  t.identifier("process"),
                  t.identifier("env")
                )
              ),
              t.objectProperty(t.identifier("hot"), t.identifier("undefined")),
            ])
          );
        }
      },
    },
  };
}

module.exports = {
  presets: [
    [
      "@babel/preset-env",
      {
        targets: { node: "current" },
      },
    ],
    [
      "@babel/preset-react",
      {
        runtime: "automatic",
      },
    ],
  ],
  plugins: [reemplazarImportMeta],
};
