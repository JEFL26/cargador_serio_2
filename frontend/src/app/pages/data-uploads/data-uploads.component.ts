import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataUploadService } from '../../services/data-upload.service';

@Component({
  selector: 'app-data-uploads',
  templateUrl: './data-uploads.component.html',
  styleUrls: ['./data-uploads.component.css']
})
export class DataUploadsComponent implements OnInit {

  uploads: any[] = [];
  loading = false;
  error = '';
  limit = 10;
  offset = 0;

  constructor(
    private dataUploadService: DataUploadService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('🚀 Inicializando DataUploadsComponent');
    this.loadUploads();
  }

  loadUploads(): void {
    this.loading = true;
    this.error = '';

    console.log('📥 Cargando staging uploads...');

    this.dataUploadService.getStagingUploads(this.limit, this.offset).subscribe({
      next: (response) => {
        console.log('✅ Respuesta de staging:', response);
        this.uploads = response.data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Error cargando staging:', err);
        this.error = err.error?.message || 'Error cargando los archivos';
        this.loading = false;
      }
    });
  }

  goToUpload(): void {
    this.router.navigate(['/upload']);
  }

  goToTemplates(): void {
    this.router.navigate(['/templates']);
  }

  viewDetails(uploadId: string): void {
    this.router.navigate(['/staging', uploadId]);
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'UPLOADED': 'status-uploaded',
      'ANALYZING': 'status-analyzing',
      'ANALYZED': 'status-analyzed',
      'ERROR': 'status-error',
      'CONFIRMED': 'status-confirmed'
    };
    return statusMap[status] || 'status-default';
  }

  get currentPage(): number {
    return Math.floor(this.offset / this.limit) + 1;
  }

  nextPage(): void {
    this.offset += this.limit;
    this.loadUploads();
  }

  previousPage(): void {
    this.offset = Math.max(0, this.offset - this.limit);
    this.loadUploads();
  }

  formatFileSize(bytes: number): string {
    if (!bytes || bytes === 0) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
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