# VisionLens AI
Browser-based computer vision laboratory. Existing React/Vite interface, camera, upload, filters, RGB histogram, inspector, comparison, history, 3D color cube and educational CNN visualizer are preserved.

## Real AI
Open **CV Workbench → AI Insights → Run real AI classification**. Quantized Xenova/vit-base-patch16-224 runs in a browser worker using Transformers.js 3.8.1, no API key. First use downloads ONNX weights/runtime from Hugging Face and jsDelivr; images remain on the device. ImageNet class probabilities are not object detection, OCR, validated model accuracy or a suitability guarantee. Core metrics use Canvas and heuristic quality/noise scores. CNN maps and advanced CV approximations are educational demonstrations. History is stored in browser localStorage if manually saved or opted into auto-save; new default is off. Clear history to remove stored images. Existing users may retain their prior preference.

## Development
`bun install --frozen-lockfile` then `bun run dev` (Express local server). `bun run build:web` builds the static app, `bun run lint` checks TypeScript. The original Gemini endpoint remains for local development only; configure your own GEMINI_API_KEY and optional GEMINI_MODEL if needed. It returns explicit errors rather than simulated AI. Public Vercel site uses browser inference and no Gemini key. Gemini provider quotas/billing are separate.

## Deployment
Existing Vercel project, Vite preset, dist output, no paid GPU or backend required. Production branch main. Browser model download speed and memory depend on device/network.

## Tests
CI uses locked dependencies, TypeScript, Vite build, Chromium desktop/mobile UI tests and an actual browser model smoke test. Camera hardware and local Gemini calls require separate testing. Model weights are subject to upstream licenses.
