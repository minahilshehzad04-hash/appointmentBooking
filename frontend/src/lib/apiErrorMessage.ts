interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string | string[]>;
    };
  };
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  const response = (error as ApiErrorResponse | null)?.response;
  const validationErrors = response?.data?.errors;

  if (validationErrors) {
    return Object.values(validationErrors)
      .flatMap((messages) => Array.isArray(messages) ? messages : [messages])
      .join(" ");
  }

  return response?.data?.message || fallback;
}
