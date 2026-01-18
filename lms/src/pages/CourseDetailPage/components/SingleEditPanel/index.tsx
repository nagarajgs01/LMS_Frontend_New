import React from "react";
import styles from "./index.module.scss";
import {ChevronLeft} from "lucide-react";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";
import {AssignmentEdit} from "./AssignmentEdit";
import {useCourseEditStore} from "@/pages/CourseDetailPage/store/useCourseEditStore";
import {DEFAULT_ASSIGNMENT_THUMBNAIL} from "@/pages/CourseDetailPage/constants";
import {v4} from "uuid";

export const SingleEditPanel: React.FC = () => {
  const {setMode} = useCoursePageMode();
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <ChevronLeft
          size={"2rem"}
          color={"gray"}
          onClick={() => setMode("edit")}
        />
      </div>
      <div className={styles.content}>
        <AssignmentEdit assignment={{...DEFAULT_ASSIGNMENT_THUMBNAIL, id: v4(), unitId: v4()}}/>
      </div>
    </div>
  );
}