import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import { protect } from './middlewares/authMiddleware.js';
import clubRoutes from './routes/clubRoutes.js';
import userRoutes from './routes/userRoutes.js';
import torneoRoutes from './routes/torneoRoutes.js';
import favoritoRoutes from './routes/favoritoRoutes.js';
import profesorRoutes from './routes/profesorRoutes.js';


//Primero ejecuto dotenv //config() para cargar en memoria las credenciales sensibles del archivo .env //
//(MONGO_URI, JWT_SECRET, PORT) sin exponerlas en el código fuente.
dotenv.config();

// llamo a connectDB() para abrir la conexión con MongoDB Atlas mediante Mongoose.
connectDB();

//  Inicializamos la aplicación de Express
const app = express();

//  Middlewares globales que procesan todas las peticiones entrantes antes de llegar 
// a cualquier ruta 
app.use(cors()); // Permite peticiones desde el Frontend (React)
app.use(express.json()); // Permite que nuestro servidor entienda y procese JSON (parsear)




// Montaje de Enrutadores Modulares: Con app.use('/api/...', ...) conecto los distintos dominios de la aplicación (/api/auth, /api/users, /api/clubes, /api/torneos, /api/profesores, /api/favoritos),



app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clubes', clubRoutes);
app.use('/api/torneos', torneoRoutes);
app.use('/api/profesores', profesorRoutes);
app.use('/api/favoritos', favoritoRoutes);

// Una ruta de prueba (para saber si el servidor está vivo)
app.get('/', (req, res) => {
  res.json({ mensaje: '¡API de Padel Catamarca funcionando! 🎾' });
});

// Ruta de prueba protegida
app.get('/api/test-protegida', protect, (req, res) => {
  res.json({ mensaje: `¡Hola ${req.user.nombre}! Estás viendo una ruta protegida 🎾` });
});




//  Definino el puerto y levantamos el servidor
const PORT = process.env.PORT || 3000;





//Apertura del Puerto (app.listen): Finalmente, app.listen(PORT) levanta el servidor HTTP en el puerto asignado por el entorno (o el 3000 por defecto).
app.listen(PORT, () => {
// asumo que los consol.log que no van son los de el front
 console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

//Está escuchando peticiones HTTP entrantes (GET, POST, PUT, DELETE) dirigidas a ese puerto, esperando que un cliente (como nuestro Frontend en React) golpee alguna de las rutas /api/... con encabezados y datos en JSON.