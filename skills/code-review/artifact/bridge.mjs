import { App } from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "Code review report", version: "1.0.0" });
app.ontoolresult = ({ structuredContent }) => {
  if (structuredContent?.report) {
    document.dispatchEvent(new CustomEvent("review-report", { detail: structuredContent.report }));
  }
};

connect().catch(error => console.error("Could not connect the review report to its host.", error));

async function connect() {
  await app.connect();
  if (!app.getHostCapabilities()?.updateModelContext) return;

  document.getElementById("assistant").hidden = false;
  const button = document.getElementById("share-context");
  const status = document.getElementById("context-status");
  button.addEventListener("click", async () => {
    const checked = Array.from(document.querySelectorAll("#checks input:checked"), input => input.value);
    button.disabled = true;
    status.textContent = "Sharing checked items…";
    try {
      await app.updateModelContext({
        content: [{
          type: "text",
          text: checked.length ? `Review checks marked by the reader: ${checked.join(", ")}` : "No review checks marked by the reader."
        }]
      });
      status.textContent = "Shared for your next message.";
    } catch {
      status.textContent = "Could not share the checked items with this host.";
    } finally {
      button.disabled = false;
    }
  });
}
