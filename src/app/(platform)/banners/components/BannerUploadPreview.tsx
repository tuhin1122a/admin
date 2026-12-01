import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, UploadCloud } from "lucide-react";

interface BannerUploadPreviewProps {
  selectedFiles: File[];
  filePreviews: string[];
  uploadingFiles: boolean;
  onClear: () => void;
  onUpload: () => void;
}

export function BannerUploadPreview({
  selectedFiles,
  filePreviews,
  uploadingFiles,
  onClear,
  onUpload,
}: BannerUploadPreviewProps) {
  if (selectedFiles.length === 0) return null;

  return (
    <Card className="bg-gradient-to-b from-gray-900 to-gray-950 border-amber-500/40 shadow-xl">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-sm font-bold text-amber-300 flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-amber-400" />
            Ready to Upload {selectedFiles.length} Image(s)
          </CardTitle>
          <CardDescription className="text-xs text-gray-400">
            Review selected images before uploading to your server storage
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onClear}
            className="border-gray-700 text-xs text-gray-400 hover:text-white"
          >
            Clear All
          </Button>
          <Button
            size="sm"
            onClick={onUpload}
            disabled={uploadingFiles}
            className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs"
          >
            {uploadingFiles ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Uploading {selectedFiles.length} Images...
              </>
            ) : (
              <>
                <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                Upload All to Server
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {filePreviews.map((preview, idx) => (
            <div
              key={idx}
              className="relative group rounded-lg overflow-hidden border border-gray-800 bg-gray-950 aspect-video flex items-center justify-center"
            >
              <img
                src={preview}
                alt={`Upload ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-1 text-center">
                <span className="text-[10px] text-white truncate max-w-full font-mono">
                  {selectedFiles[idx]?.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
