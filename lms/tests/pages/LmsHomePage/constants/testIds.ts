export const TEST_IDS = {
  COURSE_COMPONENT: {
    CONTAINER: 'course-component-container',
    TITLE: 'course-component-title',
    FILTER_BUTTON: (label: string) => `filter-button-${label.toLowerCase()}`,
    LOADING_FALLBACK: 'course-component-loading-fallback',
  },
  COURSE_CARD: {
    CONTAINER: (id: string) => `course-card-${id}`,
    TITLE: (id: string) => `course-card-${id}-title`,
    INSTRUCTOR: (id: string) => `course-card-${id}-instructor`,
  },
} as const;