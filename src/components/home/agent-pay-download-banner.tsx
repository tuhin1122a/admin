"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AgentPayDownloadBanner() {
  return (
    <div className="space-y-2.5">
      <div className="rounded-[3px] border border-[#1e293b] border-l-4 border-l-emerald-500 bg-[#0c1220] p-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[3px] bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg shrink-0">
              <i className="fa-brands fa-android"></i>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  SMS Reader — Auto-Deposit &amp; Withdraw App
                </h3>
                <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white font-mono text-[10px] sm:text-xs">
                  v1.0.3
                </Badge>
                <Badge
                  variant="outline"
                  className="border-amber-500/40 text-amber-300 bg-amber-500/10 text-[10px] sm:text-xs"
                >
                  Mother Admin Only
                </Badge>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-400 mt-1 line-clamp-2">
                Auto-reads bKash / Nagad / Rocket / Upay Receive Money &amp; Cash In SMS, credits exact received amount, prevents duplicate TrxID reuse, and sends instant withdraw push alerts.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <a
              href="/api/agent-pay-apk"
              download="SMS-Reader-v1.0.3.apk"
              className="w-full sm:w-auto"
            >
              <Button className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 cursor-pointer h-8 sm:h-9">
                <i className="fa-solid fa-download mr-1.5 sm:mr-2"></i>
                Download SMS Reader APK
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* Support Desk Agent APK Banner */}
      <div className="rounded-[3px] border border-[#1e293b] border-l-4 border-l-amber-500 bg-[#0c1220] p-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[3px] bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 text-lg shrink-0">
              <i className="fa-solid fa-headset"></i>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  Support Desk — 24/7 Live Chat Agent App
                </h3>
                <Badge className="bg-amber-500 hover:bg-amber-500 text-slate-950 font-mono font-bold text-[10px] sm:text-xs">
                  v1.0.0
                </Badge>
                <Badge
                  variant="outline"
                  className="border-emerald-500/40 text-emerald-300 bg-emerald-500/10 text-[10px] sm:text-xs"
                >
                  All Agents
                </Badge>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-400 mt-1 line-clamp-2">
                Instant closed-app FCM push notifications with Messenger-style sound, payment screenshot viewer, swipe archive/delete, and live multi-site player support.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <a
              href="/downloads/support-desk.apk"
              download="Support-Desk-Agent.apk"
              className="w-full sm:w-auto"
            >
              <Button className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 cursor-pointer h-8 sm:h-9">
                <i className="fa-solid fa-download mr-1.5 sm:mr-2"></i>
                Download Support Desk APK
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
