/** `12/09/2024 15:00:00` (day first, 24-hour, local time). */
export const formatDateTime = (iso: string): string => {
  const date = new Date(iso);
  return `${date.toLocaleDateString("en-GB")} ${date.toLocaleTimeString("en-GB")}`;
};
