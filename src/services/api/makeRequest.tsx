import type { ApiResponse, MakeRequestParams } from "@/types/makeRequest";
import { HEADER_WITH_JSON_AND_TOKEN, HEADER_WITH_JSON } from "@/utils/headers";
import axios, { type AxiosRequestConfig } from "axios";
import { authStore } from "@/store/auth.store";
import { setLoading } from "@/store/slice/ui.slice";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5249/api";

const makeRequest = async <T,>({
  pathname,
  method,
  values,
  params,
  token,
  showLoader = true,
}: MakeRequestParams): Promise<ApiResponse<T> | undefined> => {
  if (showLoader) {
    authStore.dispatch(setLoading(true));
  }

  // Auto-inject token from store if not provided
  const authToken = token || (authStore.getState() as any).auth?.user?.token;

  try {
    const response = await axios({
      method,
      url: `${BASE_URL}/${pathname}`,
      headers: authToken ? HEADER_WITH_JSON_AND_TOKEN(authToken) : HEADER_WITH_JSON,
      params,
      data: values,
    } as AxiosRequestConfig);

    return { ...response.data };
  } catch (error: any) {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      throw error.response.data || new Error(`Server error: ${error.response.status}`);
    } else if (error.request) {
      // The request was made but no response was received
      throw new Error("Network error: No response from server. Check your connection and API URL.");
    } else {
      // Something happened in setting up the request that triggered an Error
      throw new Error(error.message || "Something went wrong");
    }
  } finally {
    if (showLoader) {
      authStore.dispatch(setLoading(false));
    }
  }
};
export default makeRequest;



