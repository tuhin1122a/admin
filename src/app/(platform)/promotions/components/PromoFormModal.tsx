"use client";

import React from "react";
import { FaGift, FaSave, FaTimes } from "react-icons/fa";
import { PromoTargetAudienceSection } from "./PromoTargetAudienceSection";

interface Props {
  isOpen: boolean;
  editingPromo: any | null;
  formData: any;
  setFormData: (next: any) => void;
  categories: { id: string; label: string }[];
  presetImages: { label: string; url: string }[];
  userSearch: string;
  setUserSearch: (val: string) => void;
  userResults: any[];
  selectedUsers: any[];
  onAddTargetUser: (u: any) => void;
  onRemoveTargetUser: (id: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function PromoFormModal({
  isOpen,
  editingPromo,
  formData,
  setFormData,
  categories,
  presetImages,
  userSearch,
  setUserSearch,
  userResults,
  selectedUsers,
  onAddTargetUser,
  onRemoveTargetUser,
  onClose,
  onSubmit,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl my-8 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border bg-muted/40">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <FaGift className="text-yellow-400" />
            <span>
              {editingPromo
                ? "Edit Promotion Offer"
                : "Create New Promotion Offer"}
            </span>
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-white"
          >
            <FaTimes />
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          className="p-4 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
                Promotion Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Welcome Bonus 500 BDT"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
                Context / Subheading
              </label>
              <input
                type="text"
                placeholder="e.g. Welcome Offer / VIP Booster"
                value={formData.context}
                onChange={(e) =>
                  setFormData({ ...formData, context: e.target.value })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {categories
                  .filter((c) => c.id !== "all")
                  .map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
                Highlight Badge
              </label>
              <input
                type="text"
                placeholder="e.g. 100% BONUS"
                value={formData.badge}
                onChange={(e) =>
                  setFormData({ ...formData, badge: e.target.value })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
                Turnover Requirement
              </label>
              <input
                type="text"
                placeholder="e.g. 1x Turnover"
                value={formData.turnover}
                onChange={(e) =>
                  setFormData({ ...formData, turnover: e.target.value })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
                Minimum Deposit
              </label>
              <input
                type="text"
                placeholder="e.g. 500 BDT or Any Amount"
                value={formData.minDeposit}
                onChange={(e) =>
                  setFormData({ ...formData, minDeposit: e.target.value })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
                Banner Preset / Image Path
              </label>
              <select
                value={formData.image}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {presetImages.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label} ({img.url})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
              Card Summary Description *
            </label>
            <textarea
              rows={2}
              required
              placeholder="Short card teaser description for players..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-muted-foreground font-bold uppercase tracking-wider mb-1">
              Full Steps &amp; Promotion Rules (Markdown)
            </label>
            <textarea
              rows={5}
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              className="w-full px-3 py-2 bg-background border border-border rounded-xl text-white font-mono text-[11px] focus:outline-none focus:border-blue-500"
            />
          </div>

          <PromoTargetAudienceSection
            targetType={formData.targetType}
            onTargetTypeChange={(type) =>
              setFormData({ ...formData, targetType: type })
            }
            userSearch={userSearch}
            setUserSearch={setUserSearch}
            userResults={userResults}
            selectedUsers={selectedUsers}
            onAddTargetUser={onAddTargetUser}
            onRemoveTargetUser={onRemoveTargetUser}
          />

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 font-bold text-white cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
              <span>Active &amp; Visible to Players</span>
            </label>

            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Sort Order:</span>
              <input
                type="number"
                value={formData.sortOrder}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    sortOrder: parseInt(e.target.value) || 0,
                  })
                }
                className="w-16 px-2 py-1 bg-background border border-border rounded-lg text-white text-center"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-muted hover:bg-muted/80 text-muted-foreground hover:text-white rounded-xl font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black shadow-md active:scale-95 transition-all flex items-center gap-1.5"
            >
              <FaSave />
              <span>{editingPromo ? "Save Changes" : "Create Promotion"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
