"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  FaGift,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaUser,
  FaUsers,
  FaGlobe,
  FaCheck,
  FaTimes,
  FaSave,
  FaDice,
  FaHistory,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { MdOutlineLocalOffer, MdCelebration } from "react-icons/md";
import { RiTrophyLine } from "react-icons/ri";
import { LuckyWheelTab } from "./components/LuckyWheelTab";
import { PromoFormModal } from "./components/PromoFormModal";

const PRESET_IMAGES = [
  { label: "Welcome Match 1", url: "/promotion/promotion-1.jpg" },
  { label: "Top-Up Reload 2", url: "/promotion/promotion-2.jpeg" },
  { label: "Free Bonus 3", url: "/promotion/promotion-3.jpeg" },
  { label: "Slots 300% Booster", url: "/promotion/promotion-4.jpeg" },
  { label: "Weekly 1100% Reload", url: "/promotion/promotion-5.jpeg" },
  { label: "Slots 25% Daily", url: "/promotion/promotion-6.jpeg" },
  { label: "Slots 12% Cashback", url: "/promotion/promotion-7.jpeg" },
  { label: "Refer & Earn 600 BDT", url: "/promotion/promotion-8.jpeg" },
  { label: "Cricket & Sports Match", url: "/sports/sports-1.png" },
  { label: "Live Dealer 50%", url: "/sports/sports-2.png" },
  { label: "bKash & Nagad Booster", url: "/slider/slider-3.png" },
  { label: "Aviator Flight Insurance", url: "/slider/slider-4.png" },
  { label: "VIP Level-Up Prize", url: "/slider/slider-1.jpg" },
];

const CATEGORIES = [
  { id: "all", label: "All Offers" },
  { id: "welcome", label: "Welcome Bonus" },
  { id: "sports", label: "Sports & Cricket" },
  { id: "slots", label: "Slots & Crash" },
  { id: "live", label: "Live Casino" },
  { id: "reload", label: "Deposit Reload" },
  { id: "cashback", label: "Cashback" },
  { id: "referral", label: "Refer & Earn" },
];

export default function PromotionsPage() {
  const [activeTab, setActiveTab] = useState<"promotions" | "wheel">("promotions");
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    context: "Special Bonus",
    category: "welcome",
    badge: "100% BONUS",
    badgeColor: "bg-gradient-to-r from-amber-500 to-yellow-500 text-black",
    turnover: "1x Turnover",
    minDeposit: "500 BDT",
    description: "",
    content: `## 🎁 How to Claim This Bonus in 3 Easy Steps\n\n### Step 1:\nGo to RK444 Cashier Deposit.\n\n### Step 2:\nSelect this exclusive promotion.\n\n### Step 3:\nComplete minimum qualifying deposit and enjoy fair 1x turnover rules!\n\n---\n\n## 📜 Promotion Rules & Terms\n- 🔁 Wagering Requirement: 1x Turnover before withdrawal.\n- 💸 Minimum deposit applies.`,
    image: "/promotion/promotion-1.jpg",
    targetType: "ALL", // "ALL" or "SPECIFIC"
    targetUserIds: [] as string[],
    isActive: true,
    sortOrder: 0,
  });

  // User search for targeted promotion
  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  // Lucky Wheel state
  const [wheelSetting, setWheelSetting] = useState<any>(null);
  const [recentSpins, setRecentSpins] = useState<any[]>([]);
  const [savingWheel, setSavingWheel] = useState(false);

  // Fetch promotions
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

  // Fetch Lucky Wheel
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

  // Search users debounce
  useEffect(() => {
    if (!userSearch.trim()) {
      setUserResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchingUsers(true);
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(userSearch)}`);
        if (res.ok) {
          const data = await res.json();
          setUserResults(data.users || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSearchingUsers(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearch]);

  const handleOpenCreate = () => {
    setEditingPromo(null);
    setFormData({
      title: "",
      context: "Special Bonus",
      category: "welcome",
      badge: "100% BONUS",
      badgeColor: "bg-gradient-to-r from-amber-500 to-yellow-500 text-black",
      turnover: "1x Turnover",
      minDeposit: "500 BDT",
      description: "",
      content: `## 🎁 How to Claim This Bonus in 3 Easy Steps\n\n### Step 1:\nGo to RK444 Cashier Deposit.\n\n### Step 2:\nSelect this exclusive promotion.\n\n### Step 3:\nComplete minimum qualifying deposit and enjoy fair 1x turnover rules!\n\n---\n\n## 📜 Promotion Rules & Terms\n- 🔁 Wagering Requirement: 1x Turnover before withdrawal.\n- 💸 Minimum deposit applies.`,
      image: "/promotion/promotion-1.jpg",
      targetType: "ALL",
      targetUserIds: [],
      isActive: true,
      sortOrder: promotions.length + 1,
    });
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
      badgeColor: promo.badgeColor || "bg-gradient-to-r from-amber-500 to-yellow-500 text-black",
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
        targetUserIds: formData.targetType === "SPECIFIC" ? selectedUsers.map((u) => u.id) : [],
      };

      if (editingPromo) {
        const res = await fetch(`/api/promotions/${editingPromo.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update promotion");
      } else {
        const res = await fetch("/api/promotions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create promotion");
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
      if (res.ok) {
        fetchPromotions();
      }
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
        prev.map((p) => (p.id === promo.id ? { ...p, isActive: !p.isActive } : p))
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

  // Lucky Wheel Slices Save
  const handleSaveWheel = async () => {
    try {
      setSavingWheel(true);
      const res = await fetch("/api/lucky-wheel", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wheelSetting),
      });
      if (res.ok) {
        alert("Lucky Wheel settings saved successfully!");
      }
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

  // Filtered promotions
  const filteredList = promotions.filter((p) => {
    const matchesCat = filterCategory === "all" || p.category === filterCategory;
    const matchesSearch =
      !searchQuery ||
      p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.context?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* ── Top Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 text-xs font-black uppercase tracking-wider mb-1">
            <HiSparkles />
            <span>Promotion & Bonus Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Promotions & Lucky Wheel
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Configure casino offers for all players or targeted users, and set up the interactive Lucky Wheel.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 p-1 bg-card rounded-xl border border-border">
          <button
            onClick={() => setActiveTab("promotions")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "promotions"
                ? "bg-blue-600 text-white shadow-md"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            <FaGift />
            <span>Promotion Offers ({promotions.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("wheel")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "wheel"
                ? "bg-amber-500 text-black shadow-md font-black"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            <FaDice />
            <span>Lucky Wheel</span>
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: PROMOTIONS MANAGEMENT                                       */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {activeTab === "promotions" && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3 top-3 text-muted-foreground text-xs" />
                <input
                  type="text"
                  placeholder="Search promotions by title or badge..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-card border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Category Filter */}
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 text-xs bg-card border border-border rounded-xl text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleOpenCreate}
              className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white text-xs font-black rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <FaPlus />
              <span>Create New Promotion</span>
            </button>
          </div>

          {/* Promotions Table */}
          <div className="rounded-2xl bg-card border border-border overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="p-3">Offer & Banner</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Turnover / Min</th>
                    <th className="p-3">Target Audience</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        Loading promotions...
                      </td>
                    </tr>
                  ) : filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        No promotions found. Click "+ Create New Promotion" to add one!
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((promo) => (
                      <tr key={promo.id} className="hover:bg-muted/30 transition-colors">
                        {/* Offer & Banner */}
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-16 h-10 rounded-lg overflow-hidden bg-black/40 border border-border flex-shrink-0">
                              <Image
                                src={promo.image || "/promotion/promotion-1.jpg"}
                                alt={promo.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 max-w-xs sm:max-w-md">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-extrabold text-white truncate block">
                                  {promo.title}
                                </span>
                                {promo.badge && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-yellow-500/20 text-yellow-400 border border-yellow-500/40">
                                    {promo.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-muted-foreground truncate">
                                {promo.context} · {promo.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            {promo.category}
                          </span>
                        </td>

                        {/* Specs */}
                        <td className="p-3">
                          <div className="space-y-0.5 text-[11px]">
                            <div className="text-emerald-400 font-bold">
                              {promo.turnover || "1x Turnover"}
                            </div>
                            <div className="text-muted-foreground text-[10px]">
                              Min: {promo.minDeposit || "500 BDT"}
                            </div>
                          </div>
                        </td>

                        {/* Target Audience */}
                        <td className="p-3">
                          {promo.targetType === "SPECIFIC" ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                <FaUsers size={9} />
                                <span>
                                  {promo.targetUserIds?.length || 0} Targeted Players
                                </span>
                              </span>
                              {promo.targetUsers && promo.targetUsers.length > 0 && (
                                <div className="text-[10px] text-muted-foreground flex flex-wrap gap-1">
                                  {promo.targetUsers.slice(0, 3).map((u: any) => (
                                    <span key={u.id} className="bg-card px-1 rounded border border-border">
                                      {u.phone || u.playerId}
                                    </span>
                                  ))}
                                  {promo.targetUsers.length > 3 && (
                                    <span>+{promo.targetUsers.length - 3} more</span>
                                  )}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              <FaGlobe size={9} />
                              <span>All Players (Global)</span>
                            </span>
                          )}
                        </td>

                        {/* Status Toggle */}
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleToggleActive(promo)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all ${
                              promo.isActive
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                : "bg-red-500/20 text-red-300 border border-red-500/40"
                            }`}
                          >
                            {promo.isActive ? "Active ✓" : "Inactive ✗"}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenEdit(promo)}
                              className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white transition-all"
                              title="Edit Promotion"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => handleDeletePromo(promo.id)}
                              className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white transition-all"
                              title="Delete Promotion"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LUCKY WHEEL SETTINGS */}
      {activeTab === "wheel" && (
        <LuckyWheelTab
          wheelSetting={wheelSetting}
          setWheelSetting={setWheelSetting}
          recentSpins={recentSpins}
          savingWheel={savingWheel}
          onSaveWheel={handleSaveWheel}
          onSliceChange={handleSliceChange}
        />
      )}

      {/* CREATE / EDIT PROMOTION MODAL */}
      <PromoFormModal
        isOpen={isModalOpen}
        editingPromo={editingPromo}
        formData={formData}
        setFormData={setFormData}
        categories={CATEGORIES}
        presetImages={PRESET_IMAGES}
        userSearch={userSearch}
        setUserSearch={setUserSearch}
        userResults={userResults}
        selectedUsers={selectedUsers}
        onAddTargetUser={handleAddTargetUser}
        onRemoveTargetUser={handleRemoveTargetUser}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSavePromo}
      />
    </div>
  );
}
