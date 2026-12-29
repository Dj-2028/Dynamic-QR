import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { ApiError, getErrorMessage } from "@/lib/api";
import { useDocumentTitle } from "@/hooks/useUtils";

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(80),
    email: z.string().trim().toLowerCase().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  useDocumentTitle("Create Account");
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);
    try {
      await authRegister({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError(getErrorMessage(err));
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Logo className="justify-center" />
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-ink">Create your account</h2>
        <p className="mt-2 text-sm text-muted">
          Start generating dynamic and static QR codes in seconds.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="card p-6 sm:p-8 shadow-lift">
          {formError && (
            <div className="mb-5 rounded-xl border border-danger-500/20 bg-danger-50 p-3.5 text-sm text-danger-600 animate-fade-in" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field id="reg-name" label="Full name" error={errors.name?.message}>
              <Input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Alex Morgan"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
            </Field>

            <Field id="reg-email" label="Email address" error={errors.email?.message}>
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
            </Field>

            <Field id="reg-password" label="Password" hint="At least 8 characters" error={errors.password?.message}>
              <Input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
            </Field>

            <Field id="reg-confirm-password" label="Confirm password" error={errors.confirmPassword?.message}>
              <Input
                id="reg-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-invalid={!!errors.confirmPassword}
                {...register("confirmPassword")}
              />
            </Field>

            <div className="pt-2">
              <Button type="submit" variant="primary" loading={isSubmitting} className="w-full justify-center" id="register-submit">
                <span>Create account</span>
                <ArrowRight className="size-4 ml-1" />
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-ink hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
