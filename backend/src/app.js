import express from 'express';
import uploadRoutes from './routes/upload.routes.js';
import stagingRoutes from './routes/staging.routes.js';
import templateRoutes from './routes/template.routes.js';
import dataUploadRoutes from './routes/dataUpload.routes.js';
import cors from 'cors';


const app = express();
const PORT = process.env.PORT || 3000;

// ===== CONFIGURACIÓN DE CORS =====
// Opción 1: Configuración simple para desarrollo
app.use(cors({
  origin: 'http://localhost:4200', // URL de tu frontend Angular
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));


// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/upload', uploadRoutes);
app.use('/api/staging', stagingRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/data-uploads', dataUploadRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ 
    message: 'Excel Loader API',
    version: '1.0.0'
  });
});

// Manejo de errores de Multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: 'Error al subir archivo',
      error: err.message
    });
  }
  
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  next();
});

app.listen(PORT, () => {
  console.log(`--> Servidor corriendo en http://localhost:${PORT}`);
  console.log(`--> CORS habilitado para: http://localhost:4200`);
});

export default app;