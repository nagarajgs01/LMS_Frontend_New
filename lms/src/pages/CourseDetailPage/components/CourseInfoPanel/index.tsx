import React from "react";
import {Editor} from "./Editor";
import {Display} from "./Display";
import {useCourseDetail} from "../../contexts/useCourseDetail";

export const CourseInfoPanel: React.FC = () => {
  const {mode} = useCourseDetail();
  
  return (mode === "edit" ? <Editor/> : <Display/>)
}