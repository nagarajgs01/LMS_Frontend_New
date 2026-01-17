import React, {Suspense} from 'react';
import {useCourseEditStore} from './store/useCourseEditStore';
import styles from './index.module.scss';
import CourseUnitsManager from "./components/CourseUnitsManager";
import AssignmentEditModal from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {CoursePageModeProvider} from "@/pages/CourseEditPage/contexts/CoursePageModeContext";
import PageHeader from "@/pages/CourseEditPage/components/PageHeader";
import {CourseInfoPanel} from "@/pages/CourseEditPage/components/CourseInfoPanel";
import {CourseUnitPanel} from "@/pages/CourseEditPage/components/CourseUnitPanel";

const CourseEditPage: React.FC = () => {
  const {activeUnitIndex} = useCourseEditStore();
  return (
    <CoursePageModeProvider>
      <Suspense fallback={
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingSpinner}/>
        </div>
      }>
        <div className={styles.container}>
          <PageHeader/>
          
          <div className={styles.contentArea}>
            <CourseUnitsManager/>
            <div className={styles.rightColumn}>
              {activeUnitIndex === null ?
                <CourseInfoPanel/> :
                <CourseUnitPanel/>}
            </div>
          </div>
          
          <AssignmentEditModal/>
        </div>
      </Suspense>
    </CoursePageModeProvider>
  );
};

export default CourseEditPage;