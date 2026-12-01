import { useState, useEffect } from "react";
import { DEFAULT_PROMO_CONTENT } from "./constants";

const createInitialFormData = (sortOrder = 0) => ({
  title: "",
  context: "Special Bonus",
  category: "welcome",
  badge: "100% BONUS",
  badgeColor: "bg-gradient-to-r from-amber-500 to-yellow-500 text-black",
  turnover: "1x Turnover",
  minDeposit: "500 BDT",
  description: "",
  content: DEFAULT_PROMO_CONTENT,
  image: "/promotion/promotion-1.jpg",
  targetType: "ALL",
  targetUserIds: [] as string[],
  isActive: true,
  sortOrder,
});

export function usePromotions() {
  const [activeTab, setActiveTab] = useState<"promotions" | "wheel">(
    "promotions"
  );
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<any | null>(null);
  const [formData, setFormData] = useState(createInitialFormData(0));

  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);

  const [wheelSetting, setWheelSetting] = useState<any>(null);
  const [recentSpins, setRecentSpins] = useState<any[]>([]);
  const [savingWheel, setSavingWheel] = useState(false);

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/promotions");
      if (res.ok) {
        const data = await res.json();
        setPromotions(data.promotions || []);
      }
    } catch (e) {
      console.error("Error fetching promotions:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchLuckyWheel = async () => {
    try {
      const res = await fetch("/api/lucky-wheel");
      if (res.ok) {
        const data = await res.json();
        setWheelSetting(data.setting);
        setRecentSpins(data.recentSpins || []);
      }
    } catch (e) {
      console.error("Error fetching lucky wheel:", e);
    }
  };

  useEffect(() => {
    fetchPromotions();
    fetchLuckyWheel();
  }, []);

  useEffect(() => {
    if (!userSearch.trim()) {
      setUserResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/users/search?q=${encodeURIComponent(userSearch)}`
        );
        if (res.ok) {
          const data = await res.json();
          setUserResults(data.users || []);
        }
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearch]);

  const handleOpenCreate = () => {
    setEditingPromo(null);
    setFormData(createInitialFormData(promotions.length + 1));
    setSelectedUsers([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (promo: any) => {
    setEditingPromo(promo);
    setFormData({
      title: promo.title,
      context: promo.context,
      category: promo.category,
      badge: promo.badge || "",
      badgeColor:
        promo.badgeColor ||
        "bg-gradient-to-r from-amber-500 to-yellow-500 text-black",
      turnover: promo.turnover || "1x Turnover",
      minDeposit: promo.minDeposit || "500 BDT",
      description: promo.description,
      content: promo.content,
      image: promo.image,
      targetType: promo.targetType || "ALL",
      targetUserIds: promo.targetUserIds || [],
      isActive: promo.isActive !== false,
      sortOrder: promo.sortOrder || 0,
    });
    setSelectedUsers(promo.targetUsers || []);
    setIsModalOpen(true);
  };

  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        targetUserIds:
          formData.targetType === "SPECIFIC"
            ? selectedUsers.map((u) => u.id)
            : [],
      };
      const url = editingPromo
        ? `/api/promotions/${editingPromo.id}`
        : "/api/promotions";
      const res = await fetch(url, {
        method: editingPromo ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(
          editingPromo
            ? "Failed to update promotion"
            : "Failed to create promotion"
        );
      }
      setIsModalOpen(false);
      fetchPromotions();
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    }
  };

  const handleDeletePromo = async (id: string) => {
    if (!confirm("Are you sure you want to delete this promotion?")) return;
    try {
      const res = await fetch(`/api/promotions/${id}`, { method: "DELETE" });
      if (res.ok) fetchPromotions();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleActive = async (promo: any) => {
    try {
      await fetch(`/api/promotions/${promo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !promo.isActive }),
      });
      setPromotions((prev) =>
        prev.map((p) =>
          p.id === promo.id ? { ...p, isActive: !p.isActive } : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTargetUser = (user: any) => {
    if (!selectedUsers.some((u) => u.id === user.id)) {
      setSelectedUsers([...selectedUsers, user]);
    }
    setUserSearch("");
    setUserResults([]);
  };

  const handleRemoveTargetUser = (userId: string) => {
    setSelectedUsers(selectedUsers.filter((u) => u.id !== userId));
  };

  const handleSaveWheel = async () => {
    try {
      setSavingWheel(true);
      const res = await fetch("/api/lucky-wheel", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wheelSetting),
      });
      if (res.ok) alert("Lucky Wheel settings saved successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to save wheel");
    } finally {
      setSavingWheel(false);
    }
  };

  const handleSliceChange = (index: number, field: string, value: any) => {
    const updatedSlices = [...(wheelSetting?.slices || [])];
    updatedSlices[index] = { ...updatedSlices[index], [field]: value };
    setWheelSetting({ ...wheelSetting, slices: updatedSlices });
  };

  const filteredList = promotions.filter((p) => {
    const matchesCat =
      filterCategory === "all" || p.category === filterCategory;
    const matchesSearch =
      !searchQuery ||
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.context?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return {
    activeTab,
    setActiveTab,
    promotions,
    filteredList,
    loading,
    filterCategory,
    setFilterCategory,
    searchQuery,
    setSearchQuery,
    isModalOpen,
    setIsModalOpen,
    editingPromo,
    formData,
    setFormData,
    userSearch,
    setUserSearch,
    userResults,
    selectedUsers,
    wheelSetting,
    setWheelSetting,
    recentSpins,
    savingWheel,
    handleOpenCreate,
    handleOpenEdit,
    handleSavePromo,
    handleDeletePromo,
    handleToggleActive,
    handleAddTargetUser,
    handleRemoveTargetUser,
    handleSaveWheel,
    handleSliceChange,
  };
}
