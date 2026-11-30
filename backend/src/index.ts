import express, { type Request, type Response } from 'express';
import morgan from 'morgan';

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON payloads
app.use(express.json());
app.use(morgan('dev'));

// Health check route
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Example IoT socket toggle route
app.post('/api/socket/:id/toggle', (req: Request, res: Response) => {
  const { id } = req.params;
  const { state } = req.body as { state?: boolean };

  res.json({
    socketId: id,
    state: Boolean(state),
    message: `Socket ${id} updated`,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
