import {render, screen} from '@testing-library/react';
import {Dashboard} from '@/pages/LmsHomePage/components/Dashboard';
import '@testing-library/jest-dom';

// Mock dependencies
jest.mock('react-grid-layout/css/styles.css', () => ({}));
jest.mock('react-resizable/css/styles.css', () => ({}));
jest.mock('react-grid-layout', () => ({
  __esModule: true,
  default: ({children, layout, width, gridConfig, style}) => (
    <div data-testid="react-grid-layout" style={style}>
      <h2>React Grid Layout</h2>
      <div data-testid="layout-info">
        Layout: {JSON.stringify(layout)}, Width: {width}, Columns: {gridConfig.cols}
      </div>
      {children}
    </div>
  ),
  verticalCompactor: jest.fn()
}));

jest.mock('@/pages/LmsHomePage/components/WidgetWrapper', () => ({
  __esModule: true,
  default: ({children}) => (
    <div data-testid="widget-wrapper">
      <h3>Widget Wrapper</h3>
      {children}
    </div>
  )
}));

describe('Dashboard Component', () => {
  const defaultProps = {
    layout: [
      {i: 'chat', x: 0, y: 0, w: 4, h: 6},
      {i: 'assignments', x: 4, y: 0, w: 4, h: 6}
    ],
    width: 1200,
    columns: 12,
    mounted: true,
    widgetConfigs: [
      {
        key: 'chat',
        component: <div data-testid="chat-component">Chat Component</div>,
        ref: {current: null}
      },
      {
        key: 'assignments',
        component: <div data-testid="assignments-component">Assignments Component</div>,
        ref: {current: null}
      }
    ],
    containerRef: {current: null}
  };
  
  it('should render with provided layout and widgets', () => {
    render(<Dashboard {...defaultProps} />);
    
    // Verify grid layout is rendered
    expect(screen.getByTestId('react-grid-layout')).toBeInTheDocument();
    
    // Verify widget wrapper is rendered for each widget
    expect(screen.getAllByTestId('widget-wrapper')).toHaveLength(2);
    
    // Verify components are rendered inside wrappers
    expect(screen.getByTestId('chat-component')).toBeInTheDocument();
    expect(screen.getByTestId('assignments-component')).toBeInTheDocument();
  });
  
  it('should not render when not mounted', () => {
    const {container} = render(<Dashboard {...defaultProps} mounted={false}/>);
    
    // Verify nothing is rendered
    expect(container.firstChild).toBeNull();
  });
  
  it('should render with correct layout information', () => {
    render(<Dashboard {...defaultProps} />);
    
    // Verify layout information is displayed
    expect(screen.getByTestId('layout-info')).toHaveTextContent('Layout:');
    expect(screen.getByTestId('layout-info')).toHaveTextContent('Width: 1200');
    expect(screen.getByTestId('layout-info')).toHaveTextContent('Columns: 12');
  });
});