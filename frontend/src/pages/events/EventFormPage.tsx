/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Icon } from "@iconify/react";
import {
  useCreateEvent,
  useEvent,
  useUpdateEvent,
} from "../../hooks/useEvents";
import { useCategories } from "../../hooks/useCategories";
import { PageSpinner } from "../../components/ui/Spinner";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { cn } from "../../utils/cn";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  capacity: z.coerce.number().int().positive("Must be a positive number"),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]),
  registrationOpen: z.boolean(),
  publicSlug: z.string().optional(),
  recurringFrequency: z.enum(["", "DAILY", "WEEKLY", "MONTHLY"]).optional(),
  recurringInterval: z.coerce.number().int().positive().optional(),
  recurringEndDate: z.string().optional(),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export function EventFormPage() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();

  const { data: event, isLoading } = useEvent(id ?? "");
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent(id ?? "");
  const {categoriesQuery } = useCategories();
  const categories = categoriesQuery.data ?? [];

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, undefined, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: "DRAFT",
      registrationOpen: true,
      startTime: "09:00",
      endTime: "17:00",
      capacity: 100,
      recurringFrequency: "",
    },
  });

  const recurringFrequency = watch("recurringFrequency");

  useEffect(() => {
    if (event && isEditing) {
      reset({
        title: event.title,
        description: event.description ?? "",
        location: event.location,
        date: event.date.split("T")[0],
        startTime: event.startTime,
        endTime: event.endTime,
        capacity: event.capacity,
        status: event.status,
        registrationOpen: event.registrationOpen,
        publicSlug: event.publicSlug ?? "",
        recurringFrequency: (event.recurringFrequency as any) ?? "",
        recurringInterval: event.recurringInterval,
        recurringEndDate: event.recurringEndDate?.split("T")[0] ?? "",
      });
      setSelectedCategories(event.category?.map((c) => c.id) ?? []);
      if (event.coverImage) setCoverPreview(event.coverImage);
    }
  }, [event, isEditing, reset]);

  const toggleCategory = (catId: string) =>
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId],
    );

  async function onSubmit(values: FormValues) {
    const payload: Record<string, any> = {
      ...values,
      categoryIds: selectedCategories,
      ...(coverFile && { coverImage: coverFile }),
      ...(values.recurringFrequency === "" && {
        recurringFrequency: undefined,
      }),
    };

    if (isEditing) {
      await updateEvent.mutateAsync(payload);
      navigate(`/events/${id}`);
    } else {
      const created = await createEvent.mutateAsync(payload);
      navigate(`/events/${created.id}`);
    }
  }

  if (isEditing && isLoading) return <PageSpinner />;

  const mutation = isEditing ? updateEvent : createEvent;

  return (
    <div className="space-y-6 max-w-2xl">
      <Header
        title={isEditing ? "Edit Event" : "New Event"}
        description={
          isEditing
            ? "Update event details"
            : "Fill in the details to create a new event"
        }
        actions={
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <Icon icon="mingcute:arrow-left-line" className="h-4 w-4" />
            Back
          </Button>
        }
      />

      {mutation.error && (
        <div className="rounded-md border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {(mutation.error as any)?.response?.data?.message ??
            "Something went wrong"}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Basic Info */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Basic Info
          </p>

          <Input
            label="Event Title"
            placeholder="React Summit 2025"
            error={errors.title?.message}
            {...register("title")}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Brief description of the event..."
              className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 hover:border-gray-300 transition-colors resize-none"
              {...register("description")}
            />
          </div>

          <Input
            label="Location"
            placeholder="Tech Hub Auditorium, Floor 3"
            error={errors.location?.message}
            {...register("location")}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date"
              type="date"
              error={errors.date?.message}
              {...register("date")}
            />
            <Input
              label="Capacity"
              type="number"
              min={1}
              error={errors.capacity?.message}
              {...register("capacity")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Time"
              type="time"
              error={errors.startTime?.message}
              {...register("startTime")}
            />
            <Input
              label="End Time"
              type="time"
              error={errors.endTime?.message}
              {...register("endTime")}
            />
          </div>

          <Input
            label="Public Slug"
            placeholder="react-summit-2025 (auto-generated if blank)"
            {...register("publicSlug")}
          />
        </div>

        {/* Status */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Status & Visibility
          </p>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Status"
              {...register("status")}
              options={[
                { label: "Draft", value: "DRAFT" },
                { label: "Published", value: "PUBLISHED" },
                { label: "Completed", value: "COMPLETED" },
                { label: "Cancelled", value: "CANCELLED" },
              ]}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Registration
              </label>
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded accent-brand-600"
                  {...register("registrationOpen")}
                />
                <span className="text-sm text-slate-700">
                  Registration is open
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Cover Image
          </p>

          <div className="flex items-center gap-4">
            {coverPreview && (
              <img
                src={coverPreview}
                alt="Preview"
                className="w-28 h-16 rounded-lg object-cover border border-slate-100 shrink-0"
              />
            )}
            <label className="flex flex-col items-center justify-center flex-1 h-16 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-brand-400 transition-colors">
              <Icon
                icon="mingcute:upload-2-line"
                className="w-5 h-5 text-slate-400"
              />
              <span className="text-xs text-slate-400 mt-1">
                JPG, PNG, WebP — max 5MB
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setCoverFile(file);
                  setCoverPreview(URL.createObjectURL(file));
                }}
              />
            </label>
          </div>
        </div>

        {/* Categories */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Categories
          </p>

          {categories.length === 0 ? (
            <p className="text-sm text-slate-400">No categories yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                    selectedCategories.includes(cat.id)
                      ? "text-white border-transparent"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300",
                  )}
                  style={
                    selectedCategories.includes(cat.id)
                      ? { backgroundColor: cat.color, borderColor: cat.color }
                      : {}
                  }
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recurring */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Recurring Schedule
          </p>

          <Select
            label="Repeat Frequency"
            {...register("recurringFrequency")}
            options={[
              { label: "Does not repeat", value: "" },
              { label: "Daily", value: "DAILY" },
              { label: "Weekly", value: "WEEKLY" },
              { label: "Monthly", value: "MONTHLY" },
            ]}
          />

          {recurringFrequency && recurringFrequency !== null && (
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Repeat every (n)"
                type="number"
                min={1}
                placeholder="1"
                {...register("recurringInterval")}
              />
              <Input
                label="End Date"
                type="date"
                {...register("recurringEndDate")}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Create Event"}
          </Button>
        </div>
      </form>
    </div>
  );
}
