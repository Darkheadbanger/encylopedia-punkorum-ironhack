// What to show when a request fails: the server's own message ("A band needs a
// name."), or the fallback when no server answered at all.

export const errorMessage = (error: unknown, fallback: string) =>
  (error as { response?: { data?: { error?: string } } })?.response?.data?.error || fallback;
