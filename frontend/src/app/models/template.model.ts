export interface Template {
  id: string;
  name: string;
  version: number;
  created_at: string;
  columns?: TemplateColumn[];
}

export interface TemplateColumn {
  id: string;
  template_id: string;
  column_name: string;
  data_type: 'STRING' | 'NUMBER' | 'DATE' | 'BOOLEAN';
  required: boolean;
  position: number;
  created_at?: string;
}

export interface CreateTemplateRequest {
  name: string;
  version: number;
  columns: {
    column_name: string;
    data_type: 'STRING' | 'NUMBER' | 'DATE' | 'BOOLEAN';
    required: boolean;
    position: number;
  }[];
}