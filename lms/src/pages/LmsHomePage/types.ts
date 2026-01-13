import React from "react";

export interface ScreenSize {
  isLarge: boolean;   // ≥ 1920px
  isMedium: boolean;  // 1600px - 1919px
  isSmall: boolean;   // < 1600px
}

export interface Course {
  id: string;
  instructor: string;
  title: string;
  subtitle: string;
  avatar: string;
}

export interface GridConstraints {
  width: number;
  height: number;
}

export interface GridLayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  static?: boolean;
}

export interface WidgetConfig {
  key: string;
  ref: React.RefObject<HTMLDivElement>;
  component: React.ReactNode;
}