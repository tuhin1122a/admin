export interface BannerItem {
  id: string;
  imageUrl: string;
  title: string | null;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
