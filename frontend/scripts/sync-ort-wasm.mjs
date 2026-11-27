import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const srcDir = path.join(frontendRoot, 'node_modules', 'onnxruntime-web', 'dist');
const destDir = path.join(frontendRoot, 'public', 'ort');

const RUNTIME_FILES = ['ort-wasm-simd-threaded.wasm'];

fs.mkdirSync(destDir, { recursive: true });

for (const fileName of RUNTIME_FILES) {
  const srcPath = path.join(srcDir, fileName);
  const destPath = path.join(destDir, fileName);

  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing ONNX Runtime asset at ${srcPath}`);
  }

  const srcStat = fs.statSync(srcPath);
  const needsCopy = !fs.existsSync(destPath) || fs.statSync(destPath).size !== srcStat.size;

  if (needsCopy) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`[sync-ort-wasm] Copied ${fileName} -> public/ort/`);
  }
}

const staleGlue = path.join(destDir, 'ort-wasm-simd-threaded.mjs');
if (fs.existsSync(staleGlue)) {
  fs.unlinkSync(staleGlue);
}
