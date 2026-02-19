import React, { useEffect, useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { StudentAssignmentConfig } from "./components/AssignmentSubmit/index.config";
import { AssignmentReviewConfig } from "./components/AssignmentReview/index.config";
import { AssignmentEditConfig } from "./components/AssignmentEdit/index.config";
import { AssignmentAddConfig } from "./components/AssignmentAdd/index.config";

import {
  DetailWorkspaceConfigMap,
  DetailWorkspaceType,
  DetailWorkspaceQueryMap,
} from "./types";
import styles from "./index.module.scss";
import { EMPTY_ASSIGNMENT_BASE } from "./constants";
import { LoadableStore } from "@/types/stores";

const detailWorkspaceConfigs: DetailWorkspaceConfigMap = {
  "student-assignment": StudentAssignmentConfig,
  "teacher-assignment-review": AssignmentReviewConfig,
  "teacher-assignment-edit": AssignmentEditConfig,
  "teacher-assignment-add": AssignmentAddConfig,
};

export function DetailWorkspacePage<TType extends DetailWorkspaceType>({
  type,
  query,
}: {
  type: TType;
  query: DetailWorkspaceQueryMap[TType];
}) {
  const config = useMemo(() => detailWorkspaceConfigs[type], [type, query]);

  if (!config) {
    throw new Error(`No configuration found for workspace type`);
  }

  const store = config.store();

  const queryKey = useMemo(() => config.queryKey(query), [config, query]);
  const getQueryFn = useMemo(() => config.queryFn(query), [config, query]);

  const { data } = useSuspenseQuery({
    queryKey,
    queryFn: getQueryFn,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  useEffect(() => {
    const loadable = store as unknown as LoadableStore<any>;

    if (data !== null && data !== undefined) {

      loadable.loadRoot(data as unknown as any);
      return;
    }

    if (data === null && config.type === "teacher-assignment-add") {
      loadable.loadRoot({
        id: -1,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...EMPTY_ASSIGNMENT_BASE,
      });
    }
  }, [data, config.type]);

  return (
    <div className={styles.container}>
      <config.component />
    </div>
  );
}
