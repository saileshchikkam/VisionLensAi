<h1 align="center">VisionLens AI</h1>
<p align="center"><strong>Computer vision, made inspectable.</strong><br>Interactive image analysis and real on-device neural classification.</p>
<p align="center"><a href="https://vision-lens-ai.vercel.app/"><img alt="Launch VisionLens" src="https://img.shields.io/badge/Live_demo-Open_VisionLens-087e95?style=for-the-badge&logo=vercel"></a></p>
<p align="center"><a href="#architecture">Architecture</a> · <a href="#quick-start">Quick start</a> · <a href="#verification">Verification</a></p>

## What it does

VisionLens combines deterministic pixel measurements with optional trained-model inference in one React workbench. It deliberately distinguishes measured statistics, educational visualizations, and AI predictions.

| Capability | Implementation |
|---|---|
| Image acquisition | Upload or camera capture |
| Core metrics | Canvas statistics, RGB histogram, dominant colors, heuristic quality/noise |
| CV workbench | Filters, comparisons, inspector, 3D color cube |
| Neural classification | Quantized Vision Transformer, ImageNet class scores |
| Learning tools | Educational CNN maps and approximate advanced CV filters |
| Reports | PDF, CSV, JSON; optional browser history |

## Architecture

```mermaid
flowchart TD
 A[Upload or camera] --> B[Image decode]
 B --> C[Canvas metrics and filters]
 B --> D[Optional ViT worker]
 C --> E[CV workbench]
 D --> E
 E --> F[Report export]
 E --> G[Opt-in local history]
```

**Stack:** React, TypeScript, Vite, Canvas, Recharts, Three.js, Transformers.js 3.8.1. Model: [Xenova/vit-base-patch16-224](https://huggingface.co/Xenova/vit-base-patch16-224), quantized WASM in a worker. First use downloads model/runtime; images stay on the device for this classifier. No cloud API key is required.

## Quick start

```sh
git clone https://github.com/saileshchikkam/VisionLensAi.git
cd VisionLensAi
bun install --frozen-lockfile
bun run dev
```

Open the local address printed by the server. Upload an image, inspect Core Metrics, then select **AI Insights → Run real AI classification**. The original local Express Gemini endpoint is optional: set your own server-side `GEMINI_API_KEY` and optional `GEMINI_MODEL`. It returns explicit errors rather than simulated AI.

## Project structure

| Path | Responsibility |
|---|---|
| `src/App.tsx` | Acquisition and workspace state |
| `src/utils/imageProcessing.ts` | Pixel-level CV computations |
| `src/components/views/VisionClassifier.tsx` | Classifier interaction |
| `public/vision-worker.mjs` | Real model inference |
| `src/utils/exportUtils.ts` | Report export |
| `tests/` | Browser and real-model tests |
| `server.ts` | Optional local development API |

## Verification

```sh
bun run lint
bun run build:web
```

CI checks locked dependencies, TypeScript, Vite production build, desktop/mobile Chromium flows and a real classifier smoke test. See the [final release CI](https://github.com/saileshchikkam/VisionLensAi/actions/runs/46176863974) and [merged PR](https://github.com/saileshchikkam/VisionLensAi/pull/1). In the original successful cat-image inference test, the highest class was Egyptian cat (90.15% model score); this is a single-image prediction, not model accuracy.

## Deployment

Vercel serves `dist` using the Vite preset; production branch `main`. No paid GPU/backend required for the public browser classifier.

## Limitations and privacy

ImageNet classes are not object detections, OCR results or validated accuracy estimates. CNN visualization and some advanced CV operations are educational approximations. Webcam hardware and live Gemini calls are not independently verified. Device/network performance affects model startup. New users have history auto-save off; previous preferences may persist. Clear history to remove saved images. Upstream model terms apply.
