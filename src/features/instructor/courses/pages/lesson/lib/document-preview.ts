import type { ResourceResponse } from "@/entities/viewmodels/resource-response";

const OFFICE_EXTENSIONS = new Set([
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
]);

const getExtension = (resource: ResourceResponse, url: URL) => {
  const source = resource.title?.trim() || url.pathname.split("/").at(-1) || "";
  const cleanSource = source.split(/[?#]/, 1)[0];
  const dotIndex = cleanSource.lastIndexOf(".");
  return dotIndex >= 0 ? cleanSource.slice(dotIndex + 1).toLowerCase() : "";
};

export interface DocumentPreviewInfo {
  embedUrl: string | null;
  extension: string;
  sourceUrl: string;
}

export const getDocumentPreviewInfo = (
  resource: ResourceResponse | undefined,
): DocumentPreviewInfo | null => {
  if (!resource?.url?.trim()) return null;

  try {
    const url = new URL(resource.url);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;

    const sourceUrl = url.toString();
    const extension = getExtension(resource, url);
    if (extension === "pdf") {
      return { embedUrl: sourceUrl, extension, sourceUrl };
    }
    if (OFFICE_EXTENSIONS.has(extension)) {
      return {
        embedUrl: `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(sourceUrl)}`,
        extension,
        sourceUrl,
      };
    }

    return { embedUrl: null, extension, sourceUrl };
  } catch {
    return null;
  }
};
