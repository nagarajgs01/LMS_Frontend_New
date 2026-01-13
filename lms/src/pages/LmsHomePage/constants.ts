export const GRID_CONFIG = {
  COLS: 12,
  ROW_HEIGHT: 30,
  MARGIN_X: 10,
  MARGIN_Y: 20,
} as const;

export const SCREEN_BREAKPOINTS = {
  LARGE: 1920,
  MEDIUM: 1600,
} as const;

export const WIDGET_CONSTRAINTS = {
  CHAT: {minWidth: 150, minHeight: 240},
  ASSIGNMENTS: {minWidth: 500, minHeight: 200},
  COURSE: {minWidth: 210, minHeight: 100},
  LEARNING_SCHEDULE: {minWidth: 300, minHeight: 350},
  POSTS: {minWidth: 300, minHeight: 200},
  SKILL_GRAPH: {minWidth: 300, minHeight: 150},
} as const;