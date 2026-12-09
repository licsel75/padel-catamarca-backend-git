import mongoose from 'mongoose';
import dns from 'dns/promises';

// Solo forzamos DNS en entorno local si se indica en el .env
if (process.env.FORCE_DNS === 'true') {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB conectado correctamente');
  } catch (error) {
    console.error('❌ Error al conectar MongoDB:', error.message);
    process.exit(1);
  }
};