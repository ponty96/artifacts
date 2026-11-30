import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { build } from "esbuild";
import { z } from "zod";

const title = z.string().min(1).max(240);
const detail = z.string().min(1).max(4000);
const reportSchema = z.object({
  title,
  summary: detail,
  stages: z.array(z.object({ title, detail })).max(30),
  findings: z.array(z.object({
    title, label: title, location: title, evidence: detail, recommendation: detail
  })).max(50),
  checks: z.array(z.object({
    title, steps: detail, expected: detail, status: z.enum(["proposed", "passed", "failed"])
  })).max(50)
});

const resourceUri = "ui://code-review/report.html";
const server = new McpServer({ name: "code-review-report", version: "1.0.0" });
const template = await readFile(new URL("./review.html", import.meta.url), "utf8");
const bridge = await build({
  entryPoints: [fileURLToPath(new URL("./bridge.mjs", import.meta.url))],
  bundle: true,
  format: "iife",
  write: false
});
const bridgeScript = bridge.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = template.replace("<!-- MCP_BRIDGE -->", () => `<script>${bridgeScript}</script>`);

registerAppResource(server, "Review report", resourceUri, { mimeType: RESOURCE_MIME_TYPE }, async () => ({
  contents: [{ uri: resourceUri, mimeType: RESOURCE_MIME_TYPE, text: html }]
}));

registerAppTool(server, "open_review_report", {
  title: "Open code review report",
  description: "Display a completed code review using the report supplied by the assistant. Use empty arrays when there are no findings or checks.",
  inputSchema: z.object({ report: reportSchema }),
  annotations: { readOnlyHint: true, openWorldHint: false },
  _meta: { ui: { resourceUri } }
}, async ({ report }) => ({
  structuredContent: { report },
  content: [{ type: "text", text: [
    report.title,
    report.summary,
    ...report.stages.map(stage => `${stage.title}: ${stage.detail}`),
    ...report.findings.map(finding =>
      `${finding.label}: ${finding.title} (${finding.location})\n${finding.evidence}\n${finding.recommendation}`
    ),
    ...report.checks.map(check =>
      `${check.title} (${check.status})\n${check.steps}\nExpected: ${check.expected}`
    )
  ].join("\n\n") }]
}));

await server.connect(new StdioServerTransport());
