import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import documentRoutes from './routes/document.routes.js';
import copilotRoutes from './routes/copilot.routes.js';
import rcaRoutes from './routes/rca.routes.js';
import complianceRoutes from './routes/compliance.routes.js';
import graphRoutes from './routes/graph.routes.js';
import assetRoutes from './routes/asset.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import logger from './utils/logger.js';

const app = express();

const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:5173"
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend running"
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/copilot', copilotRoutes);
app.use('/api/rca', rcaRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/graph', graphRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/settings', settingsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
