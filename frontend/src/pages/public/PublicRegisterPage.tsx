import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Icon } from "@iconify/react";
import { getPublicEvent, publicRegister } from "../../api/public";
import type { PublicEvent, PublicRegistrationResult } from "../../api/public";
import type { CustomField } from "../../types";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { Spinner } from "../../components/ui/Spinner";
import { formatDate } from "../../utils/format";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  organization: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function CustomFieldInput({
  field,
  value,
  onChange,
}: {
  field: CustomField;
  value: string;
  onChange: (val: string) => void;
}) {
  if (field.fieldType === "SELECT") {
    const options = (field.options ?? "").split(",").map((o) => ({
      label: o.trim(),
      value: o.trim(),
    }));
    return (
      <Select
        label={field.label + (field.required ? " *" : "")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={[{ label: "Select an option", value: "" }, ...options]}
      />
    );
  }

  if (field.fieldType === "CHECKBOX") {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          className="w-4 h-4 rounded accent-brand-600"
          checked={value === "true"}
          onChange={(e) => onChange(e.target.checked ? "true" : "false")}
        />
        <span className="text-sm text-slate-700">
          {field.label}
          {field.required && " *"}
        </span>
      </label>
    );
  }

  return (
    <Input
      label={field.label + (field.required ? " *" : "")}
      type={field.fieldType === "NUMBER" ? "number" : "text"}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function SuccessScreen({ result }: { result: PublicRegistrationResult }) {
  return (
    <div className="text-center space-y-6">
      <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto">
        <Icon
          icon="mingcute:check-circle-fill"
          className="w-8 h-8 text-green-500"
        />
      </div>

      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          You're registered!
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          A confirmation email with your QR code has been sent to{" "}
          <span className="font-medium text-slate-700">
            {result.participant.email}
          </span>
        </p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-3 text-left">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Icon icon="mingcute:calendar-line" className="w-4 h-4 shrink-0" />
          <span>{result.event.date}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Icon icon="mingcute:location-line" className="w-4 h-4 shrink-0" />
          <span>{result.event.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Icon icon="mingcute:key-2-line" className="w-4 h-4 shrink-0" />
          <span className="font-mono text-xs bg-slate-50 px-2 py-1 rounded">
            {result.token}
          </span>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="rounded-2xl border border-gray-100 bg-white p-4 inline-block">
          <img
            src={result.qrDataURL}
            alt="Your QR Code"
            className="w-48 h-48"
          />
          <p className="text-xs text-slate-400 text-center mt-2">
            Present this at the entrance
          </p>
        </div>
      </div>

      <a
        href={result.qrDataURL}
        download={`${result.event.title}-qr.png`}
        className="inline-flex items-center gap-2 text-sm text-brand-600 hover:text-brand-700 font-medium"
      >
        <Icon icon="mingcute:download-2-line" className="w-4 h-4" />
        Download QR Code
      </a>
    </div>
  );
}

export function PublicRegisterPage() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicRegistrationResult | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!slug) return;
    getPublicEvent(slug)
      .then(setEvent)
      .catch(() => setFetchError("Event not found or no longer available."));
  }, [slug]);

  const validateCustomFields = (fields: CustomField[]): boolean => {
    const errs: Record<string, string> = {};
    fields.forEach((f) => {
      if (f.required && !fieldValues[f.id]) {
        errs[f.id] = `${f.label} is required`;
      }
    });
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onSubmit = async (values: FormValues) => {
    if (!event || !slug) return;
    if (!validateCustomFields(event.customFields ?? [])) return;

    setSubmitError(null);

    const fieldResponses = Object.entries(fieldValues)
      .filter(([, val]) => val !== "")
      .map(([customFieldId, value]) => ({ customFieldId, value }));

    try {
      const res = await publicRegister(slug, { ...values, fieldResponses });
      setResult(res);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setSubmitError(
        err.response?.data?.message ?? "Registration failed. Please try again.",
      );
    }
  };

  if (fetchError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <Icon
            icon="mingcute:alert-octagon-line"
            className="w-12 h-12 text-slate-300 mx-auto"
          />
          <p className="text-slate-600">{fetchError}</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Event Header */}
        <div className="rounded-2xl border border-gray-100 bg-white overflow-hidden">
          {event.coverImage && (
            <img
              src={event.coverImage}
              alt={event.title}
              className="w-full h-40 object-cover"
            />
          )}
          <div className="p-6 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {event.category?.map((cat) => (
                <span
                  key={cat.id}
                  className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
                  style={{ backgroundColor: cat.color }}
                >
                  {cat.name}
                </span>
              ))}
            </div>
            <h1 className="text-xl font-semibold text-slate-900">
              {event.title}
            </h1>
            {event.description && (
              <p className="text-sm text-slate-500">{event.description}</p>
            )}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Icon
                  icon="mingcute:calendar-line"
                  className="w-4 h-4 shrink-0 text-slate-400"
                />
                {formatDate(event.date)} · {event.startTime} – {event.endTime}
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Icon
                  icon="mingcute:location-line"
                  className="w-4 h-4 shrink-0 text-slate-400"
                />
                {event.location}
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Icon
                  icon="mingcute:group-line"
                  className="w-4 h-4 shrink-0 text-slate-400"
                />
                {event._count?.registrations ?? 0} / {event.capacity} registered
              </div>
            </div>
          </div>
        </div>

        {/* Registration Form or Success */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          {result ? (
            <SuccessScreen result={result} />
          ) : !event.registrationOpen ? (
            <div className="text-center py-6 space-y-2">
              <Icon
                icon="mingcute:lock-line"
                className="w-10 h-10 text-slate-300 mx-auto"
              />
              <p className="text-slate-600 font-medium">
                Registration is closed
              </p>
              <p className="text-sm text-slate-400">
                This event is no longer accepting registrations.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              noValidate
            >
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                Your Details
              </p>

              <Input
                label="Full Name *"
                placeholder="John Doe"
                error={errors.name?.message}
                {...register("name")}
              />
              <Input
                label="Email Address *"
                type="email"
                placeholder="john@example.com"
                error={errors.email?.message}
                {...register("email")}
              />
              <Input
                label="Phone Number"
                type="tel"
                placeholder="+1-555-0100"
                {...register("phone")}
              />
              <Input
                label="Organization"
                placeholder="Your company or university"
                {...register("organization")}
              />

              {(event.customFields ?? []).length > 0 && (
                <>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest pt-2">
                    Additional Info
                  </p>
                  {(event.customFields ?? [])
                    .sort((a, b) => a.order - b.order)
                    .map((field) => (
                      <div key={field.id}>
                        <CustomFieldInput
                          field={field}
                          value={fieldValues[field.id] ?? ""}
                          onChange={(val) =>
                            setFieldValues((prev) => ({
                              ...prev,
                              [field.id]: val,
                            }))
                          }
                        />
                        {fieldErrors[field.id] && (
                          <p className="text-xs text-red-500 mt-1">
                            {fieldErrors[field.id]}
                          </p>
                        )}
                      </div>
                    ))}
                </>
              )}

              {submitError && (
                <div className="rounded-md border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {submitError}
                </div>
              )}

              <Button type="submit" loading={isSubmitting} className="w-full">
                Register Now
              </Button>
            </form>
          )}
        </div>

        <p className="text-center text-2xs text-slate-300">
          Your data is safe and will not be shared with third parties.
        </p>
        <p className="text-center text-xs text-slate-400">
          Powered by <a href="/" target="_blank" className="text-brand-500  hover:underline">EventMark</a>
        </p>
      </div>
    </div>
  );
}
