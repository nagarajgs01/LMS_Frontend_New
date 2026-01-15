export interface ValidationResult {
  isValid: boolean;
  message: string;
  tag?: string;
  name?: string;
}

export const validateCourseName = (courseName: string, t: any): ValidationResult => {
  if (!courseName.startsWith("[")) {
    return { isValid: false, message: t("addContent.validation.mustStartWithBracket") };
  }
  
  const openBrackets = (courseName.match(/\[/g) || []).length;
  const closeBrackets = (courseName.match(/]/g) || []).length;
  
  if (openBrackets !== 1 || closeBrackets !== 1) {
    return { isValid: false, message: t("addContent.validation.exactOneBracketPair") };
  }
  
  const match = courseName.match(/^\[([^]]+)](.+)$/);
  if (!match) {
    return { isValid: false, message: t("addContent.validation.invalidFormat") };
  }
  
  const tag = match[1].trim();
  const name = match[2].trim();
  
  if (!tag) {
    return { isValid: false, message: t("addContent.validation.emptyTag") };
  }
  
  if (!name) {
    return { isValid: false, message: t("addContent.validation.emptyName") };
  }
  
  return { isValid: true, message: "", tag, name };
};

export const extractCourseCode = (courseName: string): string => {
  const courseCodeMatch = courseName.match(/\[([^]]+)]/);
  return courseCodeMatch ? courseCodeMatch[1].trim() : "";
};

export const isPlaceholderVisible = (content: string): boolean => {
  return content === "" || content === "<div><br></div>";
};