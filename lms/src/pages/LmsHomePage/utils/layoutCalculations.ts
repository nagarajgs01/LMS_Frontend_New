import {
  WIDGET_SIZES,
  WIDGET_ORDER,
  SCREEN_BREAKPOINTS
} from '../config/layout';
import {GridConstraints, GridLayoutItem, LayoutOptions, ScreenSizeInfo} from "@/pages/LmsHomePage/types";

export const getWidgetConstraints = (): Record<string, GridConstraints> => ({
  chat: {minW: 4, maxW: 4, minH: 12, maxH: 16},
  course: {minW: 4, maxW: 12, minH: 4, maxH: 10},
  assignments: {minW: 4, maxW: 8, minH: 5, maxH: 8},
  'learning-schedule': {minW: 3, maxW: 4, minH: 8, maxH: 12},
  posts: {minW: 4, maxW: 8, minH: 4, maxH: 6},
  'skill-graph': {minW: 3, maxW: 4, minH: 4, maxH: 6},
});

export const getScreenSize = (width: number): ScreenSizeInfo => {
  if (width >= SCREEN_BREAKPOINTS.LARGE) {
    return {isLarge: true, isMedium: false, isSmall: false, size: 'large'};
  }
  if (width >= SCREEN_BREAKPOINTS.MEDIUM) {
    return {isLarge: false, isMedium: true, isSmall: false, size: 'medium'};
  }
  return {isLarge: false, isMedium: false, isSmall: true, size: 'small'};
};

export const getColumns = (width: number): number => {
  if (width >= SCREEN_BREAKPOINTS.LARGE) return 12;
  if (width >= SCREEN_BREAKPOINTS.MEDIUM) return 8;
  return 4;
};

export const getWidgetSize = (
  widgetId: string,
  screenSize: ScreenSizeInfo,
  columns: number
): { w: number; h: number } => {
  const config = WIDGET_SIZES[widgetId];
  if (!config) return {w: 2, h: 2};
  
  let size: { w: number; h: number };
  
  if (screenSize.isSmall && config.small) {
    size = config.small;
  } else if (screenSize.isMedium && config.medium) {
    size = config.medium;
  } else if (screenSize.isLarge && config.large) {
    size = config.large;
  } else {
    size = config.default;
  }
  
  return {
    w: Math.min(size.w, columns),
    h: size.h,
  };
};

export const calculateLayout = ({
                                  screenSize,
                                  showSkillGraph,
                                  constraints,
                                  containerWidth,
                                }: LayoutOptions): GridLayoutItem[] => {
  const columns = getColumns(containerWidth);
  const layout: GridLayoutItem[] = [];
  
  const flowWidgets = WIDGET_ORDER.filter(
    widgetId => widgetId !== 'skill-graph' || showSkillGraph
  );
  
  if (screenSize.isSmall) {
    // 小屏幕：垂直堆叠
    let currentY = 0;
    
    flowWidgets.forEach(widgetId => {
      const config = WIDGET_SIZES[widgetId];
      const size = getWidgetSize(widgetId, screenSize, columns);
      
      layout.push({
        i: widgetId,
        x: 0,
        y: currentY,
        w: columns,
        h: size.h,
        ...config?.constraints,
        ...constraints[widgetId],
      });
      
      currentY += size.h;
    });
  } else {
    // 中/大屏幕：流式布局
    let currentY = 0;
    let currentX = 0;
    let currentRowHeight = 0;
    
    flowWidgets.forEach((widgetId, index) => {
      const config = WIDGET_SIZES[widgetId];
      const size = getWidgetSize(widgetId, screenSize, columns);
      
      // 检查是否需要换行
      if (currentX + size.w > columns) {
        currentY += currentRowHeight;
        currentX = 0;
        currentRowHeight = 0;
      }
      
      layout.push({
        i: widgetId,
        x: currentX,
        y: currentY,
        w: size.w,
        h: size.h,
        ...config?.constraints,
        ...constraints[widgetId],
      });
      
      currentX += size.w;
      currentRowHeight = Math.max(currentRowHeight, size.h);
      
      // 检查下一个widget是否需要换行
      const nextWidgetId = flowWidgets[index + 1];
      if (nextWidgetId) {
        const nextSize = getWidgetSize(nextWidgetId, screenSize, columns);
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