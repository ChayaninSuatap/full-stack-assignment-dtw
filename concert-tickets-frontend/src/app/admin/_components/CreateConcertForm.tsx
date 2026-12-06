"use client";

import type { FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Save, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { createConcertSchema } from "@/lib/form-schemas/create-concert";
import { adminStatsQuery } from "@/services/admin-stats-query";
import { concertsQuery } from "@/services/concerts-query";
import { createConcertMutation } from "../_services/create-concert-mutation";

interface CreateConcertFormProps {
  onCreated: () => void;
}

export const CreateConcertForm: FC<CreateConcertFormProps> = ({
  onCreated,
}) => {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createConcertSchema),
    defaultValues: { name: "", description: "" },
  });

  const create = useMutation({
    ...createConcertMutation,
    onSuccess: () => {
      void queryClient.invalidateQueries(concertsQuery);
      void queryClient.invalidateQueries(adminStatsQuery);
      toast.success("Create successfully");
      onCreated();
    },
  });
  const onSubmit = handleSubmit((values) => create.mutate(values));

  return (
    <Card className="gap-6 py-6 [--card-spacing:--spacing(6)] sm:py-10 sm:[--card-spacing:--spacing(10)]">
      <CardHeader className="border-b pb-6">
        <CardTitle className="text-3xl font-semibold text-cta sm:text-4xl">
          Create
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={onSubmit}
          noValidate
          className="grid gap-6 sm:grid-cols-2"
        >
          <Field data-invalid={errors.name ? true : undefined}>
            <FieldLabel htmlFor="concert-name" className="text-base sm:text-lg">
              Concert Name
            </FieldLabel>
            <Input
              id="concert-name"
              placeholder="Please input concert name"
              className="h-12 bg-card text-base md:text-base"
              aria-invalid={errors.name ? true : undefined}
              {...register("name")}
            />
            <FieldError>{errors.name?.message}</FieldError>
          </Field>
          <Field data-invalid={errors.totalSeats ? true : undefined}>
            <FieldLabel
              htmlFor="concert-seats"
              className="text-base sm:text-lg"
            >
              Total of seat
            </FieldLabel>
            <InputGroup className="h-12 bg-card">
              <InputGroupInput
                id="concert-seats"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder="500"
                className="h-full text-base md:text-base"
                aria-invalid={errors.totalSeats ? true : undefined}
                {...register("totalSeats", { valueAsNumber: true })}
              />
              <InputGroupAddon align="inline-end">
                <User className="size-5" />
              </InputGroupAddon>
            </InputGroup>
            <FieldError>{errors.totalSeats?.message}</FieldError>
          </Field>
          <Field
            data-invalid={errors.description ? true : undefined}
            className="sm:col-span-2"
          >
            <FieldLabel
              htmlFor="concert-description"
              className="text-base sm:text-lg"
            >
              Description
            </FieldLabel>
            <Textarea
              id="concert-description"
              placeholder="Please input description"
              className="min-h-28 bg-card text-base md:text-base"
              aria-invalid={errors.description ? true : undefined}
              {...register("description")}
            />
            <FieldError>{errors.description?.message}</FieldError>
          </Field>
          <div className="flex justify-end sm:col-span-2">
            <Button
              type="submit"
              size="lg"
              disabled={create.isPending}
              aria-busy={create.isPending}
              className="h-12 w-full px-6 text-lg bg-cta text-cta-foreground hover:bg-cta/90 sm:w-auto"
            >
              {create.isPending ? <Spinner className="size-5" /> : <Save />}
              Save
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
