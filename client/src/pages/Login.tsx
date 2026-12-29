import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  useDocumentTitle("Sign In");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/dashboard";

  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
    try {
      await login(values);
      navigate(from, { replace: true });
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
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-ink">Sign in to your account</h2>
        <p className="mt-2 text-sm text-muted">
          Manage your dynamic QR codes and view analytics.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="card p-6 sm:p-8 shadow-lift">
          {formError && (
            <div className="mb-5 rounded-xl border border-danger-500/20 bg-danger-50 p-3.5 text-sm text-danger-600 animate-fade-in" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4.5" noValidate>
            <Field id="login-email" label="Email address" error={errors.email?.message}>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
            </Field>

            <Field id="login-password" label="Password" error={errors.password?.message}>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
            </Field>

            <div className="pt-2">
              <Button type="submit" variant="primary" loading={isSubmitting} className="w-full justify-center" id="login-submit">
                <span>Sign in</span>
                <ArrowRight className="size-4 ml-1" />
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
            Don't have an account?{" "}
            <Link to="/register" className="font-semibold text-ink hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
