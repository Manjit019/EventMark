import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Icon } from "@iconify/react";
import {
  useParticipant,
  useCreateParticipant,
  useUpdateParticipant,
} from "../../hooks/useParticipants";
import { Header } from "../../components/layout/Header";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { PageSpinner } from "../../components/ui/Spinner";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().optional(),
  organization: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function ParticipantFormPage() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();

  const { data: participant, isLoading } = useParticipant(id ?? "");
  const createParticipant = useCreateParticipant();
  const updateParticipant = useUpdateParticipant(id ?? "");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (participant && isEditing) {
      reset({
        name: participant.name,
        email: participant.email,
        phone: participant.phone ?? "",
        organization: participant.organization ?? "",
      });
    }
  }, [participant, isEditing, reset]);

  async function onSubmit(values: FormValues) {
    if (isEditing) {
      await updateParticipant.mutateAsync(values);
      navigate(`/participants/${id}`);
    } else {
      const created = await createParticipant.mutateAsync(values);
      navigate(`/participants/${created.id}`);
    }
  }

  if (isEditing && isLoading) return <PageSpinner />;

  const mutation = isEditing ? updateParticipant : createParticipant;

  return (
    <div className="space-y-6 max-w-xl">
      <Header
        title={isEditing ? "Edit Participant" : "New Participant"}
        description={
          isEditing
            ? "Update participant details"
            : "Add a new participant to the system"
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
          className="space-y-4"
          noValidate
        >
          <Input
            label="Full Name"
            placeholder="Sam Torres"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Email"
            type="email"
            placeholder="sam@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Phone"
            type="tel"
            placeholder="+1-555-0101"
            {...register("phone")}
          />
          <Input
            label="Organization"
            placeholder="Buildify Inc."
            {...register("organization")}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {isEditing ? "Save Changes" : "Add Participant"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
