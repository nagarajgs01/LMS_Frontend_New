import React, {useEffect, useMemo} from "react";
import {useSuspenseQuery} from "@tanstack/react-query";
import {StudentAssignmentConfig} from "./components/AssignmentSubmit";
import {AssignmentReviewConfig} from "./components/AssignmentReview";
import {AssignmentEditConfig} from "./components/AssignmentEdit";
import {DetailWorkspaceConfig, DetailWorkspaceConfigMap} from "./types";
import {useCourseWorkspaceStore} from "@/pages/CourseWorkspacePage/stores/useCourseWorkspaceStore";

const detailWorkspaceConfigs: DetailWorkspaceConfigMap = {
  'student-assignment': StudentAssignmentConfig,
  'teacher-assignment-edit': AssignmentEditConfig,
  'teacher-assignment-review': AssignmentReviewConfig,
};

export const DetailWorkspace: React.FC = () => {
  const workspaceStore = useCourseWorkspaceStore();
  
  if (workspaceStore.detailWorkspaceProps === null) throw new Error("No detail workspace found");
  const {type, query} = workspaceStore.detailWorkspaceProps;
  
  const config = useMemo(() => {
    return detailWorkspaceConfigs[type];
  }, [type, query]) as DetailWorkspaceConfig<typeof type>;
  
  if (!config) {
    throw new Error(`No configuration found for workspace type`);
  }
  
  const store = config.store();
  
  const getQueryKey = useMemo(() =>
      config.queryKey(query),
    [config, query]);
  
  const getQueryFn = useMemo(() =>
      config.queryFn(query),
    [config, query]);
  
  const queryKey = useMemo(() =>
      getQueryKey(workspaceStore),
    [getQueryKey]
  );
  
  const {data} = useSuspenseQuery({
    queryKey,
    queryFn: () => getQueryFn(workspaceStore),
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