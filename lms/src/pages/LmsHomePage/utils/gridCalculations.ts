import {GridConstraints} from '../types';
import {GRID_CONFIG, WIDGET_CONSTRAINTS} from '../constants';

export const calculateGridMinimalSize = (
  desiredMinWidthPx: number,
  desiredMinHeightPx: number,
  gridLayoutWidth: number,
  cols: number = GRID_CONFIG.COLS,
  rowHeight: number = GRID_CONFIG.ROW_HEIGHT
): GridConstraints => {
  const columnWidth = gridLayoutWidth / cols;
  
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
    'chat': calculateGridMinimalSize(
      CHAT.minWidth,
      CHAT.minHeight,
      gridWidth
    ),
    'assignments': calculateGridMinimalSize(
      ASSIGNMENTS.minWidth,
      ASSIGNMENTS.minHeight,
      gridWidth
    ),
    'course': calculateGridMinimalSize(
      COURSE.minWidth,
      COURSE.minHeight,
      gridWidth
    ),
    'learning-schedule': calculateGridMinimalSize(
      LEARNING_SCHEDULE.minWidth,
      LEARNING_SCHEDULE.minHeight,
      gridWidth
    ),
    'posts': calculateGridMinimalSize(
      POSTS.minWidth,
      POSTS.minHeight,
      gridWidth
    ),
    'skill-graph': calculateGridMinimalSize(
      SKILL_GRAPH.minWidth,
      SKILL_GRAPH.minHeight,
      gridWidth
    ),
  };
};