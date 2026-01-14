import React from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CourseComponent from '@/pages/LmsHomePage/components/CourseComponent';
import {FILTER_OPTIONS, mockCourses} from '../mocks/courseMocks';
import {TEST_IDS} from '../constants/testIds';
import {useCourseList} from '@/pages/LmsHomePage/hooks/useCourseList';
import "@testing-library/jest-dom";

// Mock dependencies
jest.mock('@/pages/LmsHomePage/hooks/useCourseList', () => ({
  useCourseList: jest.fn(),
}));

jest.mock('@/pages/LmsHomePage/components/CourseCard', () => {
  return jest.requireActual('../__mocks__/CourseCard').default;
});

const mockedUseCourseList = useCourseList as jest.MockedFunction<typeof useCourseList>;

describe('CourseComponent', () => {
  const user = userEvent.setup();
  
  const defaultMockReturnValue = {
    courses: mockCourses,
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseCourseList.mockReturnValue(defaultMockReturnValue);
  });
  
  describe('Rendering', () => {
    it('should render the component with correct title', () => {
      render(<CourseComponent/>);
      
      expect(
        screen.getByRole('heading', {name: /My Course/i, level: 1})
      ).toBeInTheDocument();
    });
    
    it('should render all filter options', () => {
      render(<CourseComponent/>);
      
      FILTER_OPTIONS.forEach(option => {
        expect(
          screen.getByRole('button', {name: option})
        ).toBeInTheDocument();
      });
    });
    
    it('should render all courses when data is available', () => {
      render(<CourseComponent/>);
      
      mockCourses.forEach(course => {
        const courseCard = screen.getByTestId(TEST_IDS.COURSE_CARD.CONTAINER(course.id));
        expect(courseCard).toBeInTheDocument();
        expect(screen.getByText(course.title)).toBeInTheDocument();
      });
    });
    
    it('should have "All" filter selected by default', () => {
      render(<CourseComponent/>);
      
      const allFilterButton = screen.getByRole('button', {name: 'All'});
      expect(allFilterButton).toHaveClass('bg-[rgba(86,111,232,1)]', 'text-white');
      
      // Verify other filters are not selected
      FILTER_OPTIONS.filter(option => option !== 'All').forEach(option => {
        const button = screen.getByRole('button', {name: option});
        expect(button).toHaveClass('bg-transparent', 'text-gray-400');
      });
    });
  });
  
  describe('Filter Interaction', () => {
    it('should update selected filter when clicking on a filter button', async () => {
      render(<CourseComponent/>);
      
      const allButton = screen.getByRole('button', {name: 'All'});
      const collectButton = screen.getByRole('button', {name: 'Collect'});
      
      // Initial state
      expect(allButton).toHaveClass('bg-[rgba(86,111,232,1)]');
      expect(collectButton).not.toHaveClass('bg-[rgba(86,111,232,1)]');
      
      // Click Collect button
      await user.click(collectButton);
      
      // Verify state change
      expect(collectButton).toHaveClass('bg-[rgba(86,111,232,1)]');
      expect(allButton).not.toHaveClass('bg-[rgba(86,111,232,1)]');
    });
    
    it('should maintain only one active filter at a time', async () => {
      render(<CourseComponent/>);
      
      const buttons = FILTER_OPTIONS.map(option =>
        screen.getByRole('button', {name: option})
      );
      expect(buttons.length).toBe(3);
      
      // Click each button and verify only one is active
      for (let i = 0; i < buttons.length; i++) {
        await user.click(buttons[i]);
        
        // Verify only the clicked button is active
        buttons.forEach((button, index) => {
          if (index === i) {
            expect(button).toHaveClass('bg-[rgba(86,111,232,1)]', 'text-white');
          } else {
            expect(button).not.toHaveClass('bg-[rgba(86,111,232,1)]');
            expect(button).toHaveClass('bg-transparent', 'text-gray-400');
          }
        });
      }
    });
  });
  
  describe('Error States', () => {
    it('should handle error state gracefully', () => {
      const mockError = new Error('Failed to fetch courses');
      mockedUseCourseList.mockReturnValue({
        courses: [],
        isLoading: false,
        error: mockError,
        refetch: jest.fn(),
      });
      
      render(<CourseComponent/>);
      
      // Component should still render but without courses
      expect(screen.getByRole('heading', {name: /My Course/i})).toBeInTheDocument();
      FILTER_OPTIONS.forEach(option => {
        expect(screen.getByRole('button', {name: option})).toBeInTheDocument();
      });
    });
  });
  
  describe('Accessibility', () => {
    it('should have proper ARIA attributes for filter buttons', () => {
      render(<CourseComponent/>);
      
      FILTER_OPTIONS.forEach(option => {
        const button = screen.getByRole('button', {name: option});
        expect(button).toHaveAttribute('type', 'button');
      });
    });
    
    it('should maintain focus management during filter selection', async () => {
      render(<CourseComponent/>);
      
      const allButton = screen.getByRole('button', {name: 'All'});
      const collectButton = screen.getByRole('button', {name: 'Collect'});
      
      // Focus All button
      allButton.focus();
      expect(document.activeElement).toBe(allButton);
      
      // Click Collect button should not lose focus
      await user.click(collectButton);
      expect(document.activeElement).toBe(collectButton);
    });
  });
});