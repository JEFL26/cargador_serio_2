import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UploadService } from '../../services/upload.service';

@Component({
  selector: 'app-upload',
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.css']
})
export class UploadComponent {

  selectedFile: File | null = null;
  loading = false;
  error = '';
  success = false;

  constructor(
    private uploadService: UploadService,
    private router: Router
  ) {}

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    this.error = '';
    this.success = false;
  }

  upload(): void {
    if (!this.selectedFile) return;

    this.loading = true;
    this.error = '';
    this.success = false;

    this.uploadService.uploadFile(this.selectedFile).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        this.selectedFile = null;
        
        // Redirigir después de 1.5 segundos
        setTimeout(() => {
          this.router.navigate(['/data-uploads']);
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Error subiendo el archivo';
      }
    });
  }

  viewUploads(): void {
    this.router.navigate(['/data-uploads']);
  }
}