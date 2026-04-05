import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StagingService } from '../../services/staging.service';

@Component({
  selector: 'app-staging-detail',
  templateUrl: './staging-detail.component.html',
  styleUrls: ['./staging-detail.component.css']
})
export class StagingDetailComponent implements OnInit {

  stagingId: string = '';
  staging: any = null;
  sheets: any[] = [];
  selectedSheet: any = null;
  rows: any[] = [];
  
  loading = false;
  loadingRows = false;
  analyzing = false;
  error = '';
  
  // Paginación
  limit = 50;
  offset = 0;
  totalRows = 0;

  // Exponer Math para usarlo en el template
  Math = Math;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private stagingService: StagingService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.stagingId = params['id'];
      console.log('📋 Cargando detalles del staging:', this.stagingId);
      this.loadStagingDetails();
    });
  }

  loadStagingDetails(): void {
    this.loading = true;
    this.error = '';

    this.stagingService.getStagingDetails(this.stagingId).subscribe({
      next: (response) => {
        console.log('✅ Detalles del staging:', response);
        this.staging = response.data.staging;
        this.sheets = response.data.sheets || [];
        this.loading = false;

        // Si hay hojas, seleccionar la primera automáticamente
        if (this.sheets.length > 0) {
          this.selectSheet(this.sheets[0]);
        }
      },
      error: (err) => {
        console.error('❌ Error cargando detalles:', err);
        this.error = err.error?.message || 'Error cargando los detalles';
        this.loading = false;
      }
    });
  }

  selectSheet(sheet: any): void {
    console.log('📊 Seleccionando hoja:', sheet.sheet_name);
    this.selectedSheet = sheet;
    this.offset = 0;
    this.loadSheetRows();
  }

  loadSheetRows(): void {
    if (!this.selectedSheet) return;

    this.loadingRows = true;

    this.stagingService.getSheetRows(this.selectedSheet.id, this.limit, this.offset).subscribe({
      next: (response) => {
        console.log('✅ Filas cargadas:', response);
        this.rows = response.data.rows || [];
        this.totalRows = response.data.pagination.total;
        this.loadingRows = false;
      },
      error: (err) => {
        console.error('❌ Error cargando filas:', err);
        this.error = err.error?.message || 'Error cargando las filas';
        this.loadingRows = false;
      }
    });
  }

  analyzeStaging(): void {
    if (!confirm('¿Estás seguro de que quieres analizar este archivo?')) {
      return;
    }

    this.analyzing = true;
    this.error = '';

    this.stagingService.analyzeStaging(this.stagingId).subscribe({
      next: (response) => {
        console.log('✅ Análisis completado:', response);
        alert('Análisis completado exitosamente');
        this.analyzing = false;
        this.loadStagingDetails(); // Recargar para ver el nuevo estado
      },
      error: (err) => {
        console.error('❌ Error en análisis:', err);
        this.error = err.error?.message || 'Error al analizar el archivo';
        this.analyzing = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/data-uploads']);
  }

  get currentPage(): number {
    return Math.floor(this.offset / this.limit) + 1;
  }

  get totalPages(): number {
    return Math.ceil(this.totalRows / this.limit);
  }

  nextPage(): void {
    if (this.offset + this.limit < this.totalRows) {
      this.offset += this.limit;
      this.loadSheetRows();
    }
  }

  previousPage(): void {
    if (this.offset > 0) {
      this.offset = Math.max(0, this.offset - this.limit);
      this.loadSheetRows();
    }
  }

  getColumnNames(): string[] {
    if (this.rows.length === 0) return [];
    const firstRow = this.rows[0].row_data;
    return Object.keys(firstRow);
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  formatDate(date: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}