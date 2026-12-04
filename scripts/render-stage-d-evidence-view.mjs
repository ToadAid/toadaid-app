// Deterministic render ceremony for the Stage D-P34 evidence view.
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
      'import record from "./src/evidence/pond-stage-d-evidence-record.js";\n' +
      "export { record as pondStageDEvidenceRecord };\n" +
      "export default record;\n",
    resolveDir: repositoryRoot,
    sourcefile: "pond-stage-d-evidence-entry.ts",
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
const bundleUrl = fromRoot("ui/generated/pond-stage-d-evidence.js");

const provenance = {
  record: "src/evidence/pond-stage-d-evidence-record.ts",
  inputs: [
    "src/contracts/pond-projection-envelope.ts",
    "src/fixtures/stage-a4-projection-envelope.ts",
  ],
  renderedStages: ["D-P34"],
  contractVersions: ["pond-evidence-view-d-p34", "pond-projection-envelope-a4"],
  bundler: { name: "esbuild", version: esbuildPackage.version },
  authority: "none",
  runtimeActivationPosture: "not_included",
  note:
    "In-memory evidence presentation only; the view shows the A4 projection-envelope " +
    "matrix without verifying evidence, contacting any source, releasing any record, " +
    "or selecting a winner among conflicting observations.",
};
const provenanceText = `${JSON.stringify(provenance, null, 2)}\n`;
const provenanceUrl = fromRoot("ui/generated/pond-stage-d-evidence-provenance.json");

if (checkOnly) {
  const [committedBundle, committedProvenance] = await Promise.all([
    readFile(bundleUrl, "utf8"),
    readFile(provenanceUrl, "utf8"),
  ]);
  if (committedBundle !== bundleText || committedProvenance !== provenanceText) {
    console.error("STALE: Stage D-P34 generated artifacts differ from a fresh render.");
    process.exit(1);
  }
  console.log("POND_STAGE_D_EVIDENCE_VIEW_RENDER_CHECK_PASS");
} else {
  await Promise.all([
    writeFile(bundleUrl, bundleText),
    writeFile(provenanceUrl, provenanceText),
  ]);
  console.log("POND_STAGE_D_EVIDENCE_VIEW_RENDERED");
}
