import {fetchCoursePageBundle} from '@/sections/course/add-content/course_CRUD_utils.jsx';
import {parseLocation} from "@/sections/course/add-content/schedule/schedule_CRUD_utils.jsx";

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

interface HydrateParams {
  courseId: string;
  user: any;
  t: any;
}

export const hydrateCourseFromBundle = async ({courseId, user, t}: HydrateParams) => {
  if (!courseId || !user) return null;
  
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const bundle = await fetchCoursePageBundle(
      courseId,
      user.id,
      user.accessToken,
      timezone
    );
    
    const courseInfo = {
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
    
    const initialCourseInfoContents = bundle.courseInfoBlocks ?? [];
    
    const assignments = (bundle.assignmentList ?? []).map((a: any) => ({
      id: a.id,
      title: a.title ?? "Untitled",
      criteria: a.criteria ?? "Assignment",
      type: a.criteria ?? "Assignment",
      dueTime: a.due ?? null,
      courseContentId: a.courseContentId ?? null,
      contents: [],
      status: "L",
    }));
    
    const weeksWithAssignments = (bundle.weeks ?? []).map((w: any, index: number) => ({
      id: w.id,
      name: t("addContent.weekLabel", {index: index + 1}),
      title: w.title ?? "",
      description: w.description ?? "",
      contents: w.items ?? [],
      assignments: assignments.filter(
        (a) => a.courseContentId === w.id
      ),
      status: "L",
    }));
    
    const courseFiles = (bundle.courseFiles ?? []).map((f: any) => ({
      id: f.fileId,
      fileId: f.fileId,
      type: "file",
      name: f.name || "Untitled",
      category: f.category || "File",
      path: f.path,
      size: f.size,
    }));
    
    const assignmentFiles = (bundle.assignmentFiles ?? []).map((f: any) => ({
      id: f.fileId,
      fileId: f.fileId,
      assignmentId: f.assignmentId,
      name: f.name || "Untitled",
      assignmentType: f.assignmentType || "Assignment",
      type: f.type,
      path: f.path,
      size: f.size,
      dueTime: f.dueTime,
    }));
    
    const uiScheduleEvents = (bundle.schedule ?? [])
      .map((ev: any) => {
        const dayIdx = weekdayToDayIdx[ev.weekday];
        if (dayIdx == null) return null;
        
        const startHour = parseHour24(ev.startTime);
        const endHour = parseHour24(ev.endTime);
        
        if (startHour == null || endHour == null) return null;
        
        const slotIdx = Math.max(0, startHour - 9);
        const endIdx = Math.max(slotIdx + 1, endHour - 9);
        
        const {building, classRoom} = parseLocation(ev.location ?? "");
        
        return {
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
      })
      .filter(Boolean);
    
    const initialScheduleInfoEvents = bundle.schedule ?? [];
    
    return {
      courseInfo,
      initialCourseInfoContents,
      weeksWithAssignments,
      courseFiles,
      assignmentFiles,
      uiScheduleEvents,
      initialScheduleInfoEvents,
    };
  } catch (err) {
    console.error("Error hydrating Edit AddContent:", err);
    return null;
  }
};