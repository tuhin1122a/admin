"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { INTERNAL_SERVER_ERROR } from "@/error";
import {
  useGetSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
} from "@/lib/features/siteSettingsApi";
import { DEFAULT_TAWK_SETTINGS, normalizeTawkWidgetUrl } from "@/lib/tawk";
import { TawkSettingsCard } from "./components/TawkSettingsCard";
import { SiteMediaUploads } from "./components/SiteMediaUploads";

const siteSettingsSchema = z.object({
  siteSettings: z.object({
    id: z.string().optional(),
    maxWithdraw: z.coerce.number().min(0, "Must be positive").optional(),
    minWithdraw: z.coerce.number().min(0, "Must be positive").optional(),
    dpTurnover: z.coerce.number().min(0, "Must be positive").optional(),
    sliderImages: z.array(z.string()).optional(),
    promotionsLogo: z.string().optional(),
  }),
  bonusSettings: z.object({
    id: z.string().optional(),
    signinBonus: z.coerce.number().int().min(0, "Must be positive"),
    referralBonus: z.coerce.number().int().min(0, "Must be positive"),
  }),
  tawkSettings: z.object({
    enabled: z.boolean(),
    widgetUrl: z.string(),
    showFloatingBubble: z.boolean(),
  }),
});

export type SiteSettingsFormValues = z.infer<typeof siteSettingsSchema>;

export function SiteSettingsForm() {
  const { data, isLoading: isFetching } = useGetSiteSettingsQuery({});
  const [updateSettings, { isLoading: isUpdating }] =
    useUpdateSiteSettingsMutation();

  const [sliderFiles, setSliderFiles] = useState<File[]>([]);
  const [promotionsLogoFile, setPromotionsLogoFile] = useState<File | null>(
    null
  );
  const [sliderPreviews, setSliderPreviews] = useState<string[]>([]);
  const [promotionsLogoPreview, setPromotionsLogoPreview] =
    useState<string>("");

  useEffect(() => {
    if (data?.siteSettings) {
      if (
        data.siteSettings.sliderImages &&
        data.siteSettings.sliderImages.length > 0
      ) {
        setSliderPreviews(data.siteSettings.sliderImages);
      }
      if (data.siteSettings.promotionsLogo) {
        setPromotionsLogoPreview(data.siteSettings.promotionsLogo);
      }
    }
  }, [data]);

  const handleSliderFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSliderFiles(files);
      setSliderPreviews(files.map((file) => URL.createObjectURL(file)));
    }
  };

  const handlePromotionsLogoChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPromotionsLogoFile(file);
      setPromotionsLogoPreview(URL.createObjectURL(file));
    }
  };

  const normalizedValues = data
    ? {
        ...data,
        tawkSettings: {
          ...DEFAULT_TAWK_SETTINGS,
          ...(data.tawkSettings || {}),
        },
      }
    : undefined;

  const form = useForm<SiteSettingsFormValues>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: {
      siteSettings: {
        maxWithdraw: 0,
        minWithdraw: 0,
        dpTurnover: 0,
        sliderImages: [],
        promotionsLogo: "",
      },
      bonusSettings: {
        signinBonus: 5,
        referralBonus: 5,
      },
      tawkSettings: DEFAULT_TAWK_SETTINGS,
    },
    values: normalizedValues,
  });

  const onSubmit = async (values: SiteSettingsFormValues) => {
    const asyncAction = async () => {
      const parsedTawk = normalizeTawkWidgetUrl(values.tawkSettings?.widgetUrl);
      if (!parsedTawk.valid) {
        throw new Error(
          "Invalid Tawk.to URL. Paste the embed.tawk.to URL or full script snippet."
        );
      }

      const sanitizedValues: SiteSettingsFormValues = {
        ...values,
        tawkSettings: {
          enabled: Boolean(values.tawkSettings?.enabled),
          widgetUrl: parsedTawk.url,
          showFloatingBubble:
            typeof values.tawkSettings?.showFloatingBubble === "boolean"
              ? values.tawkSettings.showFloatingBubble
              : true,
        },
      };

      if (sliderFiles.length > 0 || promotionsLogoFile) {
        const formData = new FormData();
        sliderFiles.forEach((file) => formData.append("sliderImages", file));
        if (promotionsLogoFile) {
          formData.append("promotionsLogo", promotionsLogoFile);
        }

        const uploadResponse = await fetch("/api/upload-images", {
          method: "POST",
          body: formData,
        });
        if (!uploadResponse.ok) throw new Error("Failed to upload images");

        const uploadData = await uploadResponse.json();
        await updateSettings({
          ...sanitizedValues,
          siteSettings: {
            ...sanitizedValues.siteSettings,
            sliderImages:
              uploadData.sliderImages.length > 0
                ? uploadData.sliderImages
                : sanitizedValues.siteSettings.sliderImages || [],
            promotionsLogo:
              uploadData.promotionsLogo ||
              sanitizedValues.siteSettings.promotionsLogo ||
              "",
          },
        }).unwrap();
      } else {
        await updateSettings(sanitizedValues).unwrap();
      }
    };

    toast.promise(asyncAction(), {
      loading: "Updating...",
      success: () => "Setting updated",
      error: (error) =>
        error?.data?.error
          ? `Error: ${error.data.error}`
          : error?.message || INTERNAL_SERVER_ERROR,
    });
  };

  if (isFetching) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4 p-6 border rounded-lg">
            <h3 className="text-lg font-medium">Withdrawal Settings</h3>

            <FormField
              control={form.control}
              name="siteSettings.maxWithdraw"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Withdrawal</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="siteSettings.minWithdraw"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Minimum Withdrawal</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="siteSettings.dpTurnover"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deposit Turnover [X]</FormLabel>
                  <FormControl>
                    <Input type="number" max={5} step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-4 p-6 border rounded-lg">
            <h3 className="text-lg font-medium">Bonus Settings</h3>

            <FormField
              control={form.control}
              name="bonusSettings.signinBonus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sign-in Bonus</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bonusSettings.referralBonus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Referral Bonus</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <TawkSettingsCard form={form} />

        <SiteMediaUploads
          sliderPreviews={sliderPreviews}
          promotionsLogoPreview={promotionsLogoPreview}
          onSliderFileChange={handleSliderFileChange}
          onPromotionsLogoChange={handlePromotionsLogoChange}
        />

        <Button
          type="submit"
          variant="primary"
          disabled={isUpdating}
          className="mt-8"
        >
          {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
      </form>
    </Form>
  );
}
