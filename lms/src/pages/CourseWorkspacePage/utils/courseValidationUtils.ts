export const extractCourseCode = (courseName: string): string => {
  const courseCodeMatch = courseName.match(/\[([^]]+)]/);
  return courseCodeMatch ? courseCodeMatch[1].trim() : "";
};