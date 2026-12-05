import type { Role } from "@/types/role";

export const homeFor = (role: Role): string => {
  return role === "ADMIN" ? "/admin" : "/user";
};
