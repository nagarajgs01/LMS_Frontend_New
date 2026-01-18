import React, {Suspense} from 'react';
import styles from './index.module.scss';
import {CoursePageModeProvider} from "./contexts/useCourseDetail";
import PageHeader from "./components/PageHeader";
import {PageBody} from "./components/PageBody";
import {LoadingOverlay} from "@/components/LoadingOverlay";
import {useCourseEdit} from "@/pages/CourseDetailPage/hooks/useCourseEdit";

const CourseDetailPage: React.FC = () => {
  return (
    <CoursePageModeProvider>
      <Suspense fallback={<LoadingOverlay/>}>
        <Container/>
      </Suspense>
    </CoursePageModeProvider>
  );
};

const Container: React.FC = () => {
  useCourseEdit();
  return (
    <div className={styles.container}>
      <PageHeader/>
      <PageBody/>
    </div>
  );
}

export default CourseDetailPage;