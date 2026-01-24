import React from "react";
import {useTranslation} from "react-i18next";
import styles from "./MainContent.module.scss";
import {useAssignmentReviewStore} from "../../stores/useAssignmentReviewStore";
import {Header} from "@/components/HeaderArea";

interface MainContentProps {
  selectedStudentId: string;
}

export const MainContent: React.FC<MainContentProps> = ({
                                                          selectedStudentId,
                                                        }) => {
  const {t} = useTranslation('detailWorkspace');
  
  const {
    assignment,
  } = useAssignmentReviewStore();
  
  return (
    <div className={styles.mainContent}>
      <Header title={assignment.title}>
        <span className={styles.typeBadge}>{assignment.type}</span>
        <span className={styles.dueTime}>
            {t('assignment.dueTime')}: {new Date(assignment.dueTime).toLocaleString()}
          </span>
      </Header>
      
      {/*<div className={styles.contentArea}>*/}
      {/*  <div className={styles.contentGrid}>*/}
      {/*    <div className={styles.submissionSection}>*/}
      {/*      <div className={styles.sectionHeader}>*/}
      {/*        <h3 className={styles.sectionTitle}>*/}
      {/*          {t('assignmentReview.submission')}*/}
      {/*        </h3>*/}
      {/*      </div>*/}
      {/*      <div className={styles.sectionContent}>*/}
      {/*        <SubmissionSection/>*/}
      {/*      </div>*/}
      {/*    </div>*/}
      {/*    */}
      {/*    <div className={styles.reviewSection}>*/}
      {/*      <div className={styles.sectionHeader}>*/}
      {/*        <h3 className={styles.sectionTitle}>*/}
      {/*          {t('assignmentReview.grading')}*/}
      {/*        </h3>*/}
      {/*      </div>*/}
      {/*      <div className={styles.sectionContent}>*/}
      {/*        <ReviewSection/>*/}
      {/*      </div>*/}
      {/*    </div>*/}
      {/*  </div>*/}
      {/*</div>*/}
    </div>
  );
};