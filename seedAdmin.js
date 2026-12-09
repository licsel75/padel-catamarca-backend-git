import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import dns from 'dns/promises';
import User from './src/models/User.js';

dotenv.config();

// Solo forzamos DNS si estamos en entorno local y lo pide el .env
if (process.env.FORCE_DNS === 'true') {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const crearAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@padel.com';
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      console.error('❌ Error: Falta definir ADMIN_PASSWORD en las variables de entorno.');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);

    // Evita duplicados si se vuelve a correr el script
    const existeAdmin = await User.findOne({ email: adminEmail });
    if (existeAdmin) {
      console.log(`ℹ️ El usuario ${adminEmail} ya existe en la base de datos.`);
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    await User.create({
      nombre: 'Admin General',
      email: adminEmail,
      password: hashedPassword,
      rol: 'admin',
      rolAprobado: true
    });

    console.log(`✅ Admin (${adminEmail}) creado con éxito.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear el admin:', error);
    process.exit(1);
  }
};

crearAdmin();