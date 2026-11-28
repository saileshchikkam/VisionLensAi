import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing large JSON payloads (image data URLs can be several MBs)
app.use(express.json({ limit: '25mb' }));

// Lazy initializer for Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGenAIClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }
  return aiClient;
}

// System status route
app.get('/api/system/status', (req, res) => {
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    status: 'online',
    systemName: 'VisionLens AI Kernel',
    version: '2.4.0',
    geminiConnected: hasApiKey,
    computerVisionEngine: 'Active (WebAssembly/Canvas + Hybrid API)',
    timestamp: new Date().toISOString(),
  });
});

// Gemini Vision Analysis API Endpoint
app.post('/api/vision/analyze', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', promptCustom } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: 'imageBase64 parameter is required' });
    }

    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({error:'Gemini is not configured'});
    if (!['image/jpeg','image/png','image/webp'].includes(mimeType) || typeof imageBase64 !== 'string' || imageBase64.length > 3000000) return res.status(400).json({error:'Unsupported image or size'});
    // Clean base64 string if it contains data prefix (supports jpeg, png, webp, svg+xml, etc.)
    const cleanBase64 = imageBase64.replace(/^data:image\/[^;]+;base64,/, '').trim();

    const defaultPrompt = promptCustom || 
      `Analyze this image as a Senior Computer Vision Engineer and ML Research Scientist.
      Evaluate:
      1. Overall image visual summary and content description.
      2. Estimated Image Quality Score (0-100).
      3. Sharpness rating (e.g. Low, Moderate, High, Exceptional).
      4. Lighting/Exposure rating.
      5. Contrast rating.
      6. Suitability for Machine Learning (e.g. CNN training, Object Detection, Segmentation, OCR).
      7. Main detected objects/concepts (array of strings).
      8. Recommended computer vision preprocessing steps (array of strings).
      9. 3 to 5 key analytical insights and observations (array of strings).`;

    const modelsToTry = [process.env.GEMINI_MODEL || 'gemini-2.5-flash'];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: mimeType.includes('svg') ? 'image/jpeg' : mimeType,
                    data: cleanBase64,
                  },
                },
                { text: defaultPrompt },
              ],
            },
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  summary: { type: Type.STRING, description: 'Brief description of image contents' },
                  qualityScore: { type: Type.NUMBER, description: 'Quality score between 0 and 100' },
                  sharpnessRating: { type: Type.STRING, description: 'Sharpness assessment' },
                  lightingRating: { type: Type.STRING, description: 'Lighting/exposure assessment' },
                  contrastRating: { type: Type.STRING, description: 'Contrast assessment' },
                  suitabilityForML: { type: Type.STRING, description: 'ML / Neural network training suitability' },
                  detectedObjects: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'List of detected objects or scene elements'
                  },
                  recommendedPreprocessing: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Recommended CV preprocessing operations'
                  },
                  insights: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Key technical insights about the image'
                  },
                },
                required: ['summary', 'qualityScore', 'suitabilityForML', 'detectedObjects', 'recommendedPreprocessing', 'insights'],
              },
            },
          });

          const resultText = response.text || '{}';
          const parsedData = JSON.parse(resultText);

          return res.json({
            success: true,
            isSimulated: false,
            modelUsed: modelName,
            ...parsedData,
          });
        } catch (genAiError: any) {
          lastError = genAiError;
          const status = genAiError?.status || genAiError?.code || 500;
          console.log(`[Vision API] Model ${modelName} returned status ${status}. Retrying or switching model...`);

          if (attempt < 1 && (status === 503 || status === 429)) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
          } else {
            break;
          }
        }
      }
    }

    return res.status(503).json({error:'Gemini unavailable; no simulated results returned'});
  } catch {
    return res.status(500).json({error:'Vision analysis failed'});
  }
});

async function startServer() {
  // Setup Vite development middleware or production static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`[VisionLens AI Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
