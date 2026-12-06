import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AdminStats } from "@/types/admin-stats";

export const adminStatsQuery = queryOptions({
  queryKey: ["admin", "stats"],
  queryFn: () => api<AdminStats>("/admin/stats"),
});
