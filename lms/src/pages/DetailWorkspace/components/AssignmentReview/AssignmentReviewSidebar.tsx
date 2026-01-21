import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./AssignmentReviewSidebar.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {StudentList} from "./StudentList"

export const AssignmentReviewSidebar: React.FC = () => {
  const {t} = useTranslation('course');
  const assignment = useAssignmentReviewStore((state) => state.assignment);
  const selectedStudentId = useAssignmentReviewStore((state) => state.selectedStudentId);
  const setSelectedStudentId = useAssignmentReviewStore((state) => state.setSelectedStudentId);
  const getStudentSubmissionStatus = useAssignmentReviewStore((state) => state.getStudentSubmissionStatus);
  
  const [collapsed, setCollapsed] = React.useState(false);
  
  return (
    <div className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <button
        className={styles.collapseToggle}
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
      >
        {collapsed ? '›' : '‹'}
      </button>
      
      {!collapsed && (
        <>
          <div className={styles.sidebarHeader}>
            <div className={styles.sidebarTitle}>
              <span className={styles.sidebarTitleText}>
                {t('assignment.students')}
              </span>
              <span className={styles.studentCount}>
                {assignment.studentStates.length}
              </span>
            </div>
          </div>
          
          <StudentList
            students={assignment.studentStates}
            selectedStudentId={selectedStudentId}
            onSelectStudent={setSelectedStudentId}
            getStatus={getStudentSubmissionStatus}
          />
        </>
      )}
    </div>
  );
};