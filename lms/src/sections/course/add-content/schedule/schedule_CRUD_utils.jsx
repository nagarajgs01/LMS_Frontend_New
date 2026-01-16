import axios from 'axios';
import { deduplicateRequest } from '../../../../utils/requestDeduplication';

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
const timeSlots = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00:00`);

const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';


//FUNCTION ADDD BY RAJ

const minutesToHHMMSS = (mins) => {
  const m = Math.max(0, Math.min(24 * 60 - 1, Number(mins) || 0));
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}:00`;
};

const timeToMinutes = (t) => {
  if (!t) return null;
  const s = String(t).trim();
  const m = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
};


export const parseLocation = (location = "") => {
  const parts = location
    .split(",")
    .map(s => s.trim())
    .filter(s => s.length > 0);

  return {
    building: parts[0] || "",
    classRoom: parts[1] || ""
  };
};

//END OF CHANGES BY RAJ


export const handleScheduleEventsAdd = async (courseId, scheduleEvents, userId, accessToken) => {
  try {
    for (const event of scheduleEvents) {
      if (!event) continue;

      const startMins =
        Number.isFinite(event.startMins) ? event.startMins :
          (typeof event.startTime === "string" ? timeToMinutes(event.startTime) : null) ??
          (Number.isFinite(event.startIdx) ? event.startIdx * 60 : null);

      const endMins =
        Number.isFinite(event.endMins) ? event.endMins :
          (typeof event.endTime === "string" ? timeToMinutes(event.endTime) : null) ??
          (Number.isFinite(event.endIdx) ? event.endIdx * 60 : null);

      const weekday =
        Number.isFinite(event.weekday) ? event.weekday :
          (Number.isFinite(event.dayIdx) ? event.dayIdx + 1 : null);

      const payload = {
        courseId,
        professorId: userId,
        weekday,
        startTime: minutesToHHMMSS(startMins),
        endTime: minutesToHHMMSS(endMins),
        startDate: event.dateStart,
        endDate: event.dateEnd,
        location: [event.building, event.classRoom].filter(Boolean).join(", "),
        timezone: getBrowserTimeZone()
      };

      const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/courseSchedule/add`, payload, {
        headers: { token: accessToken }
      });

      if (response.data.code !== "200") {
        alert("Error publishing a course");
        console.log("🧾 response", response);
        return;
      }
    }

  } catch (error) {
    console.error("Error publishing a course:", error);
  }
};

export const getScheduleEvents = async (courseId, userId, accessToken) => {
  return deduplicateRequest(`schedule-events-${courseId}-${userId}`, async () => {
    const response = await axios.get(
      `${VITE_COURSE_API_DOMAIN}/courseSchedule/selectAll?courseId=${courseId}&professorId=${userId}`,
      { headers: { token: accessToken } }
    );
    if (response.data.code !== "200") {
      alert("Error fetching schedule events");
      return [];
    }

    const rawScheduleEvents = response.data.data;

    const normalizedScheduleEvents = rawScheduleEvents.map(event => {
      const { building, classRoom } = parseLocation(event.location);
      const { startTime, endTime, weekday } = event;

      return {
        ...event,
        dayIdx: weekday != null ? weekday - 1 : null,
        startMins,
        endMins,
        building,
        classRoom,
        dateStart: event.startDate,
        dateEnd: event.endDate
      };

    });



    return normalizedScheduleEvents;
  });
};

export const handleScheduleEventDelete = async (initialScheduleEvents, token) => {
  const deletePromises = initialScheduleEvents
    .filter(event => event.id)
    .map(async (event) => {
      try {
        const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/courseSchedule/delete/${event.id}`, {
          headers: {
            'token': token
          }
        });
        if (response.data.code !== "200") {
          console.error(`❌ Failed to delete schedule event with id ${event.id}`);
        }
      } catch (error) {
        console.error(`⚠️ Error deleting schedule event with id ${event.id}:`, error);
      }
    });
  await Promise.all(deletePromises);
};