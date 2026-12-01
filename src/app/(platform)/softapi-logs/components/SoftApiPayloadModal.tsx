import React from "react";
import moment from "moment";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Code2 } from "lucide-react";

interface SoftApiPayloadModalProps {
  selectedLog: any;
  onClose: () => void;
}

export function SoftApiPayloadModal({
  selectedLog,
  onClose,
}: SoftApiPayloadModalProps) {
  return (
    <Dialog
      open={Boolean(selectedLog)}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="max-w-2xl bg-gray-950 border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Code2 className="w-5 h-5 text-amber-400" />
            <span>SoftAPI Decrypted Request &amp; Response Inspector</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-400">
            {selectedLog?.gameName} (#{selectedLog?.gameUid}) • Player:{" "}
            {selectedLog?.phone} •{" "}
            {selectedLog?.createdAt
              ? moment(selectedLog.createdAt).format("DD MMM YYYY, hh:mm:ss A")
              : ""}
          </DialogDescription>
        </DialogHeader>

        {selectedLog && (
          <div className="space-y-4 text-xs font-mono">
            <div>
              <div className="text-amber-400 font-semibold mb-1">
                1. SoftAPI Request / Decrypted Callback Payload:
              </div>
              <pre className="p-3 rounded-lg bg-gray-900 border border-gray-800 text-gray-200 overflow-x-auto max-h-56">
                {JSON.stringify(selectedLog.requestPayload, null, 2)}
              </pre>
            </div>

            <div>
              <div className="text-emerald-400 font-semibold mb-1">
                2. Server Response / SoftAPI Output:
              </div>
              <pre className="p-3 rounded-lg bg-gray-900 border border-gray-800 text-emerald-300 overflow-x-auto max-h-56">
                {JSON.stringify(selectedLog.responsePayload, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
