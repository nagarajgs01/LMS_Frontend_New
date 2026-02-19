import React from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { RichTextEditor } from "@/components/RichTextEditor";
import styles from "./ReviewSection.module.scss";
import { useAssignmentReviewStore } from "../../stores/useAssignmentReviewStore";
import { ReviewEntity } from "@/pages/DetailWorkspacePage/config";
import { assignmentApiService } from "@/apis/services/assignment-api";

interface ReviewSectionProps {
  submissionId: number;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ submissionId }) => {
  const { t } = useTranslation("detailWorkspace");
  const queryClient = useQueryClient();

  const { assignment, getRelated, load, addRelations } = useAssignmentReviewStore();

  const review: ReviewEntity | null = React.useMemo(() => {
    const r = getRelated("submissions", submissionId, "submissionReviews")?.[0];
    return r ?? null;
  }, [submissionId, getRelated]);

  const [grade, setGrade] = React.useState<number>(review?.grade ?? 0);
  const [comment, setComment] = React.useState<string>(review?.teacherComment ?? "");
  const [saving, setSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    setGrade(review?.grade ?? 0);
    setComment(review?.teacherComment ?? "");
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [review?.id, submissionId]);

  const isDirty = React.useMemo(() => {
    return (review?.grade ?? 0) !== grade || (review?.teacherComment ?? "") !== comment;
  }, [review?.grade, review?.teacherComment, grade, comment]);

  const editorKey = React.useMemo(() => `${submissionId}-${review?.id ?? "new"}`, [submissionId, review?.id]);

  const stopSpaceHotkey = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.code === "Space") {
      e.stopPropagation();
    }
  };

  const invalidateReviewQuery = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["assignment-review", String(assignment.id), "with-students-v3"],
    });
  };

  const handleSubmit = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const assignmentId = assignment?.id;
      if (!assignmentId || assignmentId <= 0) {
        throw new Error(`Invalid assignmentId: ${assignmentId}`);
      }

      const safeGrade = Number.isFinite(grade) ? grade : 0;

      if (!review) {
        // create
        const res = await assignmentApiService.createSubmissionReview(assignmentId, submissionId, {
          grade: safeGrade,
          teacherComment: comment,
        });

        if (res.code !== 200) {
          throw new Error(res.message || `Create review failed (code ${res.code})`);
        }

        const newReviewId = res.data;

        const now = new Date();
        load("reviews", {
          id: newReviewId,
          createdAt: now,
          updatedAt: now,
          submissionId,
          grade: safeGrade,
          teacherComment: comment,
        } as any);

        addRelations("submissionReviews", submissionId, [newReviewId]);

        setSuccessMsg("Submitted");
      } else {
        // update
        const res = await assignmentApiService.updateSubmissionReview(assignmentId, submissionId, {
          [review.id]: {
            grade: safeGrade,
            teacherComment: comment,
          },
        });

        if (res.code !== 200) {
          throw new Error(res.message || `Update review failed (code ${res.code})`);
        }

        load("reviews", {
          ...review,
          grade: safeGrade,
          teacherComment: comment,
          updatedAt: new Date(),
        } as any);

        setSuccessMsg("Resubmitted");
      }

      await invalidateReviewQuery();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.wrap} onKeyDown={stopSpaceHotkey}>
      <div className={styles.gradeInputGroup}>
        <label className={styles.gradeLabel}>{t("assignmentReview.grade")}</label>
        <div className={styles.gradeInputWrapper}>
          <input
            type="number"
            min={0}
            max={100}
            value={Number.isFinite(grade) ? grade : 0}
            onChange={(e) => setGrade(Number(e.target.value))}
            className={styles.gradeInput}
          />
          <span className={styles.gradeSuffix}>/100</span>
        </div>
      </div>

      <div className={styles.commentSection}>
        <label className={styles.commentLabel}>{t("assignmentReview.comment")}</label>

        <div className={styles.commentEditor} onKeyDown={stopSpaceHotkey}>
          <RichTextEditor
            key={editorKey}
            content={comment}
            placeholder={t("assignmentReview.commentPlaceholder")}
            onChange={(v) => setComment(v)}
          />
        </div>
      </div>

      {errorMsg && <div className={styles.errorMsg}>{errorMsg}</div>}
      {successMsg && <div className={styles.successMsg}>{successMsg}</div>}

      <button
        type="button"
        className={styles.primaryButton}
        onClick={handleSubmit}
        disabled={saving || !isDirty}
      >
        {saving ? "Saving..." : review ? "Resubmit" : "Submit"}
      </button>

      {!isDirty && <div className={styles.hint}>No changes</div>}
    </div>
  );
};
