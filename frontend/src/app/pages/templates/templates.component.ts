import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TemplateService } from '../../services/template.service';
import { Template, TemplateColumn } from '../../models/template.model';

@Component({
  selector: 'app-templates',
  templateUrl: './templates.component.html',
  styleUrls: ['./templates.component.css']
})
export class TemplatesComponent implements OnInit {

  templates: Template[] = [];
  loading = false;
  error = '';
  
  // Para el formulario de creación
  showCreateForm = false;
  creating = false;
  
  newTemplate = {
    name: '',
    version: 1,
    columns: [
      { column_name: '', data_type: 'STRING' as const, required: false, position: 0 }
    ]
  };

  dataTypes = ['STRING', 'NUMBER', 'DATE', 'BOOLEAN'];

  constructor(
    private templateService: TemplateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.loading = true;
    this.error = '';

    this.templateService.getTemplates().subscribe({
      next: (response) => {
        console.log('✅ Templates cargados:', response);
        this.templates = response.data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Error cargando templates:', err);
        this.error = err.error?.message || 'Error cargando las plantillas';
        this.loading = false;
      }
    });
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.resetForm();
    }
  }

  addColumn(): void {
    const position = this.newTemplate.columns.length;
    this.newTemplate.columns.push({
      column_name: '',
      data_type: 'STRING',
      required: false,
      position
    });
  }

  removeColumn(index: number): void {
    if (this.newTemplate.columns.length > 1) {
      this.newTemplate.columns.splice(index, 1);
      // Reordenar posiciones
      this.newTemplate.columns.forEach((col, idx) => {
        col.position = idx;
      });
    }
  }

  createTemplate(): void {
    // Validaciones
    if (!this.newTemplate.name.trim()) {
      alert('El nombre de la plantilla es obligatorio');
      return;
    }

    const hasEmptyColumns = this.newTemplate.columns.some(col => !col.column_name.trim());
    if (hasEmptyColumns) {
      alert('Todos los nombres de columnas son obligatorios');
      return;
    }

    this.creating = true;
    this.error = '';

    this.templateService.createTemplate(this.newTemplate).subscribe({
      next: (response) => {
        console.log('✅ Template creado:', response);
        alert('Plantilla creada exitosamente');
        this.creating = false;
        this.toggleCreateForm();
        this.loadTemplates();
      },
      error: (err) => {
        console.error('❌ Error creando template:', err);
        this.error = err.error?.message || 'Error al crear la plantilla';
        this.creating = false;
      }
    });
  }

  resetForm(): void {
    this.newTemplate = {
      name: '',
      version: 1,
      columns: [
        { column_name: '', data_type: 'STRING', required: false, position: 0 }
      ]
    };
  }

  viewTemplateDetails(templateId: string): void {
    // Por ahora solo mostramos un alert, luego implementaremos una vista detallada
    this.templateService.getTemplateById(templateId).subscribe({
      next: (response) => {
        console.log('Template details:', response);
        const template = response.data;
        const columnsInfo = template.columns
          .map((col: TemplateColumn) => `${col.column_name} (${col.data_type})${col.required ? ' *' : ''}`)
          .join('\n');
        
        alert(`Template: ${template.name}\nVersión: ${template.version}\n\nColumnas:\n${columnsInfo}`);
      },
      error: (err) => {
        console.error('Error:', err);
        alert('Error al cargar los detalles del template');
      }
    });
  }

  formatDate(date: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}