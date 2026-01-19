import React, {useEffect} from "react";
import {useCourseWorkspace} from "../../contexts/useCourseWorkspace";
import {MockServiceFactory} from "../../api/mocks";
import {useSuspenseQuery} from "@tanstack/react-query";
import {AssignmentBase} from "../../types";
import {useAssignmentEditStore} from "../../store/useAssignmentEditStore";
import {AssignmentReview} from "./AssignmentReview";

interface SingleEditPanelProps {
  assignmentId?: string;
}

const serviceFactory = new MockServiceFactory();

const assignmentService = serviceFactory.getAssignmentService();

export const DetailWorkspace: React.FC<SingleEditPanelProps> = () => {
  
  const {useCourseWorkspaceStore} = useCourseWorkspace();
  const {courseInfo, activeUnitIndex} = useCourseWorkspaceStore();
  
  const {loadAssignment} = useAssignmentEditStore();
  
  const {data} = useSuspenseQuery<AssignmentBase>({
    queryKey: ['assignment-base', assignmentId],
    queryFn: async () => {
      if (assignmentId === undefined) return null;
      return await assignmentService.getAssignmentForEdit({
        courseCode: courseInfo.courseCode,
        courseUnitId: courseInfo.courseUnits[activeUnitIndex].id,
        assignmentId,
      })
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  useEffect(() => {
    if (data !== null && data !== undefined) loadAssignment(data);
  }, [data, loadAssignment]);
  
  return (
    <AssignmentReview/>
  );
}