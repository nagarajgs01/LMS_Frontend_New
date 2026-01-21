import React, {useEffect, useMemo} from "react";
import {useSuspenseQuery} from "@tanstack/react-query";
import {StudentAssignmentConfig} from "./components/AssignmentSubmit";
import {AssignmentReviewConfig} from "./components/AssignmentReview";
import {AssignmentEditConfig} from "./components/AssignmentEdit";
import {DetailWorkspaceConfigMap, DetailWorkspaceProps, DetailWorkspaceType} from "./types";

const detailWorkspaceConfigs: DetailWorkspaceConfigMap = {
  'student-assignment': StudentAssignmentConfig,
  'teacher-assignment-review': AssignmentReviewConfig,
  'teacher-assignment-edit': AssignmentEditConfig,
};

export const DetailWorkspace: React.FC<DetailWorkspaceProps> = ({type, query}) => {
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
      store.load(data);
    }
  }, [data]);
  
  return <config.component/>;
};