import * as ort from 'onnxruntime-web/wasm';

export const MODEL_INPUT_SIZE = 640;
export const DEFAULT_CONFIDENCE_THRESHOLD = 0.35;
export const MIN_INFERENCE_CONFIDENCE = 0.15;
export const DEFAULT_IOU_THRESHOLD = 0.45;
const LETTERBOX_PAD_GRAY = 114;

const BASE_URL = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
  ? import.meta.env.BASE_URL
  : '/';

export const MODEL_URL = `${BASE_URL}model/best.onnx`;
export const WASM_FILE_URL = `${BASE_URL}ort/ort-wasm-simd-threaded.wasm`;

/**
 * Class metadata matching the exact 0..19 training order in best.onnx and detect.ipynb.
 */
export const INGREDIENT_CLASSES = [
  { id: 0, key: 'beef', en: 'Beef', km: 'សាច់គោ', emoji: '🥩', color: '#ef4444' },
  { id: 1, key: 'bell_pepper', en: 'Bell Pepper', km: 'ម្ទេសប្លោក', emoji: '🫑', color: '#22c55e' },
  { id: 2, key: 'cabbage', en: 'Cabbage', km: 'ស្ពៃក្ដោប', emoji: '🥬', color: '#10b981' },
  { id: 3, key: 'carrot', en: 'Carrot', km: 'ការ៉ុត', emoji: '🥕', color: '#f97316' },
  { id: 4, key: 'cauliflower', en: 'Cauliflower', km: 'ផ្កាខាត់ណា', emoji: '🥦', color: '#84cc16' },
  { id: 5, key: 'chicken', en: 'Chicken', km: 'សាច់មាន់', emoji: '🍗', color: '#f59e0b' },
  { id: 6, key: 'cucumber', en: 'Cucumber', km: 'ត្រសក់', emoji: '🥒', color: '#14b8a6' },
  { id: 7, key: 'egg', en: 'Egg', km: 'ស៊ុត', emoji: '🥚', color: '#eab308' },
  { id: 8, key: 'fish', en: 'Fish', km: 'ត្រី', emoji: '🐟', color: '#0ea5e9' },
  { id: 9, key: 'garlic', en: 'Garlic', km: 'ខ្ទឹមស', emoji: '🧄', color: '#a855f7' },
  { id: 10, key: 'ginger', en: 'Ginger', km: 'ខ្ញី', emoji: '🫚', color: '#d97706' },
  { id: 11, key: 'kumquat', en: 'Kumquat', km: 'ក្រូចឆ្មារតូច', emoji: '🍊', color: '#fb923c' },
  { id: 12, key: 'lemon', en: 'Lemon / Lime', km: 'ក្រូចឆ្មារ', emoji: '🍋', color: '#facc15' },
  { id: 13, key: 'onion', en: 'Onion', km: 'ខ្ទឹមបារាំង', emoji: '🧅', color: '#c084fc' },
  { id: 14, key: 'pork', en: 'Pork', km: 'សាច់ជ្រូក', emoji: '🥓', color: '#f43f5e' },
  { id: 15, key: 'potato', en: 'Potato', km: 'ដំឡូងបារាំង', emoji: '🥔', color: '#ca8a04' },
  { id: 16, key: 'shrimp', en: 'Shrimp', km: 'បង្គា', emoji: '🦐', color: '#fb7185' },
  { id: 17, key: 'small_pepper', en: 'Chili Pepper', km: 'ម្ទេស', emoji: '🌶️', color: '#dc2626' },
  { id: 18, key: 'tofu', en: 'Tofu', km: 'តៅហ៊ូ', emoji: '🧈', color: '#38bdf8' },
  { id: 19, key: 'tomato', en: 'Tomato', km: 'ប៉េងប៉ោះ', emoji: '🍅', color: '#e11d48' },
];

let sessionPromise = null;
let letterboxCanvas = null;

function configureOrtEnv() {
  // Always enforce object-form wasmPaths so onnxruntime-web/wasm uses its bundled JS glue
  // instead of dynamically importing public/*.mjs (which Vite dev blocks).
  ort.env.wasm.wasmPaths = { wasm: WASM_FILE_URL };
  // Single-threaded WASM avoids COOP/COEP SharedArrayBuffer header requirements on static hosts like Vercel.
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
}

/**
 * Lazily loads and caches the YOLOv8 ONNX InferenceSession.
 */
export async function loadIngredientModel() {
  if (!sessionPromise) {
    configureOrtEnv();
    sessionPromise = ort.InferenceSession.create(MODEL_URL, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    }).catch((error) => {
      sessionPromise = null;
      throw error;
    });
  }

  return sessionPromise;
}

function getSourceDimensions(source) {
  if (!source) {
    return { width: 0, height: 0 };
  }

  if (typeof source.naturalWidth === 'number' && source.naturalWidth > 0) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }

  if (typeof source.videoWidth === 'number' && source.videoWidth > 0) {
    return { width: source.videoWidth, height: source.videoHeight };
  }

  return { width: source.width || 0, height: source.height || 0 };
}

function getLetterboxCanvas(size) {
  if (!letterboxCanvas) {
    letterboxCanvas = document.createElement('canvas');
  }

  if (letterboxCanvas.width !== size || letterboxCanvas.height !== size) {
    letterboxCanvas.width = size;
    letterboxCanvas.height = size;
  }

  return letterboxCanvas;
}

/**
 * Converts a browser image/video/canvas element into a letterboxed CHW Float32Array tensor [1, 3, 640, 640].
 */
export function preprocessImageForYolo(source, inputSize = MODEL_INPUT_SIZE) {
  const { width: origWidth, height: origHeight } = getSourceDimensions(source);

  if (!origWidth || !origHeight) {
    throw new Error('Could not read image dimensions for ingredient detection.');
  }

  const scale = Math.min(inputSize / origWidth, inputSize / origHeight);
  const resizedWidth = Math.round(origWidth * scale);
  const resizedHeight = Math.round(origHeight * scale);
  const padX = (inputSize - resizedWidth) / 2;
  const padY = (inputSize - resizedHeight) / 2;

  const canvas = getLetterboxCanvas(inputSize);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  ctx.fillStyle = `rgb(${LETTERBOX_PAD_GRAY}, ${LETTERBOX_PAD_GRAY}, ${LETTERBOX_PAD_GRAY})`;
  ctx.fillRect(0, 0, inputSize, inputSize);
  ctx.drawImage(source, padX, padY, resizedWidth, resizedHeight);

  const { data } = ctx.getImageData(0, 0, inputSize, inputSize);
  const pixelCount = inputSize * inputSize;
  const tensorData = new Float32Array(3 * pixelCount);

  for (let i = 0; i < pixelCount; i += 1) {
    const rgbaOffset = i * 4;
    tensorData[i] = data[rgbaOffset] / 255;
    tensorData[pixelCount + i] = data[rgbaOffset + 1] / 255;
    tensorData[2 * pixelCount + i] = data[rgbaOffset + 2] / 255;
  }

  return {
    tensorData,
    dims: [1, 3, inputSize, inputSize],
    transform: { origWidth, origHeight, scale, padX, padY },
  };
}

function computeIoU(boxA, boxB) {
  const interX1 = Math.max(boxA.x1, boxB.x1);
  const interY1 = Math.max(boxA.y1, boxB.y1);
  const interX2 = Math.min(boxA.x2, boxB.x2);
  const interY2 = Math.min(boxA.y2, boxB.y2);

  const interWidth = Math.max(0, interX2 - interX1);
  const interHeight = Math.max(0, interY2 - interY1);
  const interArea = interWidth * interHeight;

  if (interArea <= 0) {
    return 0;
  }

  const areaA = Math.max(0, boxA.x2 - boxA.x1) * Math.max(0, boxA.y2 - boxA.y1);
  const areaB = Math.max(0, boxB.x2 - boxB.x1) * Math.max(0, boxB.y2 - boxB.y1);
  const unionArea = areaA + areaB - interArea;

  return unionArea > 0 ? interArea / unionArea : 0;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Decodes raw YOLOv8 [1, 24, 8400] output into un-letterboxed bounding boxes with class-wise NMS.
 */
export function decodeYoloOutput(outputData, dims, transform, options = {}) {
  const {
    confidenceThreshold = MIN_INFERENCE_CONFIDENCE,
    iouThreshold = DEFAULT_IOU_THRESHOLD,
    maxDetections = 100,
    classes = INGREDIENT_CLASSES,
  } = options;

  const numAttributes = dims[1];
  const numAnchors = dims[2];
  const numClasses = numAttributes - 4;
  const { origWidth, origHeight, scale, padX, padY } = transform;

  const candidates = [];

  for (let anchor = 0; anchor < numAnchors; anchor += 1) {
    let bestClassId = -1;
    let bestScore = 0;

    for (let classIdx = 0; classIdx < numClasses; classIdx += 1) {
      const score = outputData[(4 + classIdx) * numAnchors + anchor];
      if (score > bestScore) {
        bestScore = score;
        bestClassId = classIdx;
      }
    }

    if (bestScore < confidenceThreshold || bestClassId < 0 || bestClassId >= classes.length) {
      continue;
    }

    const cx = outputData[anchor];
    const cy = outputData[numAnchors + anchor];
    const w = outputData[2 * numAnchors + anchor];
    const h = outputData[3 * numAnchors + anchor];

    const x1 = clamp((cx - w / 2 - padX) / scale, 0, origWidth);
    const y1 = clamp((cy - h / 2 - padY) / scale, 0, origHeight);
    const x2 = clamp((cx + w / 2 - padX) / scale, 0, origWidth);
    const y2 = clamp((cy + h / 2 - padY) / scale, 0, origHeight);

    if (x2 <= x1 || y2 <= y1) {
      continue;
    }

    const meta = classes[bestClassId];
    candidates.push({
      classId: bestClassId,
      key: meta.key,
      en: meta.en,
      km: meta.km,
      emoji: meta.emoji,
      color: meta.color,
      confidence: bestScore,
      box: {
        x1,
        y1,
        x2,
        y2,
        width: x2 - x1,
        height: y2 - y1,
      },
    });
  }

  candidates.sort((a, b) => b.confidence - a.confidence);

  const kept = [];
  for (const candidate of candidates) {
    const isSuppressed = kept.some(
      (existing) => existing.classId === candidate.classId
        && computeIoU(existing.box, candidate.box) > iouThreshold,
    );

    if (!isSuppressed) {
      kept.push(candidate);
      if (kept.length >= maxDetections) {
        break;
      }
    }
  }

  return kept;
}

/**
 * Runs ingredient object detection on an image/video/canvas element using best.onnx.
 */
export async function detectIngredientsFromElement(source, options = {}) {
  const {
    confidenceThreshold = MIN_INFERENCE_CONFIDENCE,
    iouThreshold = DEFAULT_IOU_THRESHOLD,
  } = options;

  const session = await loadIngredientModel();
  const { tensorData, dims, transform } = preprocessImageForYolo(source);
  const inputName = session.inputNames[0] || 'images';
  const outputName = session.outputNames[0] || 'output0';

  const inputTensor = new ort.Tensor('float32', tensorData, dims);
  const startedAt = performance.now();
  const outputs = await session.run({ [inputName]: inputTensor });
  const inferenceMs = Math.round(performance.now() - startedAt);

  const outputTensor = outputs[outputName];
  const detections = decodeYoloOutput(outputTensor.data, outputTensor.dims, transform, {
    confidenceThreshold,
    iouThreshold,
  });

  return {
    detections,
    inferenceMs,
    imageSize: { width: transform.origWidth, height: transform.origHeight },
  };
}

/**
 * Deduplicates detections into unique ingredient chips sorted by highest confidence.
 */
export function summarizeDetectedIngredients(detections, minConfidence = DEFAULT_CONFIDENCE_THRESHOLD) {
  const byKey = new Map();

  for (const det of detections) {
    if (det.confidence < minConfidence) {
      continue;
    }

    const existing = byKey.get(det.key);
    if (!existing) {
      byKey.set(det.key, {
        classId: det.classId,
        key: det.key,
        en: det.en,
        km: det.km,
        emoji: det.emoji,
        color: det.color,
        maxConfidence: det.confidence,
        count: 1,
      });
    } else {
      existing.count += 1;
      existing.maxConfidence = Math.max(existing.maxConfidence, det.confidence);
    }
  }

  return Array.from(byKey.values()).sort((a, b) => b.maxConfidence - a.maxConfidence);
}
