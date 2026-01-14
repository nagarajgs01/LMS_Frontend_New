import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import LMSHome from '@/pages/LmsHomePage';
import '@testing-library/jest-dom';

// Mock dependencies
jest.mock('@/pages/LmsHomePage/hooks/useWidgetLayout', () => ({
  useWidgetLayout: () => ({
    containerRef: {current: null},
    width: 1200,
    mounted: true,
    widgetConfigs: [],
    layout: [],
    columns: 12,
    screenSize: {
      isLarge: true,
      isMedium: false,
      isSmall: false,
      size: 'large'
    }
  })
}));

jest.mock('@/sections/Notification/index.jsx', () => ({
  __esModule: true,
  default: ({selectedChatSection, setSelectedChatSection}) => (
    <div data-testid="announcement-manager">
      <h2>Announcement Manager</h2>
      <button
        data-testid="chat-section-button"
        onClick={() => setSelectedChatSection('ai')}
      >
        {selectedChatSection}
      </button>
    </div>
  )
}));

describe('LMSHome Page - Integration Tests', () => {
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
        <LMSHome/>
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
    expect(screen.getByTestId('announcement-manager')).toBeInTheDocument();
  });
  
  it('should handle chat section selection', async () => {
    const user = userEvent.setup();
    renderHomePage();
    
    // Test chat section selection
    await user.click(screen.getByTestId('chat-section-button'));
    await waitFor(() => {
      expect(screen.getByTestId('chat-section-button')).toHaveTextContent('ai');
    });
  });
});