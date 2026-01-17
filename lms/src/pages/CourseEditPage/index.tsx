import React, {Suspense} from 'react';
import styles from './index.module.scss';
import AssignmentEditModal from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {CoursePageModeProvider} from "@/pages/CourseEditPage/contexts/CoursePageModeContext";
import PageHeader from "@/pages/CourseEditPage/components/PageHeader";
import {PageBody} from "@/pages/CourseEditPage/components/PageBody";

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
          <PageBody/>
          <AssignmentEditModal/>
        </div>
      </Suspense>
    </CoursePageModeProvider>
  );
};

export default CourseEditPage;