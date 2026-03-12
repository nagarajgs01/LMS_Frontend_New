import React from 'react';
import { useTranslation } from "react-i18next";
import styles from './index.module.scss';
import { AssignmentItem } from "../AssignmentsList/AssignmentItem";
import { useCourseWorkspaceStore } from "../../stores/useCourseWorkspaceStore";
import { AssignmentEntity } from "@/pages/DetailWorkspacePage/config";

interface AssignmentsListProps {
  activeUnitId: number | null;
}

const AssignmentsList: React.FC<AssignmentsListProps> = ({
  activeUnitId,
}) => {
  const { t } = useTranslation("course");

  const {
    course,
    getRelated,
    workspaceMode,
    openDetailWorkspace,
    stagedAssignmentDeletes,
    stageAssignmentDelete
  } = useCourseWorkspaceStore();


  const [showAll, setShowAll] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedType, setSelectedType] = React.useState<string>("all");

  const assignments: AssignmentEntity[] = React.useMemo(() => {
    if (activeUnitId === null) return [];

    return getRelated("courseUnits", activeUnitId, "courseUnitAssignments")
      .filter(a => !stagedAssignmentDeletes.has(a.id))
  }, [course, activeUnitId, getRelated, stagedAssignmentDeletes]);


  if (activeUnitId === null) {
    return null;
  }

  const stageDeleteAssignment = (assignmentId: number) => {
    const confirmed = window.confirm(
      t("assignment.confirmDelete") || "Delete this assignment?"
    );

    if (!confirmed) return;

    stageAssignmentDelete(assignmentId, activeUnitId);
  };

  const processedAssignments = React.useMemo(() => {
    let result = [...assignments].reverse(); // keep your reverse logic

    // Filter by type
    if (selectedType !== "all") {
      result = result.filter(
        (assignment) =>
          assignment.type?.toLowerCase() === selectedType.toLowerCase()
      );
    }

    // Search by title
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter((assignment) =>
        assignment.title.toLowerCase().includes(query)
      );
    }

    return result;
  }, [assignments, selectedType, searchQuery]);

  const shouldShowToggle = processedAssignments.length > 2;

  const visibleAssignments = showAll
    ? processedAssignments
    : processedAssignments.slice(0, 2);

  React.useEffect(() => {
    if (assignments.length <= 2) {
      setShowAll(false);
    }
  }, [assignments.length]);

  return (
    <div className={`${styles.card} ${assignments.length === 0 ? styles.hoverBg : ''}`}>
      <div className={styles.sectionHeaderRow}>
        <h3>
          {t("assignmentsList.weeklyAssignments")}
        </h3>
        <div className={styles.controlsRow}>
          <input
            type="text"
            placeholder="Search assignments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All</option>
            <option value="homework">Homework</option>
            <option value="lab">Lab</option>
            <option value="project">Project</option>
            <option value="others">Others</option>
          </select>
        </div>
        {(workspaceMode === "edit" || workspaceMode === "create") && (
          <button
            type="button"
            className={styles.lightActionBtn}
            onClick={() => {
              openDetailWorkspace({
                type: "teacher-assignment-add",
                query: {
                  unitId: activeUnitId,
                },
              });
            }}
            title={t("assignmentsList.addAssignmentTitle")}
          >
            {t("assignmentsList.addNew")}
          </button>
        )}
      </div>

      {assignments.length === 0 && (
        <>
          {workspaceMode === "view" && (
            <div className={styles.emptyAssignments}>
              <span className={styles.emptyAssignmentsText}>
                {t("assignmentsList.noAssignments")}
              </span>
            </div>
          )}
          {(workspaceMode === "edit" || workspaceMode === "create") && (
            <div
              className={styles.dashedPlaceholder}
              onClick={() => {
                openDetailWorkspace({
                  type: "teacher-assignment-add",
                  query: {
                    unitId: activeUnitId,
                  },
                });
              }}
            >

              <div className={styles.placeholderInner}>
                <div className={styles.plusCircle}>+</div>
                <span>{t("assignmentsList.addingNewContent")}</span>
              </div>
            </div>
          )}
        </>
      )}

      {assignments.length > 0 && (
        <>
          <div className={styles.assignmentsList}>
            {visibleAssignments.map((assignment, index) => (
              <AssignmentItem
                key={assignment.id}
                assignment={{
                  ...assignment,
                  dueTime: assignment.dueTime.toLocaleString(),
                  index
                }}
                activeUnitId={activeUnitId}
                onStageDelete={stageDeleteAssignment}
              />
            ))}
          </div>

          {shouldShowToggle && (
            <div className={styles.showMoreWrapper}>
              <button
                className={styles.showMoreButton}
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll
                  ? t("common.showLess") || "Show Less"
                  : `Show More (${assignments.length - 2} more assignments)`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AssignmentsList;