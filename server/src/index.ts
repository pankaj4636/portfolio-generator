import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import resumeRoutes from './routes/resume';

dotenv.config({ override: true });

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/resume', resumeRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof multer.MulterError) {
    res.status(400).json({ error: err.message });
    return;
  }

  const message = err instanceof Error ? err.message : 'Unexpected server error';
  const status = message === 'Unauthenticated' ? 401 : 500;
  res.status(status).json({ error: status === 401 ? 'Unauthenticated. Please sign in.' : message });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
