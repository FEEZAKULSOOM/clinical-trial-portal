import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDatabase from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import studyRoutes from './routes/studyRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import dns from "dns"
dns.setServers(['8.8.8.8', '1.1.1.1']);
const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const allowedOrigins = [
  process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  'https://trial-sourcing-portal.vercel.app'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy validation'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));
}

// Health Telemetry
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'ONLINE',
    uptime: process.uptime(),
    service: 'Clinical Cohort Sourcing Gateway',
    timestamp: new Date().toISOString()
  });
});

// Mount Clinical Core Endpoints
app.use('/api/v1/studies', studyRoutes);
app.use('/api/v1/patients', patientRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDatabase();
  const server = app.listen(PORT, () => {
    console.log(`[Clinical Engine Gateway] Running securely on port ${PORT}`);
  });

  const gracefulShutdown = () => {
    server.close(() => {
      console.log('HTTP infrastructure terminated cleanly.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);
};

startServer();