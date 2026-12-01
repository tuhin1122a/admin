import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle2, Eye, ImageIcon } from "lucide-react";

interface BannerStatsRowProps {
  totalCount: number;
  activeCount: number;
  draftCount: number;
}

export function BannerStatsRow({
  totalCount,
  activeCount,
  draftCount,
}: BannerStatsRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-2">
          <CardDescription className="text-xs text-gray-400">
            Total Saved Banners
          </CardDescription>
          <CardTitle className="text-2xl font-bold text-white flex items-center justify-between">
            <span>{totalCount}</span>
            <ImageIcon className="w-5 h-5 text-gray-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[11px] text-gray-500">
            Permanently preserved in database
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-2">
          <CardDescription className="text-xs text-gray-400">
            Currently Live on Website
          </CardDescription>
          <CardTitle className="text-2xl font-bold text-emerald-400 flex items-center justify-between">
            <span>{activeCount}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[11px] text-emerald-500/80">
            Displaying to players in homepage carousel
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-2">
          <CardDescription className="text-xs text-gray-400">
            Hidden / Draft Banners
          </CardDescription>
          <CardTitle className="text-2xl font-bold text-gray-400 flex items-center justify-between">
            <span>{draftCount}</span>
            <Eye className="w-5 h-5 text-gray-500" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-[11px] text-gray-500">
            Saved in admin, ready to activate anytime
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
