import axios from "axios";

const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;
export const ASSIGNMENT_TYPES = [
  "Homework",
  "Lab Manual",
  "Team Project",
  "Others"
];

function formatDateForApi(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1); // months are 0-based
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}


const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';

export const getContentsBySubmissionId = async (submissionId, token) => {
  try {
    const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/selectBySubmissionId/${submissionId}`, {
      headers: {
        'token': token,
        'X-Timezone': getBrowserTimeZone(),
      }
    });
    const responseData = response.data.data;
    return responseData;
  } catch (error) {
    console.error("Error fetching contents by submission id:", error);
  }
}


export const getAssignmentSubmission = async (assignmentId, userId, token) => {
  try {
    const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/selectAll?assignmentId=${assignmentId}&studentId=${userId}`, {
      headers: {
        'token': token,
        'X-Timezone': getBrowserTimeZone(),
      }
    });
    if (response.data.code !== "200") {
      alert("Error fetching assignment submission");
      return;
    }
    const responseData = response.data.data;
    return responseData;
  } catch (error) {
    console.error("Error fetching assignment submission:", error);
  }
}

// handle upload course details content
export const handleAssignmentSubmissionContentUpload = async (courseId, assignmentSubmissionId, contents, userId, token) => {
  contents.forEach(async (block, index) => {
    if (["image", "video", "file"].includes(block.type) || ASSIGNMENT_TYPES.includes(block.type)) {
      // file upload 
      const formData = new FormData();
      formData.append("file", block.content);
      formData.append("submissionId", assignmentSubmissionId);
      formData.append("category", block.type);
      formData.append("courseId", courseId);
      formData.append("userId", userId);
      // formData.append("isCourseInfo", 0);
      formData.append("analysis", 0);
      formData.append("orderIndex", index);

      try {
        const response = await axios.post(
          `${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/addWithFile`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              token: token,
            },
          }
        );
        if (response.data.code !== "200") {
          alert("Error uploading file content");
          return;
        }
      } catch (error) {
        console.error("❌ Error uploading file content:", error);
      }
    } else {
      // text upload
      const payload = {
        submissionId: assignmentSubmissionId,
        type: block.type,
        content: block.content,
        uploadedBy: 10,
        orderIndex: index,
      };

      try {
        const response = await axios.post(
          `${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/add`,
          payload,
          {
            headers: {
              token: token,
            },
          }
        );
        console.log("🧾 response text", response);
        if (response.data.code !== "200") {
          alert("Error uploading text content");
          return;
        }
      } catch (error) {
        console.error("❌ Error uploading text content:", error);
      }
    }
  });
};

export const deleteAssignmentSubmission = async (submissionId, token) => {
  try {
    const response = await axios.delete(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/delete/${submissionId}`, {
      headers: {
        'token': token,
        'X-Timezone': getBrowserTimeZone(),
      }
    });
    if (response.data.code !== "200") {
      alert("Error deleting assignment submission");
      return;
    }
    return response.data.data;
  } catch (error) {
    console.error("Error deleting assignment submission:", error);
  }
}

export const addAssignmentSubmission = async (submission, userId, assignmentId, token) => {
  try {
    const payload = {
      assignmentId,
      studentId: userId,
      date: formatDateForApi(),
      status: "submit",
      grade: 0,
      comment: "",
    };
    const response = await axios.post(`${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/add`, payload, {
      headers: {
        'token': token,
        'X-Timezone': getBrowserTimeZone(),
      }
    });
    if (response.data.code !== "200") {
      alert("Error creating assignment submission");
      return;
    }
    return response.data.data;
  } catch (error) {
    console.error("Error creating assignment submission:", error);
  }
}


const ASSIGN_BASE = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;
const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Los_Angeles";

export async function selectAllSubmissions(query = {}, token) {
  try {
    const res = await axios.get(
      `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/selectAll`,
      {
        params: query,
        headers: {
          token,
          "X-Timezone": getBrowserTimeZone(),
        },
      }
    );
    console.log(
      "[selectAll] URL",
      `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/selectAll`,
      "params:",
      query,
      "status:",
      res.status,
      "data:",
      res.data
    );

    if (res.data?.code !== "200") {
      throw new Error(res.data?.msg || "selectAll failed");
    }
    return res.data?.data ?? [];
  } catch (err) {
    console.error("selectAllSubmissions error:", err);
    return [];
  }
}

export async function updateSubmissionGrade(payload, token) {
  // {
  //   id: submissionId,
  //   assignmentId, studentId, graderId,
  //   status: "graded",
  //   grade: 88,
  //   comment: "",
  //   final: true
  // }
  try {
    const res = await axios.put(
      `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentSubmission/updateGrade`,
      payload,
      {
        headers: {
          token,
          "X-Timezone": getBrowserTimeZone(),
        },
      }
    );
    console.log("[updateGrade] payload:", payload, "status:", res.status, "data:", res.data);
    if (res.data?.code !== "200") {
      throw new Error(res.data?.msg || "updateGrade failed");
    }
    return res.data?.data ?? {};
  } catch (err) {
    console.error("updateSubmissionGrade error:", err);
    throw err;
  }
}

export async function getAssignmentById(id, token) {
  const headers = { token, "X-Timezone": tz() };
  const candidates = [
    `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/select/${id}`,
    `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/select?id=${id}`,
    `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectById/${id}`,
    `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/get/${id}`,
  ];

  for (const url of candidates) {
    try {
      console.log(`[getAssignmentById] try: ${url}`);
      const r = await axios.get(url, { headers });
      console.log("[getAssignmentById] resp:", r?.status, r?.data);

      if (r?.data?.code === "200" && r?.data?.data != null) {
        const d = r.data.data;
        if (Array.isArray(d)) {
          const found = d.find(x => Number(x?.id) === Number(id)) ?? d[0];
          if (found) return found;
        } else {
          return d;
        }
      }
    } catch (e) {
      console.warn("[getAssignmentById] fail:", url, e?.response?.status || "", e?.message || "");

    }
  }
  try {
    const r = await axios.get(
      `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectAll`,
      { params: { assignmentId: id }, headers }
    );
    if (r?.data?.code === "200" && Array.isArray(r?.data?.data)) {
      const found = r.data.data.find(x => Number(x?.id) === Number(id)) || null;
      if (found) return found;
    }
  } catch (e) {
    console.warn("[getAssignmentById] fallback selectAll failed:", e?.response?.status || "", e?.message || "");
  }
  return null;
}

export async function updateAssignmentPublish(assignmentId, publish, token) {
  try {
    const url = `${ASSIGN_BASE}/assignment/update`;
    const payload = { id: Number(assignmentId), gradePublish: !!publish };
    console.log("[assignment/update] payload:", payload);
    const res = await axios.put(url, payload, {
      headers: {
        token,
        "X-Timezone": getBrowserTimeZone(),
      },
    });
    console.log("[assignment/update] status:", res.status, "data:", res.data);
    if (res?.data?.code !== "200") throw new Error("assignment/update failed");
    return res.data?.data ?? null;
  } catch (e) {
    console.error("[assignment/update] failed:", e);
    throw e;
  }
}

export function ensureDownloadName(item) {
  const base =
    item?.originalName ||
    item?.originName ||
    item?.fileName ||
    item?.filename ||
    item?.name ||
    fileNameFromUrl(item?.url || item?.src || "") ||
    "download";

  if (/\.[a-z0-9]{1,8}$/i.test(base)) return base;

  const ext = guessExt(item?.mime || "");
  return ext ? `${base}.${ext}` : base;
}

export function parseApiDate(input) {
  if (!input) return null;
  if (input instanceof Date) return isNaN(input) ? null : input;
  if (typeof input === "number") return new Date(input);
  if (typeof input === "string") {
    const s = input.includes("T") ? input : input.replace(" ", "T");
    const d = new Date(s);
    return isNaN(d) ? null : d;
  }
  return null;
}

export function formatShortDateTime(input) {
  const d = parseApiDate(input);
  if (!d) return "-";
  const fmt = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d);
  return fmt.replace(",", " ·");
}

export function formatLateDuration(isoDuration) {
  if (!isoDuration || typeof isoDuration !== "string") return "";
  const m = /P(?:\d+Y)?(?:\d+M)?(?:\d+D)?T?(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?/i.exec(isoDuration);
  if (!m) return isoDuration;

  const h = Math.floor(parseFloat(m[1] || "0"));
  const minFromM = Math.floor(parseFloat(m[2] || "0"));
  const sec = Math.round(parseFloat(m[3] || "0"));
  const mFromS = Math.floor(sec / 60);
  const totalMin = minFromM + mFromS;

  const parts = [];
  if (h > 0) parts.push(`${h} hour${h > 1 ? "s" : ""}`);
  if (totalMin > 0 && parts.length < 2) parts.push(`${totalMin} min`);
  if (!parts.length) parts.push("less than 1 min");
  return parts.join(" ");
}