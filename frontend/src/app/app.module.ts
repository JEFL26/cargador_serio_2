import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';

// COMPONENTES
import { UploadComponent } from './pages/uploads/upload.component';
import { DataUploadsComponent } from './pages/data-uploads/data-uploads.component';
import { StagingDetailComponent } from './pages/staging/staging-detail.component'; // Nuevo
import { TemplatesComponent } from './pages/templates/templates.component';

@NgModule({
  declarations: [
    AppComponent,
    UploadComponent,
    DataUploadsComponent,
    StagingDetailComponent,
    TemplatesComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    AppRoutingModule  // Solo este, ya incluye RouterModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}