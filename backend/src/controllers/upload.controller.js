import UploadedFile from '../models/uploadedFile.model.js';
import StagingUpload from '../models/stagingUpload.model.js';

export const uploadFile = async (req, res) => {
  try {
    console.log('📤 === INICIO UPLOAD ===');
    console.log('Archivo recibido:', req.file?.originalname);
    
    if (!req.file) {
      console.log('❌ No se recibió archivo');
      return res.status(400).json({
        success: false,
        message: 'No se ha proporcionado ningún archivo'
      });
    }

    // Guardar información del archivo en la BD
    console.log('💾 Guardando archivo en BD...');
    const uploadedFile = await UploadedFile.create({
      originalName: req.file.originalname,
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size
    });
    console.log('✅ Archivo guardado con ID:', uploadedFile.id);

    // Crear registro de staging
    console.log('📋 Creando registro de staging...');
    const stagingUpload = await StagingUpload.create(uploadedFile.id);
    console.log('✅ Staging creado con ID:', stagingUpload.id);

    const response = {
      success: true,
      data: {
        uploadedFile: {
          id: uploadedFile.id,
          original_name: uploadedFile.original_name,
          stored_name: uploadedFile.stored_name,
          mime_type: uploadedFile.mime_type,
          size: uploadedFile.size
        },
        stagingUpload: {
          id: stagingUpload.id,
          status: stagingUpload.status
        }
      }
    };

    console.log('✅ === FIN UPLOAD EXITOSO ===');
    console.log('Respuesta:', JSON.stringify(response, null, 2));
    
    return res.status(201).json(response);

  } catch (error) {
    console.error('❌ === ERROR EN UPLOAD ===');
    console.error('Error completo:', error);
    console.error('Stack:', error.stack);
    
    return res.status(500).json({
      success: false,
      message: 'Error al procesar el archivo',
      error: error.message
    });
  }
};