class ValidationService {
  static validateRowAgainstTemplate(rowData, templateColumns) {
    const errors = [];
    const templateColumnMap = {};

    // Crear mapa de columnas del template
    templateColumns.forEach(col => {
      templateColumnMap[col.column_name] = col;
    });

    // Obtener columnas del rowData
    const rowColumns = Object.keys(rowData);

    // 1. Validar columnas requeridas
    templateColumns.forEach(templateCol => {
      if (templateCol.required) {
        const value = rowData[templateCol.column_name];
        
        if (value === null || value === undefined || value === '') {
          errors.push({
            columnName: templateCol.column_name,
            errorType: 'REQUIRED',
            message: `La columna '${templateCol.column_name}' es requerida`
          });
        }
      }
    });

    // 2. Validar tipos de datos
    rowColumns.forEach(colName => {
      const templateCol = templateColumnMap[colName];
      const value = rowData[colName];

      if (!templateCol) {
        // Columna no existe en el template
        errors.push({
          columnName: colName,
          errorType: 'UNKNOWN_COLUMN',
          message: `La columna '${colName}' no existe en la plantilla`
        });
        return;
      }

      // Si el valor es nulo o vacío, no validar tipo
      if (value === null || value === undefined || value === '') {
        return;
      }

      // Validar según el tipo de dato
      const isValid = this.validateDataType(value, templateCol.data_type);
      
      if (!isValid) {
        errors.push({
          columnName: colName,
          errorType: 'TYPE_MISMATCH',
          message: `La columna '${colName}' debe ser de tipo ${templateCol.data_type}`
        });
      }
    });

    return errors;
  }

  static validateDataType(value, dataType) {
    switch (dataType) {
      case 'STRING':
        return typeof value === 'string';

      case 'NUMBER':
        return !isNaN(parseFloat(value)) && isFinite(value);

      case 'DATE':
        // Validar varios formatos de fecha
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const datetimeRegex = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}/;
        
        if (dateRegex.test(value) || datetimeRegex.test(value)) {
          const date = new Date(value);
          return !isNaN(date.getTime());
        }
        
        // Intentar parsear como fecha
        const parsedDate = new Date(value);
        return !isNaN(parsedDate.getTime());

      case 'BOOLEAN':
        return typeof value === 'boolean' || 
               value === 'true' || 
               value === 'false' || 
               value === '1' || 
               value === '0' ||
               value === 1 ||
               value === 0;

      default:
        return true;
    }
  }

  static normalizeValue(value, dataType) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    switch (dataType) {
      case 'NUMBER':
        return parseFloat(value);

      case 'BOOLEAN':
        if (typeof value === 'boolean') return value;
        return value === 'true' || value === '1' || value === 1;

      case 'DATE':
        return new Date(value).toISOString();

      case 'STRING':
      default:
        return String(value);
    }
  }
}

export default ValidationService;

