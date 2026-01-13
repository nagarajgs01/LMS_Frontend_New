import {ScreenSize, GridLayoutItem, GridConstraints} from '../types';

interface LayoutOptions {
  screenSize: ScreenSize;
  showSkillGraph: boolean;
  constraints: Record<string, GridConstraints>;
  containerWidth?: number;
}

export const calculateLayout = ({
                                  screenSize,
                                  showSkillGraph,
                                  constraints,
                                  containerWidth,
                                }: LayoutOptions): GridLayoutItem[] => {
  const ROW_HEIGHT = 30;
  
  let gridConfig: { columns: number; columnWidth: number; rowHeight: number; };
  
  if (screenSize.isSmall) {
    gridConfig = {
      columns: 4,
      columnWidth: containerWidth / 4,
      rowHeight: ROW_HEIGHT,
    };
  } else if (screenSize.isMedium) {
    gridConfig = {
      columns: 8,
      columnWidth: containerWidth / 8,
      rowHeight: ROW_HEIGHT,
    };
  } else {
    gridConfig = {
      columns: 12,
      columnWidth: containerWidth / 12,
      rowHeight: ROW_HEIGHT,
    };
  }
  
  const columns = gridConfig.columns;
  
  const widgetConfigs: Record<string, {
    default: { w: number; h: number };
    small?: { w: number; h: number };
    medium?: { w: number; h: number };
    large?: { w: number; h: number };
    constraints?: GridConstraints;
    position?: 'fixed' | 'flow';
  }> = {
    'chat': {
      default: { w: 4, h: 14 },
      constraints: constraints.chat,
      position: 'fixed',
    },
    'course': {
      default: { w: 8, h: 8 },
      small: { w: 4, h: 4 },
      medium: { w: 8, h: 4 },
      constraints: constraints.course,
    },
    'assignments': {
      default: { w: 5, h: 5 },
      small: { w: 4, h: 5 },
      medium: { w: 5, h: 5 },
      constraints: constraints.assignments,
    },
    'learning-schedule': {
      default: { w: 3, h: 10 },
      small: { w: 4, h: 8 },
      medium: { w: 3, h: 10 },
      constraints: constraints['learning-schedule'],
    },
    'posts': {
      default: { w: 5, h: 4 },
      small: { w: 4, h: 5 },
      medium: { w: 5, h: 4 },
      constraints: constraints.posts,
    },
    'skill-graph': {
      default: { w: 3, h: 4 },
      small: { w: 4, h: 4 },
      medium: { w: 3, h: 4 },
      constraints: constraints['skill-graph'],
    },
  };
  
  const getWidgetSize = (id: string) => {
    const config = widgetConfigs[id];
    if (!config) return { w: 2, h: 2 };
    
    let size: { w: any; h: any; };
    if (screenSize.isSmall && config.small) {
      size = config.small;
    } else if (screenSize.isMedium && config.medium) {
      size = config.medium;
    } else if (config.large) {
      size = config.large;
    } else {
      size = config.default;
    }
    
    return {
      w: Math.min(size.w, columns),
      h: size.h,
    };
  };
  
  const layout: GridLayoutItem[] = [];
  
  const flowWidgets = ['chat', 'course', 'assignments', 'learning-schedule', 'posts',
    ...(showSkillGraph ? ['skill-graph'] : [])];
  
  let currentY = 0;
  let currentRowHeight = 0;
  let currentX = 0;
  
  if (screenSize.isSmall) {
    flowWidgets.forEach((id, index) => {
      const config = widgetConfigs[id];
      const size = getWidgetSize(id);
      
      layout.push({
        i: id,
        x: 0,
        y: currentY,
        w: columns,
        h: size.h,
        ...config?.constraints,
      });
      
      currentY += size.h;
    });
  } else {
    flowWidgets.forEach((id) => {
      const config = widgetConfigs[id];
      const size = getWidgetSize(id);
      
      if (currentX + size.w > columns) {
        currentY += currentRowHeight;
        currentX = 0;
        currentRowHeight = 0;
      }
      
      layout.push({
        i: id,
        x: currentX,
        y: currentY,
        w: size.w,
        h: size.h,
        ...config?.constraints,
      });
      
      currentX += size.w;
      currentRowHeight = Math.max(currentRowHeight, size.h);
      
      const nextIndex = flowWidgets.indexOf(id) + 1;
      if (nextIndex < flowWidgets.length) {
        const nextId = flowWidgets[nextIndex];
        const nextSize = getWidgetSize(nextId);
        if (currentX + nextSize.w > columns) {
          currentY += currentRowHeight;
          currentX = 0;
          currentRowHeight = 0;
        }
      }
    });
  }
  
  return layout;
};