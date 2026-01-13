import {ScreenSize, GridLayoutItem, GridConstraints} from '../types';
import {GRID_CONFIG} from '../constants';

interface LayoutOptions {
  containerHeight: number;
  screenSize: ScreenSize;
  showSkillGraph: boolean;
  constraints: Record<string, GridConstraints>;
}

export const calculateLayout = ({
                                  containerHeight,
                                  screenSize,
                                  showSkillGraph,
                                  constraints,
                                }: LayoutOptions): GridLayoutItem[] => {
  const {ROW_HEIGHT} = GRID_CONFIG;
  
  const calculateTotalRows = (): number => {
    if (!containerHeight) return 21;
    const calculated = containerHeight / ROW_HEIGHT;
    return Math.round(calculated * 2) / 2;
  };
  
  const totalRows = calculateTotalRows();
  const totalRowsMultiplier = totalRows / 12;
  
  // Helper function to get responsive widget widths
  const getResponsiveWidth = (
    smallWidth: number,
    mediumWidth: number,
    largeWidth: number
  ): number => {
    if (screenSize.isSmall) return smallWidth;
    if (screenSize.isMedium) return mediumWidth;
    return largeWidth;
  };
  
  // Skill graph positioning
  const getSkillGraphPosition = () => {
    if (screenSize.isMedium) return {x: 11, y: 0};
    return {x: 9, y: 14.5};
  };
  
  const skillGraphPos = getSkillGraphPosition();
  
  const baseLayout: GridLayoutItem[] = [
    {
      i: 'chat',
      x: 0,
      y: 0,
      w: 4,
      h: totalRowsMultiplier * 7,
      ...constraints.chat,
      static: true,
    },
    {
      i: 'assignments',
      x: 4,
      y: 6,
      w: getResponsiveWidth(4.5, 5, 5),
      h: totalRowsMultiplier * 2.5,
      ...constraints.assignments,
    },
    {
      i: 'course1',
      x: 4,
      y: 0,
      w: getResponsiveWidth(4.5, 8, 8),
      h: totalRowsMultiplier * 2,
      minH: 20,
    },
    {
      i: 'learning-schedule',
      x: 9,
      y: 0,
      w: getResponsiveWidth(3.5, 3, 3),
      h: totalRowsMultiplier * 5,
      ...constraints['learning-schedule'],
    },
    {
      i: 'posts',
      x: 4,
      y: 11,
      w: getResponsiveWidth(4.5, 5, 5),
      h: totalRowsMultiplier * getResponsiveWidth(2.5, 2.5, 2),
      ...constraints.posts,
    },
  ];
  
  if (showSkillGraph) {
    baseLayout.push({
      i: 'skill-graph',
      x: skillGraphPos.x,
      y: skillGraphPos.y,
      w: 3.5,
      h: totalRowsMultiplier * 2,
      ...constraints['skill-graph'],
    });
  }
  
  return baseLayout;
};