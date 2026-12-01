import React from "react";
import { UseFormReturn } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_TAWK_WIDGET_URL, normalizeTawkWidgetUrl } from "@/lib/tawk";
import { ExternalLink, MessageSquareCode } from "lucide-react";
import type { SiteSettingsFormValues } from "../site-settings-form";

interface TawkSettingsCardProps {
  form: UseFormReturn<SiteSettingsFormValues>;
}

export function TawkSettingsCard({ form }: TawkSettingsCardProps) {
  const tawkEnabled = form.watch("tawkSettings.enabled");
  const tawkWidgetUrl = form.watch("tawkSettings.widgetUrl");
  const normalizedPreview = normalizeTawkWidgetUrl(tawkWidgetUrl);

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MessageSquareCode className="h-5 w-5 text-emerald-600" />
            <CardTitle>Live Chat (Tawk.to) Integration</CardTitle>
            <Badge
              variant={tawkEnabled ? "default" : "secondary"}
              className={
                tawkEnabled
                  ? "bg-emerald-600 hover:bg-emerald-600 text-white"
                  : ""
              }
            >
              {tawkEnabled ? "ACTIVE" : "DISABLED"}
            </Badge>
          </div>
          <CardDescription>
            Manage 24/7 Tawk.to live support across the web platform. Players
            automatically pass their Name, Phone &amp; Player ID to agents.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {normalizedPreview.valid && normalizedPreview.directChatUrl && (
            <Button type="button" variant="outline" size="sm" asChild>
              <a
                href={normalizedPreview.directChatUrl}
                target="_blank"
                rel="noreferrer"
              >
                Test Chat <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
              </a>
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" asChild>
            <a href="https://dashboard.tawk.to" target="_blank" rel="noreferrer">
              Tawk.to Inbox <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="tawkSettings.enabled"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5 pr-3">
                  <FormLabel className="text-base">
                    Enable Tawk.to Live Chat
                  </FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Loads Tawk.to live widget and routes Live Chat / Support
                    buttons straight to Tawk.to.
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tawkSettings.showFloatingBubble"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5 pr-3">
                  <FormLabel className="text-base">
                    Show Floating Chat Bubble
                  </FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Displays the floating icon (hidden on game play &amp; auth
                    screens). If off, chat opens when clicking Live Chat
                    buttons.
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                    disabled={!tawkEnabled}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="tawkSettings.widgetUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Tawk.to Embed Script URL or Full &lt;script&gt; Snippet
              </FormLabel>
              <FormControl>
                <Input
                  placeholder={DEFAULT_TAWK_WIDGET_URL}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw.includes("<script") || raw.includes("tawk.to")) {
                      const parsed = normalizeTawkWidgetUrl(raw);
                      if (parsed.valid) {
                        field.onChange(parsed.url);
                        return;
                      }
                    }
                    field.onChange(raw);
                  }}
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                Paste your full Tawk.to embed &lt;script&gt; snippet or embed
                URL (e.g.{" "}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">
                  {DEFAULT_TAWK_WIDGET_URL}
                </code>
                ) and we&apos;ll extract it automatically.
              </p>
              {!normalizedPreview.valid && tawkWidgetUrl && (
                <p className="text-xs text-red-500">
                  Please enter a valid
                  https://embed.tawk.to/&lt;propertyId&gt;/&lt;widgetId&gt; URL.
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}
