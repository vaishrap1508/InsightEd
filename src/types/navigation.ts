export interface SubPageItem {
  id: string;
  label: string;
  description: string;
  category: string;
  iconName: string;
  badge?: string;
  badgeType?: 'lime' | 'purple' | 'amber' | 'emerald' | 'blue' | 'zinc';
  isPopular?: boolean;
}

export interface PrimaryModuleConfig {
  id: string;
  label: string;
  iconName: string;
  tagline: string;
  description: string;
  categories: string[];
  subPages: SubPageItem[];
  /** Not built yet: the page only shows a "Coming soon" message. */
  comingSoon?: boolean;
}

export interface BottomNavItemConfig {
  id: 'settings' | 'profile';
  label: string;
  iconName: string;
  description: string;
}

export interface NavigationState {
  activeModuleId: string;
  activeSubPageId?: string;
  isSidebarExpanded: boolean;
  isMegaNavOpen: boolean;
  isMegaNavPinned: boolean;
}
