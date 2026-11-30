import { readFile, writeFile } from "node:fs/promises";

const [reportPath, outputPath] = process.argv.slice(2);
if (!reportPath || !outputPath) {
  console.error("Usage: node render.mjs report.json review.html");
  process.exit(1);
}

const report = JSON.parse(await readFile(reportPath, "utf8"));
if (typeof report?.title !== "string" || typeof report.summary !== "string" ||
    ![report.stages, report.findings, report.checks].every(Array.isArray)) {
  throw new Error("Expected a review report with a title, summary, stages, findings, and checks.");
}
const template = await readFile(new URL("./review.html", import.meta.url), "utf8");
const embedded = JSON.stringify(report).replaceAll("<", "\\u003c");
const marker = '<script id="report-data" type="application/json">null</script>';
await writeFile(
  outputPath,
  template.replace(marker, () => `<script id="report-data" type="application/json">${embedded}</script>`)
);
