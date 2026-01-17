import React, {Suspense} from 'react';
import styles from './index.module.scss';
import {CoursePageModeProvider} from "./contexts/CoursePageModeContext";
import PageHeader from "./components/PageHeader";
import {PageBody} from "./components/PageBody";

const CourseDetailPage: React.FC = () => {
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
        </div>
      </Suspense>
    </CoursePageModeProvider>
  );
};

export default CourseDetailPage;