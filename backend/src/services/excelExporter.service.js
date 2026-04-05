import XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

class ExcelExporter {
  static async exportToExcel(dataRows, templateColumns, fileName = 'export') {
    try {
      // Crear workbook
      const workbook = XLSX.utils.book_new();

      // Preparar headers según las columnas del template
      const headers = templateColumns
        .sort((a, b) => a.position - b.position)
        .map(col => col.column_name);

      // Preparar datos
      const data = dataRows.map(row => {
        const rowArray = [];
        headers.forEach(header => {
          rowArray.push(row.row_data[header] || '');
        });
        return rowArray;
      });

      // Agregar headers al inicio
      data.unshift(headers);

      // Crear worksheet
      const worksheet = XLSX.utils.aoa_to_sheet(data);

      // Ajustar ancho de columnas
      const columnWidths = headers.map(header => ({
        wch: Math.max(header.length, 15)
      }));
      worksheet['!cols'] = columnWidths;

      // Agregar worksheet al workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');

      // Generar nombre de archivo único
      const timestamp = Date.now();
      const exportFileName = `${fileName}_${timestamp}.xlsx`;
      const exportPath = path.join(process.cwd(), 'src', 'uploads', exportFileName);

      // Escribir archivo
      XLSX.writeFile(workbook, exportPath);

      return {
        fileName: exportFileName,
        filePath: exportPath
      };

    } catch (error) {
      console.error('Error en exportToExcel:', error);
      throw error;
    }
  }

  static deleteExportFile(fileName) {
    try {
      const filePath = path.join(process.cwd(), 'src', 'uploads', fileName);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error al eliminar archivo:', error);
      return false;
    }
  }
}

export default ExcelExporter;

