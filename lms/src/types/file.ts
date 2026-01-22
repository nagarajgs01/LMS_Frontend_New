export type FileUploadStatus = 'idle' | 'uploading' | 'success' | 'error';

// Represents file data from the server (DTO)
export interface FileDto {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
}

// Extends FileDto with UI-specific fields for upload status
export interface FileView extends FileDto {
  uploadStatus?: FileUploadStatus;
  uploadProgress?: number;
  errorMessage?: string;
}