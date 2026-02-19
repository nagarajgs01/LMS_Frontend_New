import { ApiClient } from "@/apis/api-client";

export const V2ApiClient8083 = new ApiClient({
  baseURL:
    import.meta.env.VITE_STATIC_BASE_URL +
    ":8083" +
    import.meta.env.VITE_BASE_PATH,
  timeout: 10000,
  withCredentials: true,
});
