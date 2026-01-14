import {renderHook, waitFor} from '@testing-library/react';
import {useWidgetLayout} from '@/pages/LmsHomePage/hooks/useWidgetLayout';

// Mock dependencies
jest.mock('react-grid-layout', () => ({
  useContainerWidth: () => ({
    width: 1200,
    containerRef: {current: null},
    mounted: true
  })
}));

jest.mock('@/pages/LmsHomePage/utils/layoutCalculations', () => ({
  calculateLayout: jest.fn(() => [
    {i: 'chat', x: 0, y: 0, w: 4, h: 6},
    {i: 'assignments', x: 4, y: 0, w: 4, h: 6}
  ]),
  getColumns: jest.fn((width) => {
    if (width >= 1200) return 12;
    if (width >= 768) return 8;
    return 4;
  }),
  getScreenSize: jest.fn((width) => {
    if (width >= 1200) return {isLarge: true, isMedium: false, isSmall: false, size: 'large'};
    if (width >= 768) return {isLarge: false, isMedium: true, isSmall: false, size: 'medium'};
    return {isLarge: false, isMedium: false, isSmall: true, size: 'small'};
  })
}));

// Mock components
jest.mock('@/pages/LmsHomePage/components/ChatComponent.js', () => () => <div>ChatComponent</div>);
jest.mock('../../../sections/assignments/AssignmentComponent.jsx', () => () => <div>AssignmentComponent</div>);
jest.mock('@/pages/LmsHomePage/components/CourseComponent.js', () => () => <div>CourseComponent</div>);
jest.mock('../../../sections/learning_schedule/LearningScheduleComponent.jsx', () => () =>
  <div>LearningScheduleComponent</div>);
jest.mock('../../../sections/posts/PostComponent.jsx', () => () => <div>PostComponent</div>);
jest.mock('../../../sections/skill_graph/SkillGraphComponent.jsx', () => () => <div>SkillGraphComponent</div>);

describe('useWidgetLayout Hook', () => {
  it('should return widget layout data', async () => {
    const {result} = renderHook(() => useWidgetLayout());
    
    await waitFor(() => {
      expect(result.current.width).toBe(1200);
      expect(result.current.mounted).toBe(true);
      expect(result.current.columns).toBe(12);
    });
    
    // Verify screen size calculation
    expect(result.current.screenSize).toEqual({
      isLarge: true,
      isMedium: false,
      isSmall: false,
      size: 'large'
    });
    
    // Verify layout calculation
    expect(result.current.layout).toEqual([
      {i: 'chat', x: 0, y: 0, w: 4, h: 6},
      {i: 'assignments', x: 4, y: 0, w: 4, h: 6}
    ]);
    
    // Verify widget configs
    expect(result.current.widgetConfigs).toHaveLength(6);
    expect(result.current.widgetConfigs[0].key).toBe('chat');
    expect(result.current.widgetConfigs[1].key).toBe('assignments');
    expect(result.current.widgetConfigs[2].key).toBe('course');
    expect(result.current.widgetConfigs[3].key).toBe('learning-schedule');
    expect(result.current.widgetConfigs[4].key).toBe('posts');
    expect(result.current.widgetConfigs[5].key).toBe('skill-graph');
  });
});