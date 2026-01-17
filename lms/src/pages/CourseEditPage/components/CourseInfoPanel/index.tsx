import React from "react";
import {useCoursePageMode} from "../../contexts/CoursePageModeContext";
import {Editor} from "./Editor";
import {Display} from "./Display";

export const CourseInfoPanel: React.FC = () => {
  const {mode} = useCoursePageMode();
  
  return (mode === "edit" ? <Editor/> : <Display/>)
}