import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";

// Use the existing esbuild installation in the pnpm lockfile (via Panda).
const require = createRequire(import.meta.url);
const { build } = require(require.resolve("esbuild", { paths: [".", "node_modules/.pnpm"] }));
const result = await build({
  entryPoints: ["src/portable.tsx", "src/app/globals.css"],
  resolveExtensions: [".tsx", ".ts", ".mjs", ".js", ".json"],
  outdir: "dist",
  write: false,
  bundle: true,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "inline"
});
const output = (ext) => result.outputFiles.find((f) => f.path.endsWith(ext)).text;
const js = output(".js").replace(/<\/script/gi, "<\\/script");
const css = output(".css");
const licenses = await Promise.all(
  ["react", "react-dom", "lucide-react"].map((lib) =>
    readFile("node_modules/" + lib + "/LICENSE", "utf8")
  )
);
await mkdir("dist", { recursive: true });
for (const mode of ["personal", "demo"]) {
  const name = mode === "demo" ? "AreaScope-Demo" : "AreaScope";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><title>AreaScope | Perth property shortlist</title><style>${css}</style></head><body data-start="${mode}"><div id="app"></div><noscript>Open in a browser with JavaScript enabled.</noscript><script>${js}</script><!--${licenses.join("\n").replaceAll("--", "- -")}--></body></html>`;
  await writeFile("dist/" + name + ".html", html);
  console.log("Built dist/" + name + ".html");
}
