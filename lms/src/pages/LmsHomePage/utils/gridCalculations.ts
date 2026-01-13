import {GridConstraints} from '../types';
import {GRID_CONFIG, WIDGET_CONSTRAINTS} from '../constants';

export const calculateGridConstraints = (
  desiredMinWidthPx: number,
  desiredMinHeightPx: number,
  gridLayoutWidth: number,
  cols: number = GRID_CONFIG.COLS,
  rowHeight: number = GRID_CONFIG.ROW_HEIGHT,
  marginX: number = GRID_CONFIG.MARGIN_X
): GridConstraints => {
  if (!gridLayoutWidth) {
    return {minW: 1, minH: 1};
  }
  
  const totalMarginX = marginX * (cols - 1);
  const columnWidth = (gridLayoutWidth - totalMarginX) / cols;
  
  return {
    minW: Math.ceil(desiredMinWidthPx / columnWidth),
    minH: Math.ceil(desiredMinHeightPx / rowHeight),
  };
};

export const getWidgetConstraints = (
  gridWidth: number
): Record<string, GridConstraints> => {
  const {
    CHAT,
    ASSIGNMENTS,
    COURSE,
    LEARNING_SCHEDULE,
    POSTS,
    SKILL_GRAPH,
  } = WIDGET_CONSTRAINTS;
  
  return {
    chat: calculateGridConstraints(
      CHAT.minWidth,
      CHAT.minHeight,
      gridWidth
    ),
    assignments: calculateGridConstraints(
      ASSIGNMENTS.minWidth,
      ASSIGNMENTS.minHeight,
      gridWidth
    ),
    course1: calculateGridConstraints(
      COURSE.minWidth,
      COURSE.minHeight,
      gridWidth
    ),
    'learning-schedule': calculateGridConstraints(
      LEARNING_SCHEDULE.minWidth,
      LEARNING_SCHEDULE.minHeight,
      gridWidth
    ),
    posts: calculateGridConstraints(
      POSTS.minWidth,
      POSTS.minHeight,
      gridWidth
    ),
    'skill-graph': calculateGridConstraints(
      SKILL_GRAPH.minWidth,
      SKILL_GRAPH.minHeight,
      gridWidth
    ),
  };
};