import axios from "axios";
import { deduplicateRequest } from "../../../../utils/requestDeduplication";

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


export const pickGroupId = (o) =>
  o?.groupId ?? o?.group_id ?? (typeof o?.group === "number" ? o.group : null);


export function isGroupFromMeta(meta) {
  const v = meta?.group ?? meta?.isGroup ?? meta?.is_group;
  if (typeof v === "string") {
    const s = v.toLowerCase();
    return s === "true" || s === "1" || s === "yes" || s === "y" || s === "on";
  }
  return !!v;
}

const BASE = VITE_ASSIGNMENT_API_DOMAIN;


const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';

export async function selectFinalByUser(assignmentId, studentId, token) {
  const res = await axios.get(
    `${BASE}/assignmentSubmission/selectFinalByUser`,
    {
      params: { assignmentId, studentId },
      headers: { token, 'X-Timezone': getBrowserTimeZone() }
    }
  );
  console.log('[selectFinalByUser]', { assignmentId, studentId, status: res?.status, data: res?.data });

  return res?.data?.code === "200" ? (res.data.data || null) : null;
}

export async function selectGroupFinalByUser(assignmentId, studentId, token) {
  const res = await axios.get(
    `${BASE}/assignmentSubmission/selectGroupFinalByUser`,
    {
      params: { assignmentId, studentId },
      headers: { token, 'X-Timezone': getBrowserTimeZone() }
    }
  );
  console.log('[selectGroupFinalByUser]', { assignmentId, studentId, status: res?.status, data: res?.data });

  return res?.data?.code === "200" ? (res.data.data || null) : null;
}

export async function getAssignmentFinalByUser(assignmentId, studentId, token, isGroup) {
  try {

    return isGroup
      ? await selectGroupFinalByUser(assignmentId, studentId, token)
      : await selectFinalByUser(assignmentId, studentId, token);
  } catch (e) {
    console.warn("[getAssignmentFinalByUser] error:", e?.message || e);
    return null;
  }
}


export const getContentsBySubmissionId = async (submissionId, token) => {
    return deduplicateRequest(`submission-contents-${submissionId}`, async () => {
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
    });
}


export const getAssignmentSubmission = async (assignmentId, userId, token) => {
    return deduplicateRequest(`assignment-submission-${assignmentId}-${userId}`, async () => {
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
    });
}

// handle upload course details content
export const handleAssignmentSubmissionContentUpload = async (
  courseId,
  assignmentSubmissionId,
  contents,
  userId,
  token
) => {
  const fileLikeTypes = ["image", "video", "file", ...ASSIGNMENT_TYPES];

  const tasks = (contents || []).map((block, index) => {
    const isFileLike = fileLikeTypes.includes(block.type);

    if (isFileLike) {
      const formData = new FormData();
      formData.append("file", block.content);
      formData.append("submissionId", assignmentSubmissionId);
      formData.append("category", block.type);
      formData.append("courseId", courseId);
      formData.append("userId", userId);
      // formData.append("isCourseInfo", 0);
      formData.append("analysis", 0);
      formData.append("orderIndex", index);

      return axios
        .post(`${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/addWithFile`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            token: token,
          },
        })
        .then((res) => {
          if (res?.data?.code !== "200") {
            throw new Error(res?.data?.msg || "upload failed");
          }
          return { ok: true, index, type: block.type, id: res?.data?.data?.id ?? null };
        })
        .catch((err) => {
          return {
            ok: false,
            index,
            type: block.type,
            error: err?.response?.data?.msg || err?.message || "network error",
          };
        });
    }

    const payload = {
      submissionId: assignmentSubmissionId,
      type: block.type,
      content: block.content,
      uploadedBy: 10,
      orderIndex: index,
    };

    return axios
      .post(`${VITE_ASSIGNMENT_API_DOMAIN}/submissionContentItem/add`, payload, {
        headers: { token: token },
      })
      .then((res) => {
        if (res?.data?.code !== "200") {
          throw new Error(res?.data?.msg || "text add failed");
        }
        return { ok: true, index, type: block.type, id: res?.data?.data?.id ?? null };
      })
      .catch((err) => {
        return {
          ok: false,
          index,
          type: block.type,
          error: err?.response?.data?.msg || err?.message || "network error",
        };
      });
  });

  const outcomes = await Promise.all(tasks);
  const ok = outcomes.filter((x) => x.ok).length;
  const fail = outcomes.length - ok;

  return { total: outcomes.length, ok, fail, outcomes };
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

export const addAssignmentSubmission = async (submission, userId, assignmentId, token, opts = {}) => {
  const isGroup = !!opts.isGroup;
  const url = isGroup
    ? `${BASE}/assignmentSubmission/addAsGroup`
    : `${BASE}/assignmentSubmission/add`;

  const payload = {
    assignmentId,
    studentId: userId,
    date: formatDateForApi(),
    status: "submit",
    grade: 0,
    comment: "",
    studentComment: submission?.studentComment ?? "",
  };

  const response = await axios.post(url, payload, {
    headers: { token, 'X-Timezone': getBrowserTimeZone() }
  });

  if (response.data.code !== "200") {
    alert("Error creating assignment submission");
    return;
  }
  return response.data.data;
};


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

export async function updateSubmissionGrade(payload, token, opts = {}) {
  const isGroup = !!opts.isGroup;
  const endpoint = isGroup ? "updateGroupGrade" : "updateGrade";
  const res = await axios.put(
    `${BASE}/assignmentSubmission/${endpoint}`,
    payload,
    { headers: { token, 'X-Timezone': getBrowserTimeZone() } }
  );
  console.log('[updateSubmissionGrade]', { endpoint, payload, status: res?.status, data: res?.data });

  if (res?.data?.code !== "200") {
    throw new Error(res?.data?.msg || `${endpoint} failed`);
  }
  return res.data?.data ?? {};
}

export async function getAssignmentById(id, token) {
  const headers = { token, "X-Timezone": tz() };
  /*const candidates = [
    `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectById/${id}`,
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
  */
  const url = `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectById/${id}`;
  const r = await axios.get(url, { headers });
  console.log('[assignment/selectById]', { id, status: r?.status, data: r?.data });

  if (r?.data?.code === "200") return r?.data?.data ?? null;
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

export function fileNameFromUrl(u) {
  if (!u) return "";
  const s = String(u);
  const noQuery = s.split(/[?#]/)[0];
  const segs = noQuery.split("/");
  const last = segs[segs.length - 1] || "";
  try { return decodeURIComponent(last); } catch { return last; }
}

export function guessExt(mime = "", item = {}) {
  const m = String(mime || item?.mime || "").toLowerCase();
  if (m.includes("pdf")) return "pdf";
  if (m.includes("jpeg") || m.includes("jpg")) return "jpg";
  if (m.includes("png")) return "png";
  if (m.includes("gif")) return "gif";
  if (m.includes("mp4")) return "mp4";
  if (m.includes("quicktime") || m.includes("mov")) return "mov";
  if (m.includes("msword")) return "doc";
  if (m.includes("officedocument.word")) return "docx";
  if (m.includes("excel")) return "xls";
  if (m.includes("officedocument.spreadsheet")) return "xlsx";
  if (m.includes("powerpoint")) return "ppt";
  if (m.includes("officedocument.presentation")) return "pptx";
  if (m.includes("plain")) return "txt";
  if (m.includes("zip")) return "zip";

  const pathOrName = (item?.path || item?.url || item?.src || item?.name || "").toLowerCase();
  if (/\.(pdf|jpg|jpeg|png|gif|mp4|mov|docx?|xlsx?|pptx?)$/.test(pathOrName)) {
    return pathOrName.split(".").pop();
  }
  if (String(item?.type).toLowerCase() === "pdf") return "pdf";
  return "";
}

export function ensureDownloadName(item = {}) {
  const base =
    item?.originalName ||
    item?.originName ||
    item?.fileName ||
    item?.filename ||
    item?.name ||
    fileNameFromUrl(item?.path || item?.url || item?.src || "") ||
    "download";

  if (/\.[a-z0-9]{1,8}$/i.test(base)) return base;

  const ext = guessExt(item?.mime, item);
  return ext ? `${base}.${ext}` : base;
}



export function parseApiDate(input) {
  if (!input) return null;
  if (input instanceof Date) return isNaN(input.getTime()) ? null : input;

  const s = String(input).trim().replace("T", " ").replace("Z", "");
  const m = s.match(
    /^(\d{4})-(\d{2})-(\d{2})[ ](\d{2}):(\d{2})(?::(\d{2}))?$/
  );
  if (m) {
    const [, Y, M, D, h, mi, se = "0"] = m;
    return new Date(
      Number(Y),
      Number(M) - 1,
      Number(D),
      Number(h),
      Number(mi),
      Number(se)
    );
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

export function formatShortDateTime(dateLike) {
  const d = parseApiDate(dateLike);
  if (!d) return "-";
  const s = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return s.replace(",", " ·");
}


function isoDurationToMinutes(str) {
  if (!str) return null;
  const m = /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i
    .exec(String(str).trim());
  if (!m) return null;
  const days = parseFloat(m[1] || "0");
  const hours = parseFloat(m[2] || "0");
  const mins = parseFloat(m[3] || "0");
  const secs = parseFloat(m[4] || "0");

  return Math.round(days * 1440 + hours * 60 + mins + secs / 60);
}

export function formatLateDuration(value) {
  if (value == null || value === "") return "-";

  let totalMinutes = null;

  if (typeof value === "string" && /^P/i.test(value)) {
    totalMinutes = isoDurationToMinutes(value);
  } else if (typeof value === "number" && isFinite(value)) {
    totalMinutes = Math.round(value / 60);
  } else if (typeof value === "string" && /^\d+(\.\d+)?$/.test(value)) {
    totalMinutes = Math.round(parseFloat(value));
  }

  if (totalMinutes == null) return String(value);

  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;

  const pad2 = (n) => String(n).padStart(2, "0");

  if (days > 0) {
    return mins > 0
      ? `${days} day(s) ${pad2(hours)} hour(s) ${pad2(mins)} min(s)`
      : `${days} day(s) ${pad2(hours)} hour(s)`;
  }
  if (hours > 0) {
    return mins > 0 ? `${hours} hour(s) ${pad2(mins)} min(s)` : `${hours} hour(s)`;
  }
  return `${mins} min(s)`;
}


export async function sendSubmissionEmail(submissionId, token) {
  const headers = {
    token,
    "X-Timezone": Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Los_Angeles",
  };
  const base = String(VITE_ASSIGNMENT_API_DOMAIN).replace(/\/+$/, "");
  const url = `${base}/assignmentSubmission/sendSubmissionEmail/${submissionId}`;

  try {
    const res = await axios.post(url, null, { headers });
    if (res?.data?.code === "200" || res?.status === 200) {
      return res?.data?.data ?? true;
    }
    throw new Error(res?.data?.msg || "send email failed");
  } catch (e) {
    try {
      const r2 = await axios.get(url, { headers });
      if (r2?.data?.code === "200" || r2?.status === 200) {
        return r2?.data?.data ?? true;
      }
      throw new Error(r2?.data?.msg || "send email failed (GET)");
    } catch (e2) {
      console.error("sendSubmissionEmail failed:", e2?.message || e?.message || e2);
      throw e2;
    }
  }
}

export async function getGroupNameById(groupId, token) {
  if (groupId == null) return null;
  const url = `${VITE_ASSIGNMENT_API_DOMAIN}/grouping/selectById/${groupId}`;
  const res = await axios.get(url, {
    headers: { token, 'X-Timezone': getBrowserTimeZone() }
  });
  if (res?.data?.code === "200" && res?.data?.data) {
    const d = res.data.data;
    return d.groupName || d.title || null;
  }
  return null;
}

export async function getGroupingNameById(groupId, token) {
  if (groupId == null) return null;
  try {
    const url = `${VITE_ASSIGNMENT_API_DOMAIN}/grouping/selectById/${groupId}`;
    const res = await axios.get(url, {
      headers: { token, 'X-Timezone': getBrowserTimeZone() },
    });
    if (res?.data?.code === "200" && res?.data?.data) {
      const d = res.data.data;
      return d.groupName || d.title || null;
    }
  } catch (e) {
    console.warn("getGroupingNameById failed:", e?.response?.status || "", e?.message || "");
  }
  return null;
}



export async function getGroupIdForUser(assignmentId, studentId, token) {
  const res = await axios.get(`${BASE}/assignmentSubmission/selectGroupFinalByUser`, {
    params: { assignmentId, studentId },
    headers: { token, 'X-Timezone': getBrowserTimeZone() },
  });
  if (res?.data?.code === "200") {
    const d = res.data.data || {};
    return d.groupId ?? d.group_id ?? d.group ?? null;
  }
  return null;
}

export async function getGroupNameByGroupingId(groupingId, token) {
  if (!groupingId) return null;
  const res = await axios.get(`${BASE}/grouping/selectById/${groupingId}`, {
    headers: { token, 'X-Timezone': getBrowserTimeZone() },
  });
  if (res?.data?.code === "200") {
    const d = res.data.data || {};
    return d.groupName || d.title || null;
  }
  return null;
}

export async function getGroupNameForUser(assignmentId, userId, token) {
  try {
    const g = await selectGroupFinalByUser(assignmentId, userId, token);
    const gid = g?.groupId ?? g?.group_id ?? (typeof g?.group === "number" ? g.group : null);
    if (gid != null) return await getGroupingNameById(gid, token);
  } catch (e) {
    console.warn("getGroupNameForUser failed:", e?.message || e);
  }
  return null;
}
