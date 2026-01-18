import {ISubmissionService} from '../endpoints';
import {
  FileInfo,
  SubmissionRequest,
  GradeRequest
} from '../../types';

export class MockSubmissionService implements ISubmissionService {
  async submitAssignment(data: SubmissionRequest): Promise<void> {
    console.log('Mock: Submitting assignment', data);
    await this.simulateNetworkDelay();
  }
  
  async gradeAssignment(data: GradeRequest): Promise<void> {
    console.log('Mock: Grading assignment', data);
    await this.simulateNetworkDelay();
  }
  
  async uploadFile(file: File): Promise<FileInfo> {
    console.log('Mock: Uploading file', file.name);
    
    await this.simulateNetworkDelay();
    
    return {
      id: `file-${Date.now()}`,
      name: file.name,
      type: file.type,
      size: file.size,
      url: `/uploads/${Date.now()}_${file.name}`,
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'current-user',
    };
  }
  
  async deleteFile(fileId: string): Promise<void> {
    console.log('Mock: Deleting file', fileId);
    await this.simulateNetworkDelay();
  }
  
  private simulateNetworkDelay(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 500));
  }
}