"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import zod from "zod";
import { IoMdAlert } from "react-icons/io";
import { toast } from "sonner";
import { PaymentWalletType } from "@prisma/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { useCreateWalletMutation } from "@/lib/features/paymentApiSlice";
import { paymentWalletCreateSchema } from "@/schema";
import { GatewayFormFields } from "./components/GatewayFormFields";
import { useCloudinaryUpload } from "./components/useCloudinaryUpload";

export interface PaymentTemplateOption {
  id: string;
  walletName: string;
  walletLogo: string;
  walletType: PaymentWalletType;
}

const DEFAULT_VALUES: zod.infer<typeof paymentWalletCreateSchema> = {
  paymentWalletId: "",
  isActive: true,
  wallets: [],
  walletLogo: "",
  walletName: "",
  walletType: "EWALLET",
  trxType: "send-money",
  minDeposit: "100",
  maxDeposit: "25000",
  instructions: "",
  warning: "",
};

const CreateGatewayModal = ({
  children,
  subAdminId,
  templates = [],
}: {
  children: React.ReactNode;
  subAdminId?: string;
  templates?: PaymentTemplateOption[];
}) => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"preset" | "custom">(
    templates.length > 0 ? "preset" : "custom"
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [file, setFile] = useState<File | "">("");

  const { imageUploading, uploadProgress, uploadImage } = useCloudinaryUpload();
  const [createGateApi, { isLoading: creating }] = useCreateWalletMutation();

  const form = useForm<zod.infer<typeof paymentWalletCreateSchema>>({
    defaultValues: DEFAULT_VALUES,
    resolver: zodResolver(paymentWalletCreateSchema),
  });

  useEffect(() => {
    if (templates.length > 0 && mode === "preset" && !selectedTemplateId) {
      const first = templates[0];
      setSelectedTemplateId(first.id);
      form.setValue("paymentWalletId", first.id);
      form.setValue("walletName", first.walletName);
      form.setValue("walletLogo", first.walletLogo || "");
      form.setValue("walletType", first.walletType);
    }
  }, [templates, mode, selectedTemplateId, form]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = templates.find((t) => t.id === templateId);
    if (tpl) {
      form.setValue("paymentWalletId", tpl.id);
      form.setValue("walletName", tpl.walletName);
      form.setValue("walletLogo", tpl.walletLogo || "");
      form.setValue("walletType", tpl.walletType);
    }
  };

  const handleModeSwitch = (nextMode: "preset" | "custom") => {
    setMode(nextMode);
    if (nextMode === "custom") {
      setSelectedTemplateId("");
      form.setValue("paymentWalletId", "");
      form.setValue("walletName", "");
      form.setValue("walletLogo", "");
      form.setValue("walletType", "EWALLET");
    } else if (templates.length > 0) {
      handleTemplateSelect(templates[0].id);
    }
  };

  const handleSubmit = (data: zod.infer<typeof paymentWalletCreateSchema>) => {
    const cleanMin = Number(data.minDeposit);
    const cleanMax = Number(data.maxDeposit);

    const asyncAction = async () => {
      const response = await createGateApi({
        paymentWalletId: data.paymentWalletId || undefined,
        wallets: data.wallets,
        walletLogo: data.walletLogo,
        walletName: data.walletName,
        walletType: data.walletType,
        isActive: data.isActive,
        subAdminId:
          subAdminId && subAdminId !== "default" && subAdminId !== "all"
            ? subAdminId
            : undefined,
        trxType: data.trxType || "send-money",
        minDeposit: Number.isFinite(cleanMin) && cleanMin > 0 ? cleanMin : 100,
        maxDeposit:
          Number.isFinite(cleanMax) && cleanMax > 0 ? cleanMax : 25000,
        instructions: data.instructions || "",
        warning: data.warning || "",
      }).unwrap();
      form.reset(DEFAULT_VALUES);
      setSelectedTemplateId("");
      setOpen(false);
      return response.success;
    };

    toast.promise(asyncAction(), {
      loading: "Creating...",
      success: () => "Gateway created",
      error: (error: any) =>
        error?.data?.error
          ? `Error: ${error.data.error}`
          : INTERNAL_SERVER_ERROR,
    });
  };

  useEffect(() => {
    if (file) {
      uploadImage(file).then((imageUrl) => {
        if (imageUrl) form.setValue("walletLogo", imageUrl);
      });
    }
  }, [file, form, uploadImage]);

  const isLoading = creating || imageUploading;

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Payment Gateway</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            {templates.length > 0 && (
              <div className="flex items-center gap-2 rounded-lg border p-1 bg-muted/40">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "preset" ? "default" : "ghost"}
                  className="flex-1"
                  onClick={() => handleModeSwitch("preset")}
                >
                  Use Existing Method
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "custom" ? "default" : "ghost"}
                  className="flex-1"
                  onClick={() => handleModeSwitch("custom")}
                >
                  Custom Gateway
                </Button>
              </div>
            )}

            {mode === "custom" && (
              <Alert>
                <IoMdAlert className="h-4 w-4" />
                <AlertTitle>Heads up</AlertTitle>
                <AlertDescription>
                  Upload a clear logo and enter the gateway name (e.g. bKash,
                  Nagad, Rocket).
                </AlertDescription>
              </Alert>
            )}

            <Form {...form}>
              <form
                className="space-y-4"
                onSubmit={form.handleSubmit(handleSubmit)}
              >
                <GatewayFormFields
                  form={form}
                  mode={mode}
                  templates={templates}
                  selectedTemplateId={selectedTemplateId}
                  onTemplateSelect={handleTemplateSelect}
                  isLoading={isLoading}
                  imageUploading={imageUploading}
                  uploadProgress={uploadProgress}
                  onFileSelect={setFile}
                />

                <DialogFooter>
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="!rounded-button cursor-pointer whitespace-nowrap"
                    >
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="!rounded-button cursor-pointer whitespace-nowrap text-white"
                  >
                    Create Gateway
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreateGatewayModal;
