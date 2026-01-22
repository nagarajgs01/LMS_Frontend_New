import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {useAssignmentEditStore} from './useAssignmentEditStore';
import {DEFAULT_ASSIGNMENT_BASE} from '../constants';

// Mock the service factory to avoid external dependencies
vi.mock('../api', () => ({
  MockServiceFactory: class {
    getAssignmentService() {
      return {
        updateAssignment: vi.fn().mockResolvedValue({}),
      };
    }
  }
}));

describe('useAssignmentEditStore', () => {
  beforeEach(() => {
    useAssignmentEditStore.getState().reset();
  });
  
  afterEach(() => {
    vi.clearAllMocks();
  });
  
  it('should initialize with default values', () => {
    const state = useAssignmentEditStore.getState();
    
    expect(state.assignment).toBeDefined();
    expect(state.assignment.id).toBeDefined();
    expect(state.assignment.title).toBe(DEFAULT_ASSIGNMENT_BASE.title);
    expect(state.assignment.description).toBe(DEFAULT_ASSIGNMENT_BASE.description);
    expect(state.assignment.dueTime).toBe(DEFAULT_ASSIGNMENT_BASE.dueTime);
    expect(state.isDirty).toBe(false);
    expect(state.isSaving).toBe(false);
    expect(state.error).toBe(null);
  });
  
  it('should update a field correctly', () => {
    const newState = {title: 'New Title'};
    useAssignmentEditStore.getState().updateField('title', newState.title);
    
    const state = useAssignmentEditStore.getState();
    expect(state.assignment.title).toBe(newState.title);
    expect(state.isDirty).toBe(true);
  });
  
  it('should not update if value is the same (isDirty remains false)', () => {
    const initialState = useAssignmentEditStore.getState();
    const originalTitle = initialState.assignment.title;
    
    useAssignmentEditStore.getState().updateField('title', originalTitle);
    
    const state = useAssignmentEditStore.getState();
    expect(state.isDirty).toBe(false); // Should remain false since no actual change occurred
  });
  
  it('should update settings correctly', () => {
    const newSettings = {allowedResubmissionCount: 10};
    useAssignmentEditStore.getState().updateSettings('allowedResubmissionCount', newSettings.allowedResubmissionCount);
    
    const state = useAssignmentEditStore.getState();
    expect(state.assignment.settings.allowedResubmissionCount).toBe(newSettings.allowedResubmissionCount);
    expect(state.isDirty).toBe(true);
  });
  
  it('should update attachments correctly', () => {
    const newAttachments = [{id: '1', name: 'test.pdf', type: 'pdf', size: 1024, uploadedAt: new Date().toISOString()}];
    useAssignmentEditStore.getState().updateAttachments(newAttachments);
    
    const state = useAssignmentEditStore.getState();
    expect(state.assignment.attachments).toEqual(newAttachments);
    expect(state.isDirty).toBe(true);
  });
  
  it('should set error when title is empty during save', async () => {
    useAssignmentEditStore.getState().updateField('title', '');
    await useAssignmentEditStore.getState().saveAssignment();
    
    const state = useAssignmentEditStore.getState();
    expect(state.error).toBe('Title is required');
    expect(state.isSaving).toBe(false);
  });
  
  it('should set error when dueTime is empty during save', async () => {
    useAssignmentEditStore.getState().updateField('dueTime', null as any);
    await useAssignmentEditStore.getState().saveAssignment();
    
    const state = useAssignmentEditStore.getState();
    expect(state.error).toBe('Due time is required');
    expect(state.isSaving).toBe(false);
  });
  
  it('should successfully save assignment when valid', async () => {
    useAssignmentEditStore.getState().updateField('title', 'Valid Assignment');
    useAssignmentEditStore.getState().updateField('dueTime', new Date(Date.now() + 86400000)); // Tomorrow
    
    await useAssignmentEditStore.getState().saveAssignment();
    
    const state = useAssignmentEditStore.getState();
    expect(state.error).toBe(null);
    expect(state.isSaving).toBe(false);
    expect(state.isDirty).toBe(false);
  });
  
  it('should reset to initial state', () => {
    // Modify the state first
    useAssignmentEditStore.getState().updateField('title', 'Modified Title');
    useAssignmentEditStore.getState().updateField('description', 'Modified Description');
    
    // Verify changes were made
    let state = useAssignmentEditStore.getState();
    expect(state.assignment.title).toBe('Modified Title');
    expect(state.isDirty).toBe(true);
    
    // Reset the store
    useAssignmentEditStore.getState().reset();
    
    // Verify reset to initial state
    state = useAssignmentEditStore.getState();
    expect(state.assignment.title).toBe(DEFAULT_ASSIGNMENT_BASE.title);
    expect(state.assignment.description).toBe(DEFAULT_ASSIGNMENT_BASE.description);
    expect(state.isDirty).toBe(false);
    expect(state.isSaving).toBe(false);
    expect(state.error).toBe(null);
  });
  
  it('should maintain isDirty flag when updating fields', () => {
    let state = useAssignmentEditStore.getState();
    expect(state.isDirty).toBe(false);
    
    useAssignmentEditStore.getState().updateField('title', 'Updated Title');
    
    state = useAssignmentEditStore.getState();
    expect(state.isDirty).toBe(true);
  });
  
  it('should update updatedAt timestamp when fields change', () => {
    const initialUpdatedAt = useAssignmentEditStore.getState().assignment.updatedAt;
    
    // Wait a moment to ensure time difference
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 1000); // Move time forward by 1 second
    
    useAssignmentEditStore.getState().updateField('title', 'Updated Title');
    
    const updatedState = useAssignmentEditStore.getState();
    expect(updatedState.assignment.updatedAt.getTime()).toBeGreaterThan(initialUpdatedAt.getTime());
    
    vi.useRealTimers();
  });
  
  it('should handle load method correctly', () => {
    const mockAssignment = {
      id: 'test-id',
      title: 'Loaded Assignment',
      description: 'Loaded Description',
      type: 'homework',
      dueTime: new Date(),
      attachments: [],
      settings: {
        allowedResubmissionCount: 3,
        allowLateSubmission: false,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1
    };
    
    useAssignmentEditStore.getState().load(mockAssignment);
    
    const state = useAssignmentEditStore.getState();
    expect(state.assignment.id).toBe('test-id');
    expect(state.assignment.title).toBe('Loaded Assignment');
    expect(state.isDirty).toBe(false); // Loading should not make it dirty
    expect(state.error).toBe(null);
  });
});