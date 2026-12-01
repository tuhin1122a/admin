import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { BannerItem } from "./types";

export function useBanners() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [urlImageUrl, setUrlImageUrl] = useState("");
  const [urlTitle, setUrlTitle] = useState("");
  const [urlLink, setUrlLink] = useState("");
  const [addingViaUrl, setAddingViaUrl] = useState(false);

  const [editingBanner, setEditingBanner] = useState<BannerItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editLink, setEditLink] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editSortOrder, setEditSortOrder] = useState(0);
  const [savingEdit, setSavingEdit] = useState(false);

  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/banners?all=true");
      const data = await res.json();
      if (data?.banners) setBanners(data.banners);
    } catch {
      toast.error("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      setSelectedFiles(files);
      setFilePreviews(files.map((file) => URL.createObjectURL(file)));
    }
  };

  const clearSelectedFiles = () => {
    setSelectedFiles([]);
    setFilePreviews([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUploadFiles = async () => {
    if (selectedFiles.length === 0) return;
    try {
      setUploadingFiles(true);
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));
      const res = await fetch("/api/banners", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Banners uploaded successfully!");
        clearSelectedFiles();
        fetchBanners();
      } else {
        toast.error(data.error || "Failed to upload banners");
      }
    } catch {
      toast.error("Network error during file upload");
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleAddViaUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlImageUrl.trim()) {
      toast.error("Please enter an image URL");
      return;
    }
    try {
      setAddingViaUrl(true);
      const res = await fetch("/api/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: urlImageUrl.trim(),
          title: urlTitle.trim() || undefined,
          linkUrl: urlLink.trim() || undefined,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Banner added successfully!");
        setUrlImageUrl("");
        setUrlTitle("");
        setUrlLink("");
        setIsUrlModalOpen(false);
        fetchBanners();
      } else {
        toast.error(data.error || "Failed to add banner");
      }
    } catch {
      toast.error("Network error adding banner");
    } finally {
      setAddingViaUrl(false);
    }
  };

  const handleToggleActive = async (banner: BannerItem, nextActive: boolean) => {
    try {
      setTogglingId(banner.id);
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, isActive: nextActive } : b))
      );
      const res = await fetch("/api/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: banner.id, isActive: nextActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          `Banner "${banner.title || "Image"}" is now ${
            nextActive ? "Active on Website" : "Hidden"
          }`
        );
      } else {
        setBanners((prev) =>
          prev.map((b) =>
            b.id === banner.id ? { ...b, isActive: !nextActive } : b
          )
        );
        toast.error(data.error || "Failed to update banner status");
      }
    } catch {
      toast.error("Error updating banner status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleMoveOrder = async (banner: BannerItem, direction: "up" | "down") => {
    const newSortOrder =
      direction === "up"
        ? Math.max(1, banner.sortOrder - 1)
        : banner.sortOrder + 1;
    try {
      const res = await fetch("/api/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: banner.id, sortOrder: newSortOrder }),
      });
      const data = await res.json();
      if (res.ok && data.success) fetchBanners();
    } catch {
      toast.error("Failed to reorder banner");
    }
  };

  const openEditModal = (b: BannerItem) => {
    setEditingBanner(b);
    setEditTitle(b.title || "");
    setEditLink(b.linkUrl || "");
    setEditImageUrl(b.imageUrl);
    setEditSortOrder(b.sortOrder);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;
    try {
      setSavingEdit(true);
      const res = await fetch("/api/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingBanner.id,
          title: editTitle,
          linkUrl: editLink,
          imageUrl: editImageUrl.trim() || editingBanner.imageUrl,
          sortOrder: editSortOrder,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Banner updated successfully!");
        setEditingBanner(null);
        fetchBanners();
      } else {
        toast.error(data.error || "Failed to update banner");
      }
    } catch {
      toast.error("Network error while updating banner");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteBanner = async (banner: BannerItem) => {
    if (
      !confirm(
        `Are you sure you want to delete this banner "${
          banner.title || "Image"
        }"?`
      )
    ) {
      return;
    }
    try {
      setDeletingId(banner.id);
      const res = await fetch(`/api/banners?id=${banner.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Banner deleted successfully!");
        setBanners((prev) => prev.filter((b) => b.id !== banner.id));
      } else {
        toast.error(data.error || "Failed to delete banner");
      }
    } catch {
      toast.error("Error deleting banner");
    } finally {
      setDeletingId(null);
    }
  };

  return {
    banners,
    loading,
    viewMode,
    setViewMode,
    selectedFiles,
    filePreviews,
    uploadingFiles,
    fileInputRef,
    isUrlModalOpen,
    setIsUrlModalOpen,
    urlImageUrl,
    setUrlImageUrl,
    urlTitle,
    setUrlTitle,
    urlLink,
    setUrlLink,
    addingViaUrl,
    editingBanner,
    setEditingBanner,
    editTitle,
    setEditTitle,
    editLink,
    setEditLink,
    editImageUrl,
    setEditImageUrl,
    editSortOrder,
    setEditSortOrder,
    savingEdit,
    previewImage,
    setPreviewImage,
    togglingId,
    deletingId,
    fetchBanners,
    handleFilesSelected,
    clearSelectedFiles,
    handleUploadFiles,
    handleAddViaUrl,
    handleToggleActive,
    handleMoveOrder,
    openEditModal,
    handleSaveEdit,
    handleDeleteBanner,
  };
}
