import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest'
import {render, renderHook, act} from '@testing-library/react'
import {AuthProvider, useAuth} from "@/contexts/AuthContext";
import {mockCookie} from "../utils/mockCookie";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    clear: vi.fn(() => {
      store = {}
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
  }
})()

// Mock document.cookie
let cookieMock: ReturnType<typeof mockCookie>

// Mock window.location
const mockLocation = {
  href: '',
}
Object.defineProperty(window, 'location', {
  writable: true,
  value: mockLocation,
})

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })
    cookieMock = mockCookie()
  })
  
  afterEach(() => {
    cookieMock.restore()
    localStorageMock.clear()
  })
  
  it('provides initial null user after loaded', () => {
    const {result} = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })
    
    expect(result.current.user).toBeNull()
    expect(result.current.loading).toBe(false)
  })
  
  it('loads user from localStorage on mount', () => {
    const testUser = {email: 'test@example.com', name: 'Test User'}
    localStorageMock.setItem('user', JSON.stringify(testUser))
    
    const {result} = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })
    
    // Wait for useEffect to run
    act(() => {
      // Trigger useEffect
    })
    
    expect(result.current.user).toEqual(testUser)
    expect(result.current.loading).toBe(false)
  })
  
  it('handles invalid JSON in localStorage', () => {
    localStorageMock.setItem('user', 'invalid-json')
    
    const {result} = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })
    
    act(() => {
    })
    
    expect(result.current.user).toBeNull()
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('user')
  })
  
  it('login sets user and stores in localStorage', () => {
    const {result} = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })
    
    const testUser = {email: 'test@example.com'}
    
    act(() => {
      result.current.login(testUser)
    })
    
    expect(result.current.user).toEqual(testUser)
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'user',
      JSON.stringify(testUser)
    )
  })
  
  it('login clears cookies when email changes', () => {
    // Set initial user
    localStorageMock.setItem('user', JSON.stringify({email: 'old@example.com'}))
    
    const {result} = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })
    
    // Set some cookies
    document.cookie = 'rc_token=abc123;'
    document.cookie = 'rc_uid=123;'
    
    expect(document.cookie.split(';').filter(s => s.startsWith("rc_")).length).toBe(2)
    
    const newUser = {email: 'new@example.com'}
    
    act(() => {
      result.current.login(newUser)
    })
    
    // Check cookies were cleared
    expect(document.cookie.split(';').length).toBe(0)
  })
  
  it('logout clears user and localStorage', () => {
    // Mock iframe
    const mockIframe = {
      contentWindow: {
        postMessage: vi.fn(),
      },
    }
    vi.spyOn(document, 'querySelector').mockReturnValue(mockIframe as any)
    
    const {result} = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    })
    
    // Login first
    act(() => {
      result.current.login({email: 'test@example.com'})
    })
    
    // Logout
    act(() => {
      result.current.logout()
    })
    
    expect(result.current.user).toBeNull()
    expect(localStorageMock.clear).toHaveBeenCalled()
  })
  
  it('throws error when useAuth is used outside AuthProvider', () => {
    // Suppress console error for this test
    const consoleError = vi.spyOn(console, 'error')
    consoleError.mockImplementation(() => {
    })
    
    expect(() => {
      renderHook(() => useAuth())
    }).toThrow('useAuth must be used within an AuthProvider')
    
    consoleError.mockRestore()
  })
})

// Test component for AuthProvider
describe('AuthProvider component', () => {
  it('renders children', () => {
    const {getByText} = render(
      <AuthProvider>
        <div>Test Child</div>
      </AuthProvider>
    )
    
    expect(getByText('Test Child')).toBeInTheDocument()
  })
})