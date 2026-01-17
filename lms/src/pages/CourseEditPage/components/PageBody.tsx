import React, {useMemo} from "react";
import styles from "./PageBody.module.scss";
import {useCourseEditStore} from "../store/useCourseEditStore";
import CourseUnitsManager from "./CourseUnitsManager";
import {CourseInfoPanel} from "./CourseInfoPanel";
import {CourseUnitPanel} from "./CourseUnitPanel";
import {useCoursePageMode} from "../contexts/CoursePageModeContext";
import {SingleEditPanel} from "./SingleEditPanel";

export const PageBody: React.FC = () => {
  const {activeUnitIndex} = useCourseEditStore();
  const {mode} = useCoursePageMode();
  
  const hideSidebar = useMemo(() => mode === "singleEdit", [mode]);
  
  return (
    <div className={`${styles.contentArea} ${hideSidebar ? styles.withHiddenSidebar : ''}`}>
      <div className={`${styles.sidebar} ${hideSidebar ? styles.hidden : ''}`}>
        <CourseUnitsManager/>
      </div>
      
      <div className={styles.rightColumn}>
        <div className={`${styles.panelContainer} ${hideSidebar ? styles.withHiddenSidebar : ''}`}>
          <div className={`${styles.panel} ${hideSidebar ? styles.hidden : styles.visible}`}>
            {
              activeUnitIndex === null ?
                <CourseInfoPanel/> :
                <CourseUnitPanel/>
            }
          </div>
          
          <div className={`${styles.panel} ${hideSidebar ? styles.visible : styles.hidden}`}>
            <SingleEditPanel/>
          </div>
        </div>
      </div>
    </div>
  );
};