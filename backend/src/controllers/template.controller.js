import Template from '../models/template.model.js';
import TemplateColumn from '../models/templateColumn.model.js';

/**
 * Crea una nueva plantilla junto con sus columnas asociadas.
 *
 * Endpoint: POST /api/templates
 *
 * @param {Object} req - Objeto de solicitud HTTP (Express).
 * @param {Object} res - Objeto de respuesta HTTP (Express).
 * @returns {Object} Respuesta JSON con la plantilla y columnas creadas,
 *                   o un mensaje de error en caso de fallo.
 */
export const createTemplate = async (req, res) => {
  try {
    const { name, version, columns } = req.body;

    // Validación de datos requeridos
    if (!name || !version || !columns || !Array.isArray(columns)) {
      return res.status(400).json({
        success: false,
        message: 'Faltan datos requeridos: name, version, columns (array)'
      });
    }

    // Creación de la plantilla
    const template = await Template.create({ name, version });

    // Creación de las columnas asociadas a la plantilla
    const createdColumns = await TemplateColumn.bulkCreate(template.id, columns);

    return res.status(201).json({
      success: true,
      message: 'Plantilla creada correctamente',
      data: {
        template,
        columns: createdColumns
      }
    });

  } catch (error) {
    console.error('[createTemplate] Error al crear la plantilla:', error);

    return res.status(500).json({
      success: false,
      message: 'Error al crear plantilla',
      error: error.message
    });
  }
};

/**
 * Obtiene la lista de todas las plantillas registradas.
 *
 * Endpoint: GET /api/templates
 *
 * @param {Object} req - Objeto de solicitud HTTP (Express).
 * @param {Object} res - Objeto de respuesta HTTP (Express).
 * @returns {Object} Respuesta JSON con el listado de plantillas
 *                   o un mensaje de error en caso de fallo.
 */
export const getAllTemplates = async (req, res) => {
  try {
    const templates = await Template.findAll();

    return res.status(200).json({
      success: true,
      data: templates
    });

  } catch (error) {
    console.error('[getAllTemplates] Error al obtener plantillas:', error);

    return res.status(500).json({
      success: false,
      message: 'Error al obtener plantillas',
      error: error.message
    });
  }
};

/**
 * Obtiene el detalle de una plantilla específica junto con sus columnas.
 *
 * Endpoint: GET /api/templates/:templateId
 *
 * @param {Object} req - Objeto de solicitud HTTP (Express).
 * @param {Object} res - Objeto de respuesta HTTP (Express).
 * @returns {Object} Respuesta JSON con la información de la plantilla
 *                   y sus columnas, o un mensaje de error en caso de fallo.
 */
export const getTemplateById = async (req, res) => {
  try {
    const { templateId } = req.params;

    // Búsqueda de la plantilla por ID
    const template = await Template.findById(templateId);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Plantilla no encontrada'
      });
    }

    // Obtención de las columnas asociadas a la plantilla
    const columns = await TemplateColumn.findByTemplateId(templateId);

    return res.status(200).json({
      success: true,
      data: {
        template,
        columns
      }
    });

  } catch (error) {
    console.error('[getTemplateById] Error al obtener la plantilla:', error);

    return res.status(500).json({
      success: false,
      message: 'Error al obtener plantilla',
      error: error.message
    });
  }
};
