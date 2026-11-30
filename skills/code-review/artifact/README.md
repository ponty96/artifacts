# Interactive review report

Use a report with the same structure as [example.json](example.json). Keep `stages` in review order, give findings a Conventional Comments label and a file and line, and record what evidence supports each finding. For checks, use `proposed` for checks you did not run, `passed` for successful checks, and `failed` for observed failures. An empty findings array is valid.

## In a browser

Generate a standalone HTML file with Node and open it in a browser.

```sh
node render.mjs example.json review-report.html
```

Readers can expand the review stages and findings and mark checks as they go. The checkmarks are for the current view. The file works offline and contains the report text, so review the contents before sharing it.

## In a compatible AI host

Install the locked dependencies with `npm ci`. Register a local stdio MCP server in your client with `node` as the command and the absolute path to `server.mjs` as the argument. Ask the assistant to call `open_review_report` with the structured report. MCP Apps hosts can display the interactive view, and MCP clients can read the text result. When the host supports context updates, the reader can choose to share checked items with the assistant for the next turn.

This repository ships a local MCP server. A host that requires a remote connector needs a separately hosted adapter. The browser export works independently.
