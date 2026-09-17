import axios, { type AxiosInstance } from "axios";
import { appConfig } from "@/shared/config";
import { attachInterceptors } from "./interceptors";

const createApiClient = (baseURL: string): AxiosInstance =>
  attachInterceptors(
    axios.create({
      baseURL,
      timeout: appConfig.api.timeout,
      withCredentials: false,
      headers: {
        Accept: "application/json",
      },
    }),
  );

export const authApiClient = createApiClient(appConfig.api.auth);
export const paymentApiClient = createApiClient(appConfig.api.payment);
export const systemApiClient = createApiClient(appConfig.api.system);
export const courseApiClient = createApiClient(appConfig.api.course);

export const apiClients = {
  auth: authApiClient,
  payment: paymentApiClient,
  system: systemApiClient,
  course: courseApiClient,
} as const;
