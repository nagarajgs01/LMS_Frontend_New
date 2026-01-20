import React, {Suspense} from 'react';
import styles from './index.module.scss';
import {CourseWorkspaceProvider, useCourseWorkspace, UserRole} from "./contexts/useCourseWorkspace";
import {PageHeader} from "./components/PageHeader";
import {PageBody} from "./components/PageBody";
import {LoadingOverlay} from "@/components/LoadingOverlay";
import {useCourseEdit} from "./hooks/useCourseEdit";
import {useAuth} from "@/contexts/AuthContext";

const CourseWorkspacePage: React.FC = () => {
  const {user} = useAuth();
  const role: UserRole = React.useMemo(() => {
    return user?.level === "STUDENT" ? "student" : "teacher";
  }, [user])
  return (
    <CourseWorkspaceProvider role={role}>
      <Suspense fallback={<LoadingOverlay/>}>
        <Container/>
      </Suspense>
    </CourseWorkspaceProvider>
  );
};

const Container: React.FC = () => {
  useCourseEdit();
  const {mode} = useCourseWorkspace();
  return (
    <div className={styles.container}>
      {mode !== "singleEdit" && <PageHeader/>}
      <PageBody/>
    </div>
  );
}

export default CourseWorkspacePage;