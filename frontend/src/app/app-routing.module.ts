import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UploadComponent } from './pages/uploads/upload.component';
import { DataUploadsComponent } from './pages/data-uploads/data-uploads.component';
import { StagingDetailComponent } from './pages/staging/staging-detail.component';
import { TemplatesComponent } from './pages/templates/templates.component';


const routes: Routes = [
  { path: '', redirectTo: 'upload', pathMatch: 'full' },
  { path: 'upload', component: UploadComponent },
  { path: 'data-uploads', component: DataUploadsComponent },
  { path: 'staging/:id', component: StagingDetailComponent },
  { path: 'templates', component: TemplatesComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}