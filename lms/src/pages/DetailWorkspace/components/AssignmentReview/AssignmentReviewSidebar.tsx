import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./AssignmentReviewSidebar.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {StudentList} from "./StudentList"

export const AssignmentReviewSidebar: React.FC = () => {
  const {t} = useTranslation('detailWorkspace');
  
  const {
    assignment,
  } = useAssignmentReviewStore();
  
  const [collapsed, setCollapsed] = React.useState(false);
  
  return (
    <div className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <button
        className={styles.collapseToggle}
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? t('sidebar.expand') : t('sidebar.collapse')}
      >
        {collapsed ? '›' : '‹'}
      </button>
      
      {!collapsed && (
        <>
          <div className={styles.sidebarHeader}>
            <div className={styles.sidebarTitle}>
              <span className={styles.sidebarTitleText}>
                {t('assignmentReview.students')}
              </span>
              <span className={styles.studentCount}>
                {assignment.studentStates.length}
              </span>
            </div>
          </div>
          
          <StudentList/>
        </>
      )}
    </div>
  );
};