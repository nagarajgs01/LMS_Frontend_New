import {create} from "zustand/react";
import {Assignment, CourseUnit} from "@/pages/CourseEditPage/types";

interface CourseUnitsStore {
  units: CourseUnit[];
  activeUnitIndex: number | null;
  
  setUnits: (units: CourseUnit[]) => void;
  setActiveUnitIndex: (index: number | null) => void;
  
  addUnit: (unit?: Partial<CourseUnit>) => void;
  updateUnit: (unitIndex: number, updates: Partial<CourseUnit>) => void;
  removeUnit: (unitIndex: number) => void;
  
  updateUnitContent: (unitIndex: number, contentIndex: number, content: any) => void;
  addUnitContent: (unitIndex: number, content: any) => void;
  removeUnitContent: (unitIndex: number, contentIndex: number) => void;
  
  updateAssignment: (unitIndex: number, assignmentIndex: number, assignment: Partial<Assignment>) => void;
  addAssignment: (unitIndex: number, assignment: Assignment) => void;
  removeAssignment: (unitIndex: number, assignmentIndex: number) => void;
}

const DEFAULT_UNIT: CourseUnit = {
  name: `WEEK 1`,
  title: '',
  description: '',
  contents: [],
  assignments: [],
};

export const useCourseUnitsStore = create<CourseUnitsStore>((set, get) => ({
  units: [{ ...DEFAULT_UNIT }],
  activeUnitIndex: null,
  
  setUnits: (units) => set({ units }),
  
  setActiveUnitIndex: (activeUnitIndex) => set({ activeUnitIndex }),
  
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
      activeUnitIndex: nextIndex
    });
  },
  
  updateUnit: (unitIndex, updates) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    newUnits[unitIndex] = {
      ...newUnits[unitIndex],
      ...updates
    };
    
    set({ units: newUnits });
  },
  
  removeUnit: (unitIndex) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = units.filter((_, index) => index !== unitIndex);
    
    const updatedUnits = newUnits.map((unit, index) => ({
      ...unit,
      orderIndex: index
    }));
    
    set({
      units: updatedUnits,
      activeUnitIndex: null
    });
  },
  
  updateUnitContent: (unitIndex, contentIndex, content) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (contentIndex >= 0 && contentIndex < unit.contents.length) {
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
    newUnits[unitIndex].contents.push(content);
    
    set({ units: newUnits });
  },
  
  removeUnitContent: (unitIndex, contentIndex) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (contentIndex >= 0 && contentIndex < unit.contents.length) {
      unit.contents.splice(contentIndex, 1);
      set({ units: newUnits });
    }
  },
  
  updateAssignment: (unitIndex, assignmentIndex, assignment) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (assignmentIndex >= 0 && assignmentIndex < unit.assignments.length) {
      unit.assignments[assignmentIndex] = {
        ...unit.assignments[assignmentIndex],
        ...assignment
      };
    } else {
      unit.assignments.push(assignment as Assignment);
    }
    
    set({ units: newUnits });
  },
  
  addAssignment: (unitIndex, assignment) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    newUnits[unitIndex].assignments.push(assignment);
    
    set({ units: newUnits });
  },
  
  removeAssignment: (unitIndex, assignmentIndex) => {
    const { units } = get();
    
    if (unitIndex < 0 || unitIndex >= units.length) return;
    
    const newUnits = [...units];
    const unit = newUnits[unitIndex];
    
    if (assignmentIndex >= 0 && assignmentIndex < unit.assignments.length) {
      unit.assignments.splice(assignmentIndex, 1);
      set({ units: newUnits });
    }
  }
}));