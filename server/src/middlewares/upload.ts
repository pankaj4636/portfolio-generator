import multer from 'multer';
import { config } from '../config';
import { HttpError } from '../lib/errors';

const PDF_MIME_TYPES = new Set(['application/pdf', 'application/x-pdf']);

export const upload = multer({
  // Memory storage: the PDF is parsed in memory and never written to disk
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, cb) => {
    const looksLikePdf =
      PDF_MIME_TYPES.has(file.mimetype) ||
      (file.mimetype === 'application/octet-stream' && /\.pdf$/i.test(file.originalname));

    if (looksLikePdf) {
      cb(null, true);
    } else {
      // Was a plain Error before, which surfaced as a 500 instead of a 400.
      cb(new HttpError(400, 'Only PDF files are allowed.'));
    }
  },
  limits: {
    fileSize: config.maxUploadMb * 1024 * 1024,
    files: 1
  }
});
