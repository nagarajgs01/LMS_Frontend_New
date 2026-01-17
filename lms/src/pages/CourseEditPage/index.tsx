import React, {Suspense} from 'react';
import {useCourseEditStore} from './store/useCourseEditStore';
import styles from './styles.module.scss';
import CourseUnitManager from "./components/CourseUnitManager";
import {CourseInfoEditor} from "@/pages/CourseEditPage/components/CourseInfoEditor";
import CourseUnitEditor from "@/pages/CourseEditPage/components/CourseUnitEditor";
import AssignmentEditModal from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {CoursePageModeProvider, useCoursePageMode} from "@/pages/CourseEditPage/contexts/CoursePageModeContext";
import PageHeader from "@/pages/CourseEditPage/components/PageHeader";
import {CourseInfoDisplay} from "@/pages/CourseEditPage/components/CourseInfoDisplay";

const CourseEditPage: React.FC = () => {
  return (
    <CoursePageModeProvider>
      <Suspense fallback={
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingSpinner}/>
        </div>
      }>
        <div className={styles.container}>
          <PageHeader/>
          <ContentArea/>
          <AssignmentEditModal/>
        </div>
      </Suspense>
    </CoursePageModeProvider>
  );
};

const ContentArea: React.FC = () => {
  const {activeUnitIndex} = useCourseEditStore();
  const {mode} = useCoursePageMode();
  
  return (
    <div className={styles.contentArea}>
      <CourseUnitManager/>
      <div className={styles.rightColumn}>
        {activeUnitIndex === null ?
          (mode === "edit" ? <CourseInfoEditor/> : <CourseInfoDisplay/>) :
          <CourseUnitEditor/>}
      </div>
    </div>
  );
};

export default CourseEditPage;