import express from 'express';
// Importo todas las funciones del controlador de clubes para delegarles cada acción HTTP
import * as clubController from '../controllers/clubController.js';
// Importo el middleware de autenticación (verifica el token JWT e inyecta req.user)



import { protect } from '../middlewares/authMiddleware.js';
// Importo el middleware de autorización (verifica que req.user.rol tenga permiso)
import { authorize } from '../middlewares/roleMiddleware.js';




// Inicializo el enrutador modular de Express para agrupar los endpoints de /api/clubes
const router = express.Router();

// ==========================================
// RUTAS PÚBLICAS (Acceso libre sin token)
// ==========================================
// Cualquier visitante puede consultar el listado de clubes o el detalle de uno en particular
router.get('/', clubController.getAll);
router.get('/:id', clubController.getOne);


// ==========================================
// RUTAS PROTEGIDAS 
// ==========================================
// 1° pasa por 'protect' (valida JWT -> si falla: 401 Unauthorized)
// 2° pasa por 'authorize' (valida rol -> si es 'jugador' o 'profesor', frena acá con 403 Forbidden)
// 3° recién si supera ambos middlewares, ejecuta el controlador y luego el servicio (donde controlo el límite de 10 clubes)
router.post('/', protect, authorize('dueño_club', 'admin'), clubController.create); // CREAR

// Permite editar un club solo a dueños de club (el servicio luego valida que sea el dueño real) o al admin global
router.put('/:id', protect, authorize('dueño_club', 'admin'), clubController.update); // ACTUALIZAR

// Decisión de seguridad: solo el 'admin' puede eliminar definitivamente un club para proteger la integridad de los torneos vinculados
router.delete('/:id', protect, authorize('admin'), clubController.remove); // ELIMINAR

export default router;