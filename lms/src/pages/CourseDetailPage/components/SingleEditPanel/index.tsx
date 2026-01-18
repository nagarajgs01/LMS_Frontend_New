import React from "react";
import styles from "./index.module.scss";
import {ChevronLeft} from "lucide-react";
import {useCourseDetail} from "../../contexts/useCourseDetail";

export const SingleEditPanel: React.FC = () => {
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
      <div className={styles.content}>
      </div>
    </div>
  );
}