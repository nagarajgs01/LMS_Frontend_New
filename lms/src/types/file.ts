export type FileUploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export interface FileInfo {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  uploadStatus?: FileUploadStatus;
  uploadProgress?: number;
  errorMessage?: string;
}