import {fetchCoursePageBundle} from './bundle';
import {parseLocation} from "@/sections/course/add-content/schedule/schedule_CRUD_utils.jsx";
import {
  Assignment,
  AssignmentFile,
  CourseInfo,
  CourseUnit,
  HydratedCourseData,
  HydrateParams,
  UiScheduleEvent
} from "@/pages/CourseEditPage/types";

const parseHour24 = (t: string) => {
  if (!t || typeof t !== "string") return null;
  const [h] = t.split(":");
  const hour = Number(h);
  return Number.isNaN(hour) ? null : hour;
};

const weekdayToDayIdx: Record<number, number> = {
  1: 0,
  2: 1,
  3: 2,
  4: 3,
  5: 4,
};

export const hydrateCourseFromBundle = async ({courseId, user, t}: HydrateParams)
  : Promise<HydratedCourseData> => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const bundle = await fetchCoursePageBundle(
    courseId,
    user.accessToken,
    timezone
  );
  
  const courseInfo: CourseInfo = {
    courseCode: bundle.course?.courseCode ?? "",
    teacherId: bundle.course?.teacherId ?? "",
    school: bundle.course?.school ?? "",
    semester: bundle.course?.semester ?? "",
    teacherName: bundle.course?.teacherName ?? "",
    teacherPhone: bundle.course?.teacherPhone ?? "",
    teacherEmail: bundle.course?.teacherEmail ?? "",
    name: bundle.course?.name ?? "",
    title: bundle.course?.title ?? "",
    units: bundle.course?.courseUnitCount ?? 0,
    contents: (bundle.courseInfoBlocks ?? []).map((block: any) =>
      typeof block === "string"
        ? {type: "text", content: block}
        : block
    ),
  };
  
  const assignments: Assignment[] = (bundle.assignmentList ?? []).map((a: any) => {
    const assignment: Assignment = {
      id: a.id,
      title: a.title ?? "Untitled",
      type: a.criteria ?? "Assignment",
      dueTime: a.due ?? null,
      unitId: a.courseContentId ?? null,
      contents: [],
    }
    return assignment;
  });
  
  const courseUnits: CourseUnit[] = (bundle.weeks ?? []).map((w: any, index: number) => {
    const unit: CourseUnit = {
      id: w.id,
      name: t("addContent.weekLabel", {index: index + 1}),
      title: w.title ?? "Untitled",
      description: w.description ?? "No description",
      contents: w.items ?? [],
      assignments: assignments.filter(
        (a) => a.unitId === w.id
      ),
    }
    return unit;
  });
  
  const assignmentFiles: AssignmentFile[] = (bundle.assignmentFiles ?? []).map((f: any) => {
    const file: AssignmentFile = {
      id: f.fileId,
      fileId: f.fileId,
      assignmentId: f.assignmentId,
      name: f.name || "Untitled",
      assignmentType: f.assignmentType || "Assignment",
      type: f.type,
      path: f.path,
      size: f.size,
      dueTime: f.dueTime,
    }
    return file;
  });
  
  const uiScheduleEvents: UiScheduleEvent[] = (bundle.schedule ?? [])
    .map((ev: any) => {
      const dayIdx = weekdayToDayIdx[ev.weekday];
      if (dayIdx == null) return null;
      
      const startHour = parseHour24(ev.startTime);
      const endHour = parseHour24(ev.endTime);
      
      if (startHour == null || endHour == null) return null;
      
      const slotIdx = Math.max(0, startHour - 9);
      const endIdx = Math.max(slotIdx + 1, endHour - 9);
      
      const {building, classRoom} = parseLocation(ev.location ?? "");
      
      const event: UiScheduleEvent = {
        id: ev.id,
        dayIdx,
        slotIdx,
        duration: endIdx - slotIdx,
        startIdx: slotIdx,
        endIdx,
        dateStart: ev.startDate ?? "",
        dateEnd: ev.endDate ?? "",
        building,
        classRoom,
      };
      return event;
    });
  
  return {
    courseInfo,
    courseUnits,
    assignmentFiles,
    uiScheduleEvents,
  };
};