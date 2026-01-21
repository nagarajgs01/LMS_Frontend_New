import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

//Backend API response wrapper
 
export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}

//Creates an axios instance with the given access token

export const createApiClient = (accessToken: string): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      token: accessToken,
    },
  });


  // Response interceptor to unwrap the data
  client.interceptors.response.use(
    (response: AxiosResponse<ApiResponse<unknown>>) => {
      return response;
    },
    (error) => {
     
      if (error.response) {
        const { status, data } = error.response;
        console.error(`API Error [${status}]:`, data?.msg || error.message);
      }
      return Promise.reject(error);
    }
  );

  return client;
};

//Extracts data from the API response wrapper
 
export const unwrapResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  return response.data.data;
};
