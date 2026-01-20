import React from "react";
import {Editor} from "./Editor";
import {Display} from "./Display";
import {useCourseWorkspace} from "../../contexts/useCourseWorkspace";

export const CourseInfoPanel: React.FC = () => {
  const {mode} = useCourseWorkspace();
  
  return (mode === "edit" ? <Editor/> : <Display/>)
}