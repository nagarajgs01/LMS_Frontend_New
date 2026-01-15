import { create } from 'zustand';

interface Assignment {
  weekLabel?: string;
  id: string;
  title: string;
  criteria: string;
  type: string;
  dueTime: string | null;
  courseContentId: string | null;
  contents: any[];
  status: string;
  unitIndex?: number;
}

export interface CourseUnit {
  id?: string;
  name: string;
  title: string;
  description: string;
  contents: any[];
  assignments: Assignment[];
  status: string;
  orderIndex?: number;
}

interface CourseUnitsStore {
  units: CourseUnit[];
  activeIndex: number | null;
  
  setUnits: (units: CourseUnit[]) => void;
  setActiveIndex: (index: number | null) => void;
  
  addUnit: (unit?: Partial<CourseUnit>) => void;
  updateUnit: (index: number, updates: Partial<CourseUnit>) => void;
  markUnitAsDeleted: (index: number) => void;
  
  updateUnitContent: (unitIndex: number, contentIndex: number, content: any) => void;
  addUnitContent: (unitIndex: number, content: any) => void;
  
  updateUnitAssignment: (unitIndex: number, assignmentIndex: number, assignment: Partial<Assignment>) => void;
  addUnitAssignment: (unitIndex: number, assignment: Assignment) => void;
}

const DEFAULT_UNIT: CourseUnit = {
  name: `WEEK 1`,
  title: '',
  description: '',
  contents: [],
  assignments: [],
  status: 'N'
};

export const useCourseUnitsStore = create<CourseUnitsStore>((set, get) => ({
  units: [{ ...DEFAULT_UNIT }],
  activeIndex: null,
  
  setUnits: (units) => set({ units }),
  
  setActiveIndex: (activeIndex) => set({ activeIndex }),
  
  addUnit: (unit = {}) => {
    const { units } = get();
    const nextIndex = units.length;
    
    const newUnit: CourseUnit = {
      ...DEFAULT_UNIT,
      name: `WEEK ${nextIndex + 1}`,
      ...unit,
      orderIndex: nextIndex
    };
    
    set({
      units: [...units, newUnit],
      activeIndex: nextIndex
    });
  },
  
  updateUnit: (index, updates) => {
    const { units } = get();
    
    if (index < 0 || index >= units.length) return;
    
    const newUnits = [...units];
    newUnits[index] = {
      ...newUnits[index],
      ...updates
    };
    
    set({ units: newUnits });
  },
  
  updateUnitContent: (unitIndex, contentIndex, content) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (!unit.contents) {
      unit.contents = [content];
    } else if (contentIndex >= 0 && contentIndex < unit.contents.length) {
      unit.contents[contentIndex] = content;
    } else {
      unit.contents.push(content);
    }
    
    set({ units: newUnits });
  },
  
  addUnitContent: (unitIndex, content) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (!unit.contents) {
      unit.contents = [];
    }
    
    unit.contents.push(content);
    set({ units: newUnits });
  },
  
  updateUnitAssignment: (unitIndex, assignmentIndex, assignment) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (!unit.assignments) {
      unit.assignments = [assignment as Assignment];
    } else if (assignmentIndex >= 0 && assignmentIndex < unit.assignments.length) {
      unit.assignments[assignmentIndex] = {
        ...unit.assignments[assignmentIndex],
        ...assignment
      };
    } else {
      unit.assignments.push(assignment as Assignment);
    }
    
    set({ units: newUnits });
  },
  
  addUnitAssignment: (unitIndex, assignment) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (!unit.assignments) {
      unit.assignments = [];
    }
    
    unit.assignments.push(assignment);
    set({ units: newUnits });
  },
  
  markUnitAsDeleted: (index) => {
    const { units } = get();
    
    if (index < 0 || index >= units.length) return;
    
    const newUnits = [...units];
    newUnits[index] = {
      ...newUnits[index],
      status: 'D'
    };
    
    set({ units: newUnits });
  }
}));