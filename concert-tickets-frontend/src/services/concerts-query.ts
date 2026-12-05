import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Concert } from "@/types/concert";

/** Every concert (full ones too). */
export const concertsQuery = queryOptions({
  queryKey: ["concerts"],
  queryFn: () => api<Concert[]>("/concerts"),
});
