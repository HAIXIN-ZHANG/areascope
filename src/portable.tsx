import { createRoot } from "react-dom/client";
import { I18nProvider } from "@/components/i18n-provider";
import { Workspace } from "@/components/research/workspace";

const root = createRoot(document.getElementById("app")!);
const demoOnly = document.body.dataset.start === "demo";
function render() {
  const demo = demoOnly || location.hash === "#demo";
  const mode = demo ? "demo" : "personal";
  root.render(
    <I18nProvider>
      <Workspace key={mode} mode={mode} portable demoOnly={demoOnly} />
    </I18nProvider>
  );
}
window.addEventListener("hashchange", render);
render();
