import React from "react";
import { UseFormReturn } from "react-hook-form";
import zod from "zod";
import { paymentWalletCreateSchema } from "@/schema";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { TagsInput } from "@/components/TagsInput";
import { Loader2 } from "lucide-react";
import type { PaymentTemplateOption } from "../create-gateway-modal";

type FormValues = zod.infer<typeof paymentWalletCreateSchema>;

interface GatewayFormFieldsProps {
  form: UseFormReturn<FormValues>;
  mode: "preset" | "custom";
  templates: PaymentTemplateOption[];
  selectedTemplateId: string;
  onTemplateSelect: (id: string) => void;
  isLoading: boolean;
  imageUploading: boolean;
  uploadProgress: number;
  onFileSelect: (file: File | "") => void;
}

export function GatewayFormFields({
  form,
  mode,
  templates,
  selectedTemplateId,
  onTemplateSelect,
  isLoading,
  imageUploading,
  uploadProgress,
  onFileSelect,
}: GatewayFormFieldsProps) {
  return (
    <>
      {mode === "preset" && templates.length > 0 ? (
        <div className="space-y-2">
          <Label>Select Payment Method</Label>
          <Select value={selectedTemplateId} onValueChange={onTemplateSelect}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose payment method" />
            </SelectTrigger>
            <SelectContent>
              {templates.map((tpl) => (
                <SelectItem key={tpl.id} value={tpl.id}>
                  {tpl.walletName} ({tpl.walletType})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <>
          <FormField
            control={form.control}
            name="walletName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Wallet Name</FormLabel>
                <FormControl>
                  <Input
                    disabled={isLoading}
                    {...field}
                    placeholder="e.g. bKash, Nagad, Rocket"
                    type="text"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="walletLogo"
            render={() => (
              <div>
                <Label htmlFor="file" className="mb-2 block">
                  Wallet Logo
                </Label>
                <Input
                  disabled={isLoading}
                  type="file"
                  id="file"
                  onChange={(e) => onFileSelect(e?.target?.files?.[0] || "")}
                />
                {imageUploading && (
                  <div className="space-y-2 my-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{uploadProgress}%</span>
                      <span className="flex items-center">
                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                        Uploading...
                      </span>
                    </div>
                  </div>
                )}
                <FormMessage />
              </div>
            )}
          />
        </>
      )}

      <FormField
        control={form.control}
        name="wallets"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Wallet Numbers</FormLabel>
            <FormControl>
              <TagsInput
                disabled={isLoading}
                value={field.value}
                onChange={(values) => form.setValue("wallets", values)}
                placeholder="Type phone number & press Enter..."
                max={5}
                maxLength={20}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <FormField
          control={form.control}
          name="trxType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Transaction Type</FormLabel>
              <FormControl>
                <Select
                  value={field.value || "send-money"}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="send-money">Send Money</SelectItem>
                    <SelectItem value="cash-out">Cash Out</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="minDeposit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Min Deposit</FormLabel>
              <FormControl>
                <Input
                  disabled={isLoading}
                  type="number"
                  placeholder="100"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="maxDeposit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Max Deposit</FormLabel>
              <FormControl>
                <Input
                  disabled={isLoading}
                  type="number"
                  placeholder="25000"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="instructions"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Instructions (Optional)</FormLabel>
            <FormControl>
              <Textarea
                disabled={isLoading}
                placeholder="Optional deposit instructions..."
                rows={2}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="isActive"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Status</FormLabel>
            <div className="flex items-center gap-3">
              <FormControl>
                <Switch
                  disabled={isLoading}
                  id="status"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <Label
                htmlFor="status"
                className={field.value ? "text-emerald-600" : "text-red-500"}
              >
                {field.value ? "Active" : "InActive"}
              </Label>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
