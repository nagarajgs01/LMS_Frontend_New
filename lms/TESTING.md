# Testing Strategy for React Project

## Overview

This document outlines a modular testing approach for a React project with page-based architecture. The strategy
organizes tests to mirror the source code structure for maintainability and clarity.

## Directory Structure

```
project-root/
├── src/
│   ├── pages/
│   │   ├── Home/
│   │   │   ├── index.tsx
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── utils/
│   │   ├── Dashboard/
│   │   └── Profile/
│   ├── components/     (shared)
│   └── hooks/          (shared)
└── tests/
    └── pages/
        ├── Home/
        ├── Dashboard/
        └── Profile/
```

## Testing Hierarchy

### 1. Page-Level Tests (Integration)

Location: `tests/pages/[PageName]/integration/`

- Tests the complete page component
- Verifies page renders correctly with all subcomponents
- Tests page-level interactions and state
- Uses mocked API calls and context providers

### 2. Component Tests (Unit)

Location: `tests/pages/[PageName]/components/`

- Tests individual components within the page
- Focuses on component behavior in isolation
- Tests props, events, and UI states
- Uses minimal mocking

### 3. Hook Tests (Unit)

Location: `tests/pages/[PageName]/hooks/`

- Tests custom hooks used within the page
- Validates state management and side effects
- Tests hook return values and behaviors

### 4. Utility Tests (Unit)

Location: `tests/pages/[PageName]/utils/`

- Tests utility/helper functions
- Pure function testing without React dependencies
- Business logic validation

## Test File Naming Convention

```
[ComponentName].test.tsx       // Component tests
[ComponentName].spec.tsx       // Alternative for component tests
use[HookName].test.ts          // Hook tests
[utilityName].test.ts          // Utility tests
[PageName].integration.test.tsx // Page integration tests
```

## Testing Tools Setup

### Dependencies

```json
{
    "devDependencies": {
        "@testing-library/react": "^15.0.0",
        "@testing-library/jest-dom": "^6.4.0",
        "@testing-library/user-event": "^14.5.0",
        "jest": "^29.7.0",
        "jest-environment-jsdom": "^29.7.0",
        "ts-jest": "^29.1.0",
        "@types/jest": "^29.5.0",
        "msw": "^2.0.0",
        "jest-canvas-mock": "^2.5.0"
    }
}
```

### Jest Configuration (`jest.config.json`)

```json
{
    "preset": "ts-jest",
    "testEnvironment": "jsdom",
    "roots": [
        "<rootDir>/src",
        "<rootDir>/tests"
    ],
    "moduleNameMapper": {
        "^@/(.*)$": "<rootDir>/src/$1",
        "\\.(css|less|scss|sass)$": "identity-obj-proxy"
    },
    "setupFilesAfterEnv": [
        "<rootDir>/tests/setupTests.ts"
    ],
    "collectCoverageFrom": [
        "src/pages/**/*.{ts,tsx}",
        "!src/**/*.d.ts",
        "!src/**/index.ts"
    ],
    "testMatch": [
        "<rootDir>/tests/**/*.test.{ts,tsx}",
        "<rootDir>/tests/**/*.spec.{ts,tsx}"
    ]
}
```

## Test Implementation Workflow

### Step 1: Setup Test Infrastructure

```typescript
// tests/setupTests.ts
import '@testing-library/jest-dom';
import {TextEncoder, TextDecoder} from 'util';

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as any;

// Mock canvas for chart libraries if needed
HTMLCanvasElement.prototype.getContext = jest.fn() as any;
```

### Step 2: Create Page Integration Test Template

```tsx
// tests/pages/Home/Home.integration.test.tsx
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import Home from '@/pages/Home';

describe('Home Page - Integration Tests', () => {
  const renderHomePage = () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
    
    return render(
      <QueryClientProvider client={queryClient}>
        <Home/>
      </QueryClientProvider>
    );
  };
  
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });
  
  it('should render the complete home page', async () => {
    renderHomePage();
    
    // Verify page structure
    expect(screen.getByRole('heading', {name: /welcome/i})).toBeInTheDocument();
    expect(screen.getByTestId('main-content')).toBeInTheDocument();
  });
  
  it('should handle user interactions', async () => {
    const user = userEvent.setup();
    renderHomePage();
    
    // Test user flows
    await user.click(screen.getByRole('button', {name: /load more/i}));
    await waitFor(() => {
      expect(screen.getByText(/loading/i)).toBeInTheDocument();
    });
  });
});
```

### Step 3: Create Component Test Template

```tsx
// tests/pages/Home/components/HomeHeader.test.tsx
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomeHeader from '@/pages/Home/components/HomeHeader';

describe('HomeHeader Component', () => {
  const defaultProps = {
    title: 'Test Title',
    onMenuClick: jest.fn(),
  };
  
  it('should render with correct title', () => {
    render(<HomeHeader {...defaultProps} />);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });
  
  it('should call onMenuClick when menu button is clicked', async () => {
    const user = userEvent.setup();
    const mockOnClick = jest.fn();
    render(<HomeHeader {...defaultProps} onMenuClick={mockOnClick}/>);
    
    await user.click(screen.getByRole('button', {name: /menu/i}));
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });
  
  it('should display user profile when logged in', () => {
    const props = {...defaultProps, isLoggedIn: true, userName: 'John Doe'};
    render(<HomeHeader {...props} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.queryByText('Sign In')).not.toBeInTheDocument();
  });
});
```

### Step 4: Create Hook Test Template

```tsx
// tests/pages/Home/hooks/useHomeData.test.ts
import {renderHook, waitFor, act} from '@testing-library/react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {useHomeData} from '@/pages/Home/hooks/useHomeData';
import {server} from '@/mocks/server';
import {rest} from 'msw';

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

describe('useHomeData Hook', () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());
  
  it('should fetch and return home data', async () => {
    const {result} = renderHook(() => useHomeData(), {wrapper});
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(result.current.data).toBeDefined();
    expect(result.current.error).toBeNull();
  });
  
  it('should handle fetch errors', async () => {
    server.use(
      rest.get('/api/home', (req, res, ctx) => {
        return res(ctx.status(500));
      })
    );
    
    const {result} = renderHook(() => useHomeData(), {wrapper});
    
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    
    expect(result.current.error).toBeDefined();
  });
});
```

### Step 5: Create Utility Test Template

```typescript
// tests/pages/Home/utils/formatters.test.ts
import {formatHomeData, validateInput} from '@/pages/Home/utils/formatters';

describe('Home Page Utilities', () => {
  describe('formatHomeData', () => {
    it('should format date correctly', () => {
      const input = {date: '2023-10-01'};
      const result = formatHomeData(input);
      expect(result.formattedDate).toBe('October 1, 2023');
    });
    
    it('should handle null values', () => {
      const input = {date: null};
      const result = formatHomeData(input);
      expect(result.formattedDate).toBe('Date not available');
    });
  });
  
  describe('validateInput', () => {
    it('should return true for valid email', () => {
      expect(validateInput('test@example.com', 'email')).toBe(true);
    });
    
    it('should return false for invalid email', () => {
      expect(validateInput('invalid-email', 'email')).toBe(false);
    });
  });
});
```

## Testing Best Practices

### 1. Follow AAA Pattern

```typescript
// Arrange: Setup test conditions
const mockData = {id: 1, name: 'Test'};
const mockOnSubmit = jest.fn();

// Act: Perform the action
await user.click(screen.getByRole('button'));

// Assert: Verify the outcome
expect(mockOnSubmit).toHaveBeenCalledWith(mockData);
```

### 2. Use Descriptive Test Names

```typescript
// Good
it('should display error message when API call fails')

// Avoid
it('should handle error')
```

### 3. Mock External Dependencies

```typescript
// Mock modules
jest.mock('axios');
jest.mock('@/api/client', () => ({
  fetchData: jest.fn(),
}));

// Mock browser APIs
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
});
```

### 4. Create Custom Render Utilities

```typescript
// tests/utils/test-utils.tsx
import {render, RenderOptions} from '@testing-library/react';
import {ReactElement} from 'react';
import {ThemeProvider} from '@/contexts/ThemeContext';

const AllTheProviders = ({children}: { children: React.ReactNode }) => {
  return <ThemeProvider>{children} < /ThemeProvider>;
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, {wrapper: AllTheProviders, ...options});

export * from '@testing-library/react';
export {customRender as render};
```

## Test Coverage Goals

```json
{
    "scripts": {
        "test": "jest",
        "test:watch": "jest --watch",
        "test:coverage": "jest --coverage",
        "test:pages": "jest tests/pages/ --coverage",
        "test:unit": "jest --testPathPattern='(unit|utils|hooks)'",
        "test:integration": "jest --testPathPattern='integration'"
    }
}
```

## Continuous Integration

### GitHub Actions Workflow Example

```yaml
name: Tests
on: [ push, pull_request ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
```

## Recommended Test Order Implementation

1. **Start with utilities** - Fastest to write and run
2. **Proceed to hooks** - Test business logic
3. **Test individual components** - Verify UI behavior
4. **Write integration tests** - Test complete pages
5. **Add E2E tests** (optional, using Cypress or Playwright)

## Maintenance Tips

1. Keep tests updated with component changes
2. Regularly review and remove obsolete tests
3. Use shared test utilities for common patterns
4. Document complex test scenarios
5. Run tests in pre-commit hooks

This modular approach ensures tests are organized, maintainable, and scalable as your application grows. Each page's
tests are self-contained, making it easy to locate and update tests when corresponding page code changes.