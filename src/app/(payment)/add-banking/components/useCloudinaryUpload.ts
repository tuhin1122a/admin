import { useCallback, useState } from "react";
import { toast } from "sonner";

export function useCloudinaryUpload() {
  const [imageUploading, setImageUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImage = useCallback(async (file: File | string) => {
    if (!file) return undefined;
    setImageUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setImageUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 300);

    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signatureRes = await fetch("/api/sign-cloudinary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timestamp }),
      });

      const { payload } = await signatureRes.json();
      const { signature, cloud_name, api_key } = payload;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", api_key);
      formData.append("timestamp", timestamp.toString());
      formData.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await uploadRes.json();
      clearInterval(interval);
      setImageUploading(false);
      return data.secure_url as string | undefined;
    } catch {
      clearInterval(interval);
      setImageUploading(false);
      toast.error("Unknown Error Try again");
      return undefined;
    }
  }, []);

  return { imageUploading, uploadProgress, uploadImage };
}
