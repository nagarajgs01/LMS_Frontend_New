import {WidgetSizeConfig} from "@/pages/LmsHomePage/types";

export const SCREEN_BREAKPOINTS = {
  SMALL: 540,
  MEDIUM: 720,
  LARGE: 960,
} as const;
export const WIDGET_SIZES: Record<string, WidgetSizeConfig> = {
  chat: {
    default: { w: 4, h: 14 },
    small: { w: 4, h: 16 },
    medium: { w: 4, h: 14 },
    large: { w: 4, h: 14 },
  },
  course: {
    default: { w: 8, h: 8 },
    small: { w: 4, h: 4 },
    medium: { w: 8, h: 4 },
    large: { w: 8, h: 8 },
  },
  assignments: {
    default: { w: 5, h: 5 },
    small: { w: 4, h: 5 },
    medium: { w: 5, h: 5 },
    large: { w: 5, h: 5 },
  },
  'learning-schedule': {
    default: { w: 3, h: 10 },
    small: { w: 4, h: 8 },
    medium: { w: 3, h: 10 },
    large: { w: 3, h: 10 },
  },
  posts: {
    default: { w: 5, h: 4 },
    small: { w: 4, h: 5 },
    medium: { w: 5, h: 4 },
    large: { w: 5, h: 4 },
  },
  'skill-graph': {
    default: { w: 3, h: 4 },
    small: { w: 4, h: 4 },
    medium: { w: 3, h: 4 },
    large: { w: 3, h: 4 },
  },
} as const;

export const WIDGET_ORDER = [
  'chat',
  'course',
  'assignments',
  'learning-schedule',
  'posts',
  'skill-graph',
] as const;