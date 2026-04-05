export interface DataUpload {
  id: string;
  staging_id: string;
  template_id: string;
  original_filename: string;
  file_size: number;
  row_count: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface DataUploadRow {
  id: string;
  data_upload_id: string;
  row_number: number;
  row_data: any;
  created_at: string;
}