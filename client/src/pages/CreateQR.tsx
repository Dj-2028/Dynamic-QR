import { useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { QRTypeSelector } from "@/components/qr/QRTypeSelector";
import { QRPreview } from "@/components/qr/QRPreview";
import { useCreateQR } from "@/hooks/useQR";
import { ApiError, ERROR_COPY, getErrorMessage } from "@/lib/api";
import { isValidHttpUrl } from "@/lib/qr";
import { useDocumentTitle } from "@/hooks/useUtils";

const createSchema = z.object({
  name: z.string().trim().min(1, "QR name is required").max(100),
  destinationUrl: z.string().trim().refine(isValidHttpUrl, ERROR_COPY.invalidUrl),
  type: z.enum(["static", "dynamic"]),
  description: z.string().trim().max(500).optional(),
});

type FormValues = z.infer<typeof createSchema>;

export function CreateQRPage() {
  useDocumentTitle("Create a QR Code");
  const navigate = useNavigate();
  const createMutation = useCreateQR();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      name: "",
      destinationUrl: "",
      type: "dynamic",
      description: "",
    },
  });

  const watchedType = watch("type");
  const watchedUrl = watch("destinationUrl");

  // Determine what to display in preview:
  // For static, preview encodes the destination URL directly if valid.
  // For dynamic, preview shows live placeholder or placeholder link until created.
  const previewContent = useMemo(() => {
    if (!watchedUrl || !isValidHttpUrl(watchedUrl)) return null;
    if (watchedType === "static") return watchedUrl;
    // For dynamic, show a representative preview
    return `https://qr.example.com/r/demo`;
  }, [watchedUrl, watchedType]);

  const onSubmit = async (data: FormValues) => {
    try {
      const qr = await createMutation.mutateAsync({
        name: data.name,
        destinationUrl: data.destinationUrl,
        type: data.type,
        description: data.description || undefined,
      });
      toast.success("QR code generated successfully!");
      navigate(`/qr/${qr.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        toast.error(err.message);
      } else {
        toast.error(getErrorMessage(err));
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          to="/qr"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to QR Codes</span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">Create a QR Code</h1>
          <p className="mt-1 text-sm text-muted">
            Configure your destination and select either Dynamic or Static mode.
          </p>
        </div>
      </div>

      {/* Two-column layout on desktop: Form Left, Preview Right */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <div className="card p-6 space-y-5">
              <Field
                id="qr-name"
                label="QR name"
                hint="Label your QR so you can find it easily later."
                error={errors.name?.message}
              >
                <Input
                  id="qr-name"
                  placeholder="Restaurant Menu"
                  aria-invalid={!!errors.name}
                  {...register("name")}
                />
              </Field>

              <Field
                id="qr-destination"
                label="Destination URL"
                hint="Where should this QR send people?"
                error={errors.destinationUrl?.message}
              >
                <Input
                  id="qr-destination"
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com/menu"
                  className="font-mono text-[13.5px]"
                  aria-invalid={!!errors.destinationUrl}
                  {...register("destinationUrl")}
                />
              </Field>

              {/* QR Type Selector */}
              <div className="space-y-2">
                <label className="block text-[13px] font-medium text-ink">QR Type</label>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <QRTypeSelector value={field.value} onChange={field.onChange} />
                  )}
                />
              </div>

              {/* Helper text badge based on selected type */}
              <div className="rounded-xl border border-line bg-canvas/70 p-3.5 text-[13px] leading-relaxed flex items-start gap-2.5">
                <Info className="size-4 text-navy-700 shrink-0 mt-0.5" />
                {watchedType === "dynamic" ? (
                  <p className="text-ink-soft">
                    <strong className="text-ink">Dynamic QR:</strong> Your QR contains a permanent redirect link. You can change the destination later without reprinting the QR.
                  </p>
                ) : (
                  <p className="text-ink-soft">
                    <strong className="text-ink">Static QR:</strong> The destination is stored directly inside the QR. It cannot be changed later.
                  </p>
                )}
              </div>

              <Field
                id="qr-description"
                label="Description"
                optional
                error={errors.description?.message}
              >
                <Textarea
                  id="qr-description"
                  placeholder="Location placed, campaign details, or internal notes..."
                  {...register("description")}
                />
              </Field>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button asChild variant="secondary" id="create-qr-cancel">
                <Link to="/qr">Cancel</Link>
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={createMutation.isPending}
                id="create-qr-submit"
              >
                Generate QR
              </Button>
            </div>
          </form>
        </div>

        {/* Live Preview Column */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
                Live Preview
              </span>
              <span className="text-[12px] font-medium capitalize text-ink-soft bg-canvas px-2.5 py-0.5 rounded-full border border-line">
                {watchedType} Mode
              </span>
            </div>

            <div className="max-w-[280px] mx-auto py-2">
              <QRPreview
                content={previewContent}
                placeholder="Enter a destination URL to generate preview."
                className="shadow-xs"
              />
            </div>

            <div className="rounded-xl bg-canvas p-3 border border-line text-[12.5px] space-y-1.5 text-muted">
              <div className="flex justify-between">
                <span>Destination:</span>
                <span className="font-mono text-ink truncate max-w-[170px]">
                  {watchedUrl || "Not set"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Printable:</span>
                <span className="text-ink font-medium">PNG & SVG Ready</span>
              </div>
            </div>

            <p className="text-[12px] text-center text-subtle">
              Download options (PNG/SVG) will be available immediately after generation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
