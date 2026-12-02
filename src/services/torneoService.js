import Torneo from '../models/Torneo.js';
import Club from '../models/Club.js';
import Favorito from '../models/Favorito.js';

// Esta es la capa de servicios: acá vive toda la lógica de negocio pura y la interacción directa con Mongoose,
// completamente desacoplada de Express (no conoce req ni res, solo recibe datos y devuelve resultados o lanza errores).

export const createTorneo = async (data, userId) => {
  // 1. Integridad referencial
  const clubesExisten = await Club.find({ _id: { $in: data.clubes } });
  if (clubesExisten.length !== data.clubes.length) {
    throw new Error('Uno o más clubes no existen');
  }

  // 2. Reglas de negocio temporales y de negocio
  const inicio = new Date(data.fechaInicio);
  const fin = new Date(data.fechaFin);

  if (fin < inicio) {
    throw new Error('La fecha de fin no puede ser anterior a la fecha de inicio');
  }

  if (data.fechaLimiteInscripcion) {
    const limite = new Date(data.fechaLimiteInscripcion);
    if (limite > inicio) {
      throw new Error('La fecha límite de inscripción no puede ser posterior al inicio del torneo');
    }
  }

  if (data.precioInscripcion !== undefined && Number(data.precioInscripcion) < 0) {
    throw new Error('El precio de inscripción no puede ser negativo');
  }

  // 3. Persistencia segura (ignoro cualquier 'usuario' que venga en data)
  const { usuario, _id, ...datosLimpios } = data;

  const nuevoTorneo = await Torneo.create({
    ...datosLimpios,
    usuario: userId
  });

  return nuevoTorneo;
};

export const getTorneos = async (filtros) => {
  // Construyo dinámicamente el objeto de consulta para MongoDB según los query params que lleguen
  let query = {};

  // Si filtran por categoría, uso $in porque 'categorias' es un array en el documento Torneo
  if (filtros.categoria) {
    query.categorias = { $in: [filtros.categoria] };
  }

  // Lo mismo para clubes sede, ya que un torneo puede jugarse en múltiples complejos
  if (filtros.club) {
    query.clubes = { $in: [filtros.club] };
  }

  // Uso .populate() con proyección de campos ('nombre direccion') para traer solo los datos públicos necesarios
  // sin exponer contraseñas ni datos sensibles del usuario, y ordeno cronológicamente por fechaInicio ascendente.
  return await Torneo.find(query)
    .populate('clubes', 'nombre direccion')
    .populate('usuario', 'nombre email')
    .sort({ fechaInicio: 1 });
};

export const getTorneoById = async (id) => {
  // Busco un torneo puntual y populo sus relaciones para mostrar el detalle completo en el frontend
  const torneo = await Torneo.findById(id)
    .populate('clubes', 'nombre direccion')
    .populate('usuario', 'nombre email');

  if (!torneo) throw new Error('Torneo no encontrado');
  return torneo;
};

export const updateTorneo = async (id, data, user) => {
  const torneo = await Torneo.findById(id);
  if (!torneo) throw new Error('Torneo no encontrado');

  // Control de propiedad (Ownership)
  if (user.rol !== 'admin' && torneo.usuario.toString() !== user.id) {
    throw new Error('No tenés permiso para editar un torneo que no creaste');
  }

  // Valido coherencia de fechas al editar (tomando las nuevas o conservando las actuales)
  const inicio = data.fechaInicio ? new Date(data.fechaInicio) : torneo.fechaInicio;
  const fin = data.fechaFin ? new Date(data.fechaFin) : torneo.fechaFin;

  if (fin < inicio) {
    throw new Error('La fecha de fin no puede ser anterior a la fecha de inicio');
  }

  if (data.fechaLimiteInscripcion) {
    const limite = new Date(data.fechaLimiteInscripcion);
    if (limite > inicio) {
      throw new Error('La fecha límite de inscripción no puede ser posterior al inicio del torneo');
    }
  }

  // Bloqueo cambio de dueño (_id o usuario) por mass assignment y activo runValidators
  const { usuario, _id, ...datosActualizables } = data;

  return await Torneo.findByIdAndUpdate(id, datosActualizables, {
    new: true,
    runValidators: true
  });
};

export const deleteTorneo = async (id, user) => {
  const torneo = await Torneo.findById(id);
  if (!torneo) throw new Error('Torneo no encontrado');
  

  // Aplico la misma regla de ownership que en la edición para proteger el borrado
  if (user.rol !== 'admin' && torneo.usuario.toString() !== user.id) {
    throw new Error('No tenés permiso para eliminar un torneo que no creaste');
  }

  // Borrado en cascada: elimino todos los favoritos que apuntaban a este torneo
  await Favorito.deleteMany({ torneo: id });

  return await Torneo.findByIdAndDelete(id);
};