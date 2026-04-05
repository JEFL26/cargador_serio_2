import XLSX from 'xlsx';
import path from 'path';

class ExcelReader {
  static readFile(storedName) {
    const filePath = path.join(process.cwd(), 'src', 'uploads', storedName);
    const workbook = XLSX.readFile(filePath);
    
    const sheets = [];
    
    workbook.SheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
        header: 1,
        defval: null,
        raw: false
      });
      
      // Filtrar filas completamente vacías
      const filteredData = jsonData.filter(row => 
        row.some(cell => cell !== null && cell !== '')
      );
      
      sheets.push({
        name: sheetName,
        data: filteredData,
        rowCount: filteredData.length
      });
    });
    
    return sheets;
  }

  static convertToObjects(data) {
    if (data.length === 0) return [];
    
    const headers = data[0];
    const rows = data.slice(1);
    
    return rows.map((row, index) => {
      const obj = {};
      headers.forEach((header, colIndex) => {
        obj[header || `Column_${colIndex + 1}`] = row[colIndex] || null;
      });
      return obj;
    });
  }
}

export default ExcelReader;