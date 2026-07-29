import { Router } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'audio/webm',
  'audio/wav',
  'audio/mp3',
  'audio/mpeg',
  'audio/m4a',
  'audio/ogg',
  'audio/mp4',
  'video/webm',
];
const MAX_SIZE = 15 * 1024 * 1024; // 15 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    let ext = path.extname(file.originalname).toLowerCase();
    if (!ext) {
      if (file.mimetype.includes('webm')) ext = '.webm';
      else if (file.mimetype.includes('wav')) ext = '.wav';
      else if (file.mimetype.includes('mp3') || file.mimetype.includes('mpeg')) ext = '.mp3';
      else ext = '.audio';
    }
    const baseName = file.originalname.replace(ext, '') || 'voiceover';
    const safeName = baseName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const uniqueName = `${safeName}-${Date.now()}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.some((type) => file.mimetype.startsWith(type) || file.mimetype.startsWith('audio/'))) {
      cb(null, true);
    } else {
      cb(new Error('File format not supported. Only images and audio files are allowed.'));
    }
  },
});

const router = Router();

// POST /api/upload/image — admin only
router.post('/image', authenticate, requireAdmin, (req, res, _next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: `Upload error: ${err.message}` });
      }
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }

    const publicUrl = `/uploads/${req.file.filename}`;

    res.json({
      filePath: req.file.filename,
      publicUrl,
    });
  });
});

// POST /api/upload/audio — admin only
router.post('/audio', authenticate, requireAdmin, (req, res, _next) => {
  upload.single('audio')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: `Upload error: ${err.message}` });
      }
      return res.status(400).json({ error: err.message || 'Audio upload failed.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided.' });
    }

    const publicUrl = `/uploads/${req.file.filename}`;

    res.json({
      filePath: req.file.filename,
      publicUrl,
    });
  });
});

export default router;

