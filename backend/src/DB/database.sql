CREATE DATABASE IF NOT EXISTS excel_loader;
USE excel_loader;


CREATE TABLE states (
  id INT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);


INSERT INTO states (id, name) VALUES
(1, 'ACTIVE'),
(2, 'INACTIVE');


CREATE TABLE uploaded_files (
  id CHAR(36) PRIMARY KEY,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL UNIQUE,
  mime_type VARCHAR(100),
  size BIGINT,
  id_state INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_state) REFERENCES states(id)
);


CREATE TABLE staging_uploads (
  id CHAR(36) PRIMARY KEY,
  file_id CHAR(36) NOT NULL,
  status ENUM('UPLOADED','ANALYZING','ANALYZED','ERROR','CONFIRMED') NOT NULL,
  total_sheets INT,
  total_rows INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id),
  FOREIGN KEY (file_id) REFERENCES uploaded_files(id) ON DELETE RESTRICT
);


CREATE TABLE staging_sheets (
  id CHAR(36) PRIMARY KEY,
  staging_upload_id CHAR(36) NOT NULL,
  sheet_name VARCHAR(255),
  row_count INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id),
  FOREIGN KEY (staging_upload_id) REFERENCES staging_uploads(id)
);


CREATE INDEX idx_staging_sheets_upload
ON staging_sheets(staging_upload_id);


CREATE TABLE staging_rows (
  id CHAR(36) PRIMARY KEY,
  staging_sheet_id CHAR(36) NOT NULL,
  row_index INT NOT NULL,
  row_data JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id),
  FOREIGN KEY (staging_sheet_id) REFERENCES staging_sheets(id),
  UNIQUE (staging_sheet_id, row_index)
);


CREATE TABLE validation_errors (
  id CHAR(36) PRIMARY KEY,
  staging_row_id CHAR(36),
  staging_sheet_id CHAR(36),
  column_name VARCHAR(255),
  error_type ENUM(
    'TYPE_MISMATCH',
    'REQUIRED',
    'INVALID_FORMAT',
    'UNKNOWN_COLUMN'
  ),
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id),
  FOREIGN KEY (staging_row_id) REFERENCES staging_rows(id),
  FOREIGN KEY (staging_sheet_id) REFERENCES staging_sheets(id)
);


CREATE INDEX idx_validation_errors_row
ON validation_errors(staging_row_id);


CREATE TABLE templates (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  version INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id)
);


CREATE TABLE template_columns (
  id CHAR(36) PRIMARY KEY,
  template_id CHAR(36) NOT NULL,
  column_name VARCHAR(255) NOT NULL,
  data_type ENUM('STRING','NUMBER','DATE','BOOLEAN'),
  required BOOLEAN DEFAULT false,
  position INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id),
  FOREIGN KEY (template_id) REFERENCES templates(id)
);


CREATE TABLE data_uploads (
  id CHAR(36) PRIMARY KEY,
  template_id CHAR(36) NOT NULL,
  staging_upload_id CHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id),
  FOREIGN KEY (template_id) REFERENCES templates(id),
  FOREIGN KEY (staging_upload_id) REFERENCES staging_uploads(id)
);


CREATE TABLE data_rows (
  id CHAR(36) PRIMARY KEY,
  data_upload_id CHAR(36) NOT NULL,
  row_data JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_state INT NOT NULL DEFAULT 1,
  FOREIGN KEY (id_state) REFERENCES states(id),
  FOREIGN KEY (data_upload_id) REFERENCES data_uploads(id)
);


CREATE INDEX idx_data_rows_upload
ON data_rows(data_upload_id);