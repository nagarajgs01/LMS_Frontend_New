import React from "react";
import {Editor} from "./Editor";

interface CourseUnitPanelProps {
  activeUnitId: string;
}

export const CourseUnitPanel: React.FC<CourseUnitPanelProps> = ({
                                                                  activeUnitId,
                                                                }) => {
  return (<Editor activeUnitId={activeUnitId}/>);
}