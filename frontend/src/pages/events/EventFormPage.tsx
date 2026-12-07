import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Icon } from "@iconify/react";
import { useCreateEvent, useEvent, useUpdateEvent } from "../../hooks/useEvents";
import { PageSpinner } from "../../components/ui/Spinner";
import { Header } from "../../components/layout/Header";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";


const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  capacity: z.coerce.number().int().positive("Must be a positive number"),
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

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, undefined, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      startTime: "09:00",
      endTime: "17:00",
      capacity: 100,
    },
  });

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
      });
    }
  }, [event, isEditing, reset]);

  async function onSubmit(values: FormValues) {
    if (isEditing) {
      await updateEvent.mutateAsync(values);
      navigate(`/events/${id}`);
    } else {
      const created = await createEvent.mutateAsync(values);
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
          {(mutation.error as { response?: { data?: { message?: string } } })
            ?.response?.data?.message ?? "Something went wrong"}
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white p-6">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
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
    </div>
  );
}
