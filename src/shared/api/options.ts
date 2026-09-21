import type { AxiosProgressEvent } from "axios";

export interface ApiCallOptions {
  signal?: AbortSignal;
}

export interface UploadApiCallOptions extends ApiCallOptions {
  onUploadProgress?: (event: AxiosProgressEvent) => void;
  timeout?: number;
}
