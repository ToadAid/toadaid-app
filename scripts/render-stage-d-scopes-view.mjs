// Deterministic render ceremony for the Stage D-P33 scopes view.
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const checkOnly = process.argv.includes("--check");
const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
const fromRoot = (path) => new URL(path, `file://${repositoryRoot}/`);
const esbuildPackage = JSON.parse(
  await readFile(fromRoot("node_modules/esbuild/package.json"), "utf8"),
);

const options = {
  stdin: {
    contents:
      'import record from "./src/scopes/pond-stage-d-scopes-record.js";\n' +
      "export { record as pondStageDScopesRecord };\n" +
      "export default record;\n",
    resolveDir: repositoryRoot,
    sourcefile: "pond-stage-d-scopes-entry.ts",
  },
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2022"],
  splitting: false,
  minify: false,
  keepNames: true,
  legalComments: "none",
  charset: "utf8",
  logLevel: "silent",
};

const normalized = (value) => {
  const stripped = value.replace(/[ \t]+$/gm, "");
  return stripped.endsWith("\n") ? stripped : `${stripped}\n`;
};

const result = await build({ ...options, write: false });
const bundleText = normalized(result.outputFiles[0].text);
const bundleUrl = fromRoot("ui/generated/pond-stage-d-scopes.js");

const provenance = {
  record: "src/scopes/pond-stage-d-scopes-record.ts",
  inputs: [
    "src/contracts/pond-scope-isolation-proof.ts",
    "src/fixtures/stage-a6-scope-isolation-proof.ts",
  ],
  renderedStages: ["D-P33"],
  contractVersions: ["pond-scopes-view-d-p33", "pond-scope-isolation-proof-a6"],
  bundler: { name: "esbuild", version: esbuildPackage.version },
  authority: "none",
  runtimeActivationPosture: "not_included",
  note:
    "In-memory scopes presentation only; the view shows the A6 isolation proof " +
    "corpus without selecting or switching a scope, sharing or releasing any " +
    "record, evaluating read authorization, or establishing membership.",
};
const provenanceText = `${JSON.stringify(provenance, null, 2)}\n`;
const provenanceUrl = fromRoot("ui/generated/pond-stage-d-scopes-provenance.json");

if (checkOnly) {
  const [committedBundle, committedProvenance] = await Promise.all([
    readFile(bundleUrl, "utf8"),
    readFile(provenanceUrl, "utf8"),
  ]);
  if (committedBundle !== bundleText || committedProvenance !== provenanceText) {
    console.error("STALE: Stage D-P33 generated artifacts differ from a fresh render.");
    process.exit(1);
  }
  console.log("POND_STAGE_D_SCOPES_VIEW_RENDER_CHECK_PASS");
} else {
  await Promise.all([
    writeFile(bundleUrl, bundleText),
    writeFile(provenanceUrl, provenanceText),
  ]);
  console.log("POND_STAGE_D_SCOPES_VIEW_RENDERED");
}
