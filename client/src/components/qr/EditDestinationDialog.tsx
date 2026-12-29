import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useUpdateQR } from "@/hooks/useQR";
import { ApiError, ERROR_COPY, getErrorMessage } from "@/lib/api";
import { isValidHttpUrl } from "@/lib/qr";
import type { QRCode } from "@/types";

const schema = z.object({
  destinationUrl: z.string().trim().refine(isValidHttpUrl, ERROR_COPY.invalidUrl),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  qr: QRCode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditDestinationDialog({ qr, open, onOpenChange }: Props) {
  const update = useUpdateQR(qr.id);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { destinationUrl: qr.destinationUrl } });

  useEffect(() => {
    if (open) reset({ destinationUrl: qr.destinationUrl });
  }, [open, qr.destinationUrl, reset]);

  const onSubmit = handleSubmit(async ({ destinationUrl }) => {
    try {
      await update.mutateAsync({ destinationUrl });
      toast.success("Destination updated successfully.");
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setError("destinationUrl", { message: err.message });
      } else {
        toast.error(getErrorMessage(err));
      }
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Update destination</DialogTitle>
        <DialogDescription>Change where this QR sends people. The QR itself will remain unchanged.</DialogDescription>
        <form onSubmit={onSubmit} className="mt-5" noValidate>
          <Field id="edit-destination" label="Destination URL" error={errors.destinationUrl?.message}>
            <Input
              id="edit-destination"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://example.com/new-menu"
              aria-invalid={!!errors.destinationUrl}
              className="font-mono text-[13px]"
              autoFocus
              {...register("destinationUrl")}
            />
          </Field>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary" id="edit-destination-cancel">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" loading={update.isPending} disabled={!isDirty} id="edit-destination-save">
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
