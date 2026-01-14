import {renderHook, waitFor} from '@testing-library/react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {useCourseList} from '@/pages/LmsHomePage/hooks/useCourseList';
import axios from 'axios';
import React from "react";

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock AuthContext
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 'test-user-123',
      accessToken: 'test-token-456'
    }
  })
}));

// Mock environment variable
process.env.VITE_COURSE_API_DOMAIN_NAME = 'https://api.example.com';

const wrapper = ({children}: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {retry: false},
    },
  });
  
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useCourseList Hook', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });
  
  it('should fetch and return course data', async () => {
    // Mock successful API response
    const mockCourses = [
      {
        id: '1',
        instructorName: 'John Doe',
        name: 'Introduction to React',
        courseUnitCount: 4
      },
      {
        id: '2',
        instructorName: 'Jane Smith',
        name: 'Advanced TypeScript',
        courseUnitCount: 6
      }
    ];
    
    mockedAxios.get.mockResolvedValue({
      data: {
        data: mockCourses
      }
    });
    
    const {result} = renderHook(() => useCourseList(), {wrapper});
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    // Verify courses are returned in the correct format
    expect(result.current.courses).toEqual([
      {
        id: '1',
        instructor: 'John Doe',
        title: 'Introduction to React',
        subtitle: '4 WEEKS',
        avatar: '/icons/course/instructor.png'
      },
      {
        id: '2',
        instructor: 'Jane Smith',
        title: 'Advanced TypeScript',
        subtitle: '6 WEEKS',
        avatar: '/icons/course/instructor.png'
      }
    ]);
    
    // Verify API call was made with correct parameters
    expect(mockedAxios.get).toHaveBeenCalledWith(
      'https://api.example.com/course/selectByUserId/test-user-123',
      {
        headers: {token: 'test-token-456'},
      }
    );
  });
  
  it('should return empty array when no courses are found', async () => {
    // Mock API response with no data
    mockedAxios.get.mockResolvedValue({
      data: {}
    });
    
    const {result} = renderHook(() => useCourseList(), {wrapper});
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    // Verify empty array is returned
    expect(result.current.courses).toEqual([]);
  });
  
  it('should handle API errors', async () => {
    // Mock API error
    mockedAxios.get.mockRejectedValue(new Error('Network error'));
    
    const {result} = renderHook(() => useCourseList(), {wrapper});
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    // Verify error is returned
    expect(result.current.error).toBeDefined();
  });
});