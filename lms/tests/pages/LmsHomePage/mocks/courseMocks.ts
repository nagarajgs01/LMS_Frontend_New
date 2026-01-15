import {Course} from "../../../../src/pages/LmsHomePage/types";

export const mockCourses: Course[] = [
  {
    id: "1",
    instructor: "Sylvia Reyes",
    title: "[CS01]Computer Science",
    subtitle: "8 UNTS · 95 SKILLS",
    avatar: "/icons/course/instructor.png",
  },
  {
    id: "2",
    instructor: "Sylvia Reyes",
    title: "[CS02]Data Structures",
    subtitle: "6 UNTS · 78 SKILLS",
    avatar: "/icons/course/instructor.png",
  },
];

export const mockApiCourses = [
  {
    id: "1",
    instructorName: "Sylvia Reyes",
    name: "[CS01]Computer Science",
    courseUnitCount: 8,
  },
  {
    id: "2",
    instructorName: "Sylvia Reyes",
    name: "[CS02]Data Structures",
    courseUnitCount: 6,
  },
];

export const FILTER_OPTIONS = ["All", "Collect", "HW1"] as const;