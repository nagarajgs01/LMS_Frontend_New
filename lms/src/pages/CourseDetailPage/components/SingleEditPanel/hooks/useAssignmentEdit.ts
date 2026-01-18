import {AssignmentThumbnail} from "@/pages/CourseDetailPage/types";
import {useState} from "react";
import {useCourseEditStore} from "@/pages/CourseDetailPage/store/useCourseEditStore";

export const useAssignmentEdit = (assignment: AssignmentThumbnail) => {
  const [currentAssignment, setCurrentAssignment] = useState<AssignmentThumbnail>(assignment);
  const {updateAssignment: save} = useCourseEditStore();
  
  const updateAssignment = (update: Partial<Omit<AssignmentThumbnail, 'id' | 'unitId'>>) => {
    setCurrentAssignment({...currentAssignment, ...update})
  }
  
  const saveAssignment = () => {
    save(currentAssignment);
  }
  
  return {
    currentAssignment,
    updateAssignment,
    saveAssignment,
  }
}