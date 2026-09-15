type PathParameter = string | number;

/**
 * Replaces `:param` segments and fails early when an endpoint is called without
 * all required path parameters.
 */
export const buildEndpoint = (
  template: string,
  parameters: Record<string, PathParameter> = {},
) => {
  const endpoint = Object.entries(parameters).reduce(
    (path, [key, value]) =>
      path.replace(`:${key}`, encodeURIComponent(String(value))),
    template,
  );

  const missingParameter = endpoint.match(/:[A-Za-z0-9_]+/)?.[0];
  if (missingParameter) {
    throw new Error(`Missing endpoint parameter: ${missingParameter.slice(1)}`);
  }

  return endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
};
