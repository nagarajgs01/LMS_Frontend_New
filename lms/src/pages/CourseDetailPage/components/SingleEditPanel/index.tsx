import React from "react";
import styles from "./index.module.scss";
import {ChevronLeft} from "lucide-react";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";
import {AssignmentEdit} from "./AssignmentEdit";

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
        <AssignmentEdit/>
      </div>
    </div>
  );
}