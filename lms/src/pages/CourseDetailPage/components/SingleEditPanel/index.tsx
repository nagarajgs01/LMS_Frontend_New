import React, {Suspense, useEffect} from "react";
import styles from "./index.module.scss";
import {ChevronLeft} from "lucide-react";
import {useCourseDetail} from "../../contexts/useCourseDetail";
import {LoadingOverlay} from "@/components/LoadingOverlay";
import {MockServiceFactory} from "../../api/mocks";
import {useSuspenseQuery} from "@tanstack/react-query";
import {AssignmentBase} from "../../types";
import {useAssignmentEditStore} from "@/pages/CourseDetailPage/store/useAssignmentEditStore";
import {AssignmentEdit} from "@/pages/CourseDetailPage/components/SingleEditPanel/AssignmentEdit";
import {AssignmentSubmit} from "@/pages/CourseDetailPage/components/SingleEditPanel/AssignmentSubmit";

interface SingleEditPanelProps {
  assignmentId?: string;
}

const serviceFactory = new MockServiceFactory();

const assignmentService = serviceFactory.getAssignmentService();
export const SingleEditPanel: React.FC<SingleEditPanelProps> = ({
                                                                  assignmentId,
                                                                }) => {
  const {setMode} = useCourseDetail();
  
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <ChevronLeft
          size={"2rem"}
          color={"gray"}
          onClick={() => setMode("edit")}
        />
      </div>
      <Suspense fallback={<LoadingOverlay/>}>
        <Container assignmentId={assignmentId}/>
      </Suspense>
    </div>
  );
}

const Container: React.FC<SingleEditPanelProps> = ({
                                                     assignmentId,
                                                   }) => {
  const {useCourseEditStore} = useCourseDetail();
  const {courseInfo, activeUnitIndex} = useCourseEditStore();
  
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
    <div className={styles.content}>
      <AssignmentSubmit/>
    </div>
  );
}