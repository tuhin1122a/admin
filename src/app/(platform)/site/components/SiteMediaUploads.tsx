import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SiteMediaUploadsProps {
  sliderPreviews: string[];
  promotionsLogoPreview: string;
  onSliderFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPromotionsLogoChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function SiteMediaUploads({
  sliderPreviews,
  promotionsLogoPreview,
  onSliderFileChange,
  onPromotionsLogoChange,
}: SiteMediaUploadsProps) {
  return (
    <>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Slider Images</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="sliderImages">Upload Slider Images</Label>
              <Input
                id="sliderImages"
                type="file"
                multiple
                accept="image/*"
                onChange={onSliderFileChange}
                className="mt-2"
              />
              <p className="text-sm text-gray-500 mt-1">
                Upload multiple images for the homepage slider
              </p>
            </div>

            {sliderPreviews.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Selected Images:</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {sliderPreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preview}
                        alt={`Slider preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-md border border-gray-800 bg-gray-950"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Promotions Logo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="promotionsLogo">Upload Promotions Logo</Label>
              <Input
                id="promotionsLogo"
                type="file"
                accept="image/*"
                onChange={onPromotionsLogoChange}
                className="mt-2"
              />
              <p className="text-sm text-gray-500 mt-1">
                Upload logo for promotions section
              </p>
            </div>

            {promotionsLogoPreview && (
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Logo Preview:</h4>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={promotionsLogoPreview}
                  alt="Promotions logo preview"
                  className="w-32 h-32 object-contain rounded-md border border-gray-800 bg-gray-950"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
