import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { useAuth } from "../../providers/AuthProvider";
import { Icon, InlineIcon } from "@iconify/react";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(values: FormValues) {
    setServerError("");
    try {
      await login(values.email, values.password);
      navigate("/");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Something went wrong. Please try again.";
      setServerError(msg);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-white border-r border-gray-100 p-12">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md ">
            <Icon
              icon="solar:qr-code-bold-duotone"
              width={22}
              className="text-brand-600"
            />
          </div>
          <span className="text-sm font-semibold text-brand-500">EventMark</span>
        </div>

        <div>
          <h2 className="text-4xl font-semibold text-gray-900 leading-snug">
            Attendance tracking,
            <br />
            done right.
          </h2>
          <p className="mt-4 text-gray-500 text-sm leading-relaxed max-w-xs">
            Generate QR codes for every registration, scan at the door, and get
            real-time attendance reports — no paper, no guesswork.
          </p>

          <div className="mt-10 space-y-4">
            {[
              {
                label: "Instant QR Generation",
                desc: "Every registration gets a unique, secure QR code.",
              },
              {
                label: "Duplicate Prevention",
                desc: "Each code can only be scanned once per event.",
              },
              {
                label: "Live Statistics",
                desc: "Attendance rates and counts update in real time.",
              },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50">
                  <svg
                    className="h-3 w-3 text-brand-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {item.label}
                  </p>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-300">© 2027 EventMark</p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="flex items-center gap-2.5 sm:hidden mb-10">
          <div className="flex h-8 w-8 items-center justify-center rounded-md ">
            <Icon
              icon="solar:qr-code-bold-duotone"
              width={22}
              className="text-brand-600"
            />
          </div>
          <span className="text-sm font-semibold text-gray-900">QR Attend</span>
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-xl font-semibold text-gray-900">Sign in</h1>
            <p className="mt-1 text-sm text-gray-500">
              Enter your credentials to access the dashboard.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            {serverError && (
              <div className="rounded-md border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {serverError}
              </div>
            )}

            <Input
              label="Email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`w-full rounded-md border bg-white px-3 py-2 pr-10 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 ${
                    errors.password
                      ? "border-red-400"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
                    </svg>
                  ) : (
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isSubmitting}
              icon={<InlineIcon icon={"solar:login-3-linear"} />}
            >
              Sign in
            </Button>
          </form>

          <div className="mt-8 rounded-md border border-gray-100 bg-white p-4">
            <p className="text-xs font-medium text-gray-500 mb-3">
              Demo credentials
            </p>
            <div className="space-y-2">
              {[
                { role: "Super Admin", email: "alex@qrattend.com" },
                { role: "Admin", email: "jamie@qrattend.com" },
                { role: "Staff", email: "morgan@qrattend.com" },
              ].map((cred) => (
                <div
                  key={cred.email}
                  className="flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-medium text-gray-700">
                      {cred.role}
                    </span>
                    <span className="ml-2 text-xs text-gray-400">
                      {cred.email}
                    </span>
                  </div>
                  <span className="text-xs text-gray-300 font-mono">
                    password123
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
