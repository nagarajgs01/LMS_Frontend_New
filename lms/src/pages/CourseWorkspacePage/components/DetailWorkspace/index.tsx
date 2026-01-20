import React, {useEffect, useMemo} from "react";
import {useCourseWorkspace} from "../../contexts/useCourseWorkspace";
import {useSuspenseQuery} from "@tanstack/react-query";
import {DetailWorkspaceConfig, DetailWorkspaceType} from "../../config";
import {
  StudentAssignmentConfig
} from "./components/AssignmentSubmit";
import {
  AssignmentEditConfig
} from "./components/AssignmentEdit";
import {
  AssignmentReviewConfig
} from "./components/AssignmentReview";

type DetailWorkspaceConfigMap = {
  [K in DetailWorkspaceType]: DetailWorkspaceConfig<any, any, any>;
};

const detailWorkspaceConfigs: Partial<DetailWorkspaceConfigMap> = {
  'student-assignment': StudentAssignmentConfig,
  'teacher-assignment-edit': AssignmentEditConfig,
  'teacher-assignment-review': AssignmentReviewConfig,
};

export const DetailWorkspace: React.FC = () => {
  const context = useCourseWorkspace();
  const workspaceStore = context.useCourseWorkspaceStore();
  
  const {type, props: query} = useCourseWorkspace().detailWorkspaceProps;
  
  const config = useMemo(() => {
    return detailWorkspaceConfigs[type];
  }, [type]);
  if (!config) {
    throw new Error(`No configuration found for workspace type: ${type}`);
  }
  
  const store = config.store();
  
  const getQueryKey = useMemo(() =>
      config.queryKey(query),
    [config, query]);
  
  const getQueryFn = useMemo(() =>
      config.queryFn(query),
    [config, query]);
  
  const queryKey = useMemo(() =>
      getQueryKey(context, workspaceStore),
    [getQueryKey, context]
  );
  
  const {data} = useSuspenseQuery({
    queryKey,
    queryFn: () => getQueryFn(context, workspaceStore),
    staleTime: 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  useEffect(() => {
    if (data !== null && data !== undefined) {
      store.load(data);
    }
  }, [data]);
  
  return <config.component/>;
};