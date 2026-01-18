import {AssignmentThumbnail} from "@/pages/CourseDetailPage/types";
import {useState} from "react";
import {useCourseDetail} from "@/pages/CourseDetailPage/contexts/useCourseDetail";

export const useAssignmentEdit = (assignment: AssignmentThumbnail) => {
  const [currentAssignment, setCurrentAssignment] = useState<AssignmentThumbnail>(assignment);
  const {useCourseEditStore} = useCourseDetail();
  const {updateAssignment: save} = useCourseEditStore();
  
  const updateAssignment = (update: Partial<Omit<AssignmentThumbnail, 'id' | 'unitId'>>) => {
    setCurrentAssignment({...currentAssignment, ...update})
  }
  
  const saveAssignment = () => {
    save(assignment.index, currentAssignment).then();
  }
  
  return {
    currentAssignment,
    updateAssignment,
    saveAssignment,
  }
}