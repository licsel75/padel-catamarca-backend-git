import express from 'express';
import * as clubController from '../controllers/clubController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';

const router = express.Router();

// Rutas públicas (Cualquiera puede ver los clubes)
router.get('/', clubController.getAll);
router.get('/:id', clubController.getOne);

// Rutas protegidas (Solo dueño_club y admins)
router.post('/', protect, authorize('dueño_club', 'admin'), clubController.create);//CREAR 
router.put('/:id', protect, authorize('dueño_club', 'admin'), clubController.update);//ACTUALIZAR
router.delete('/:id', protect, authorize('admin'), clubController.remove);// ELIMINAR

export default router;