import {useCallback, useState} from 'react';

interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

interface UseLoadingStateReturn extends LoadingState {
  withLoading: <T>(asyncFn: () => Promise<T>) => Promise<T | null>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useLoadingState = (initialState = false): UseLoadingStateReturn => {
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: initialState,
    error: null,
  });
  
  const withLoading = useCallback(async <T, >(asyncFn: () => Promise<T>) => {
    setLoadingState({isLoading: true, error: null});
    try {
      const result = await asyncFn();
      setLoadingState({isLoading: false, error: null});
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setLoadingState({isLoading: false, error: errorMessage});
      return null;
    }
  }, []);
  
  const setLoading = useCallback((loading: boolean) => {
    setLoadingState(prev => ({...prev, isLoading: loading}));
  }, []);
  
  const setError = useCallback((error: string | null) => {
    setLoadingState(prev => ({...prev, error}));
  }, []);
  
  const reset = useCallback(() => {
    setLoadingState({isLoading: false, error: null});
  }, []);
  
  return {
    isLoading: loadingState.isLoading,
    error: loadingState.error,
    withLoading,
    setLoading,
    setError,
    reset,
  };
};