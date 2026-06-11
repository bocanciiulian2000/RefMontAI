import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const runtimeRequire = createRequire(
  "C:/Users/bocan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/",
);
const pdfjsLib = await import(pathToFileURL(runtimeRequire.resolve("pdfjs-dist/legacy/build/pdf.mjs")).href);
const { createCanvas } = runtimeRequire("@napi-rs/canvas");

const pdfPath = process.argv[2];
const outDir = process.argv[3];

if (!pdfPath || !outDir) {
  console.error("Usage: node render_pdf_pages.mjs input.pdf out_dir");
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

const data = new Uint8Array(fs.readFileSync(pdfPath));
const loadingTask = pdfjsLib.getDocument({
  data,
  disableWorker: true,
  useSystemFonts: true,
});
const pdf = await loadingTask.promise;

for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1.5 });
  const width = Math.ceil(viewport.width);
  const height = Math.ceil(viewport.height);

  const canvasFactory = {
    create(w, h) {
      const canvas = createCanvas(w, h);
      return {
        canvas,
        context: canvas.getContext("2d"),
      };
    },
    reset(canvasAndContext, w, h) {
      canvasAndContext.canvas.width = w;
      canvasAndContext.canvas.height = h;
    },
    destroy(canvasAndContext) {
      canvasAndContext.canvas.width = 0;
      canvasAndContext.canvas.height = 0;
      canvasAndContext.canvas = null;
      canvasAndContext.context = null;
    },
  };

  const canvasAndContext = canvasFactory.create(width, height);
  await page.render({
    canvasContext: canvasAndContext.context,
    viewport,
    canvasFactory,
  }).promise;

  const output = path.join(outDir, `page-${String(pageNumber).padStart(2, "0")}.png`);
  fs.writeFileSync(output, canvasAndContext.canvas.toBuffer("image/png"));
}

console.log(JSON.stringify({ pages: pdf.numPages, outDir }));
