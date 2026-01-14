import {Course} from '@/pages/LmsHomePage/types';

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

export const FILTER_OPTIONS = ["All", "Collect", "HW1"] as const;
export type FilterOption = typeof FILTER_OPTIONS[number];