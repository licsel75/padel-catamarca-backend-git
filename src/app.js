import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import { protect } from './middlewares/authMiddleware.js';
import clubRoutes from './routes/clubRoutes.js';
import userRoutes from './routes/userRoutes.js';
import torneoRoutes from './routes/torneoRoutes.js';
import favoritoRoutes from './routes/favoritoRoutes.js';
import profesorRoutes from './routes/profesorRoutes.js';

// Conexión a MongoDB Atlas mediante Mongoose
connectDB();

const app = express();

// Middlewares globales
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));
app.use(express.json());

// Montaje de enrutadores modulares
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clubes', clubRoutes);
app.use('/api/torneos', torneoRoutes);
app.use('/api/profesores', profesorRoutes);
app.use('/api/favoritos', favoritoRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ mensaje: '¡API de Padel Catamarca funcionando! 🎾' });
});

// Ruta de prueba protegida
app.get('/api/test-protegida', protect, (req, res) => {
  res.json({ mensaje: `¡Hola ${req.user.nombre}! Estás viendo una ruta protegida 🎾` });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});