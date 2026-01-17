import React, {Suspense} from 'react';
import {useCourseEditStore} from './store/useCourseEditStore';
import styles from './styles.module.scss';
import CourseUnitManager from "./components/CourseUnitManager";
import {CourseInfoEditor} from "@/pages/CourseEditPage/components/CourseInfoEditor";
import CourseUnitEditor from "@/pages/CourseEditPage/components/CourseUnitEditor";
import AssignmentEditModal from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {CoursePageModeProvider} from "@/pages/CourseEditPage/contexts/CoursePageModeContext";
import PageHeader from "@/pages/CourseEditPage/components/PageHeader";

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
            <CourseUnitManager/>
            <div className={styles.rightColumn}>
              {activeUnitIndex === null ? <CourseInfoEditor/> : <CourseUnitEditor/>}
            </div>
          </div>
          
          <AssignmentEditModal/>
        </div>
      </Suspense>
    </CoursePageModeProvider>
  );
};

export default CourseEditPage;