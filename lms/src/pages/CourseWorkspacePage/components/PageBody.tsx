import React, {Suspense, useMemo} from "react";
import styles from "./PageBody.module.scss";
import {ChevronLeft} from "lucide-react";
import {LoadingOverlay} from "@/components/LoadingOverlay";
import {CourseUnitsManager} from "./CourseUnitsManager";
import {CourseInfoPanel} from "./CourseInfoPanel";
import {CourseUnitPanel} from "./CourseUnitPanel";
import {useCourseWorkspace} from "../contexts/useCourseWorkspace";
import {DetailWorkspace} from "./DetailWorkspace";

export const PageBody: React.FC = () => {
  const {mode, setMode, useCourseWorkspaceStore} = useCourseWorkspace();
  const {activeUnitIndex} = useCourseWorkspaceStore();
  
  const hideSidebar = useMemo(() => mode === "singleEdit", [mode]);
  
  return (
    <div className={`${styles.contentArea} ${hideSidebar ? styles.withHiddenSidebar : ''}`}>
      <div className={`${styles.sidebar} ${hideSidebar ? styles.hidden : ''}`}>
        <CourseUnitsManager/>
      </div>
      
      <div className={styles.rightColumn}>
        <div className={`${styles.panelContainer} ${hideSidebar ? styles.withHiddenSidebar : ''}`}>
          <div className={`${styles.panel} ${hideSidebar ? styles.hidden : styles.visible}`}>
            {
              activeUnitIndex === null ?
                <CourseInfoPanel/> :
                <CourseUnitPanel/>
            }
          </div>
          
          <div className={`${styles.panel} ${hideSidebar ? styles.visible : styles.hidden}`}>
            <div className={styles.detailWorkspace}>
              <div className={styles.workspaceHeader}>
                <ChevronLeft
                  size={"2rem"}
                  color={"gray"}
                  onClick={() => setMode("edit")}
                />
              </div>
              <Suspense fallback={<LoadingOverlay/>}>
                <div className={styles.workspaceContent}>
                  {
                    mode === "singleEdit" &&
                    <DetailWorkspace
                      type={"student-assignment"}
                      query={{assignmentId: null}}
                    />
                  }
                </div>
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};