import React, {useEffect, useMemo} from "react";
import {useSuspenseQuery} from "@tanstack/react-query";
import {StudentAssignmentConfig} from "./components/AssignmentSubmit/index.config";
import {AssignmentReviewConfig} from "./components/AssignmentReview/index.config";
import {AssignmentEditConfig} from "./components/AssignmentEdit/index.config";
import {
  DetailWorkspaceConfigMap,
  DetailWorkspaceProps,
  DetailWorkspaceType
} from "./types";
import {
  AssignmentBase,
  AssignmentForReview,
  AssignmentForStudent,
} from "@/types";
import {LoadableStore} from "@/types/stores";
import styles from "./index.module.scss";

const detailWorkspaceConfigs: DetailWorkspaceConfigMap = {
  'student-assignment': StudentAssignmentConfig,
  'teacher-assignment-review': AssignmentReviewConfig,
  'teacher-assignment-edit': AssignmentEditConfig,
};

export const DetailWorkspacePage: React.FC<DetailWorkspaceProps> = ({type, query}) => {
  const config = useMemo(() => {
    return detailWorkspaceConfigs[type as DetailWorkspaceType];
  }, [type, query]);
  
  if (!config) {
    throw new Error(`No configuration found for workspace type`);
  }
  
  const store = config.store();
  
  const queryKey = useMemo(() =>
      config.queryKey(query),
    [config, query]);
  
  const getQueryFn = useMemo(() =>
      config.queryFn(query),
    [config, query]);
  
  const {data} = useSuspenseQuery({
    queryKey,
    queryFn: getQueryFn,
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  useEffect(() => {
    if (data !== null && data !== undefined) {
      switch (config.type) {
        case 'student-assignment':
          (store as LoadableStore<AssignmentForStudent>).load(data as AssignmentForStudent);
          break;
        case 'teacher-assignment-review':
          (store as LoadableStore<AssignmentForReview>).load(data as AssignmentForReview);
          break;
        case 'teacher-assignment-edit':
          (store as LoadableStore<AssignmentBase>).load(data as AssignmentBase);
          break;
      }
    }
  }, [data]);
  
  return <div className={styles.container}>
    <config.component/>
  </div>;
};