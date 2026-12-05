import { mutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { CreateConcertValues } from "@/lib/form-schemas/create-concert";

export const createConcertMutation = mutationOptions({
  mutationFn: (values: CreateConcertValues) =>
    api("/admin/concerts", { method: "POST", body: values }),
});
