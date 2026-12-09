import { Router } from 'express';
import * as profesorController from '../controllers/profesorController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';

const router = Router();

// Ruta pública: cualquier visitante puede consultar el directorio de profesores
router.get('/', profesorController.getAll);

// Rutas protegidas: solo profesores aprobados y administradores pueden gestionar su perfil
router.get('/mi-perfil', protect, authorize('profesor', 'admin'), profesorController.getMiPerfil);
router.post('/mi-perfil', protect, authorize('profesor', 'admin'), profesorController.guardarPerfil);
router.delete('/:id', protect, authorize('profesor', 'admin'), profesorController.remove);

// Rutas administrativas: exclusivas para el rol admin
router.put('/:id/destacar', protect, authorize('admin'), profesorController.toggleDestacado);
router.put('/:id', protect, authorize('admin'), profesorController.actualizarProfesorPorAdmin);

export default router;