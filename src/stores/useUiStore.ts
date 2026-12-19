import { create } from 'zustand';

interface UiState {
  isExploreMenuOpen: boolean;
  isMobileDrawerOpen: boolean;
  isSearchModalOpen: boolean;
  setExploreMenuOpen: (open: boolean) => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  closeAllOverlays: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isExploreMenuOpen: false,
  isMobileDrawerOpen: false,
  isSearchModalOpen: false,
  setExploreMenuOpen: (isExploreMenuOpen) => set({ isExploreMenuOpen }),
  setMobileDrawerOpen: (isMobileDrawerOpen) => set({ isMobileDrawerOpen }),
  setSearchModalOpen: (isSearchModalOpen) => set({ isSearchModalOpen }),
  closeAllOverlays: () =>
    set({
      isExploreMenuOpen: false,
      isMobileDrawerOpen: false,
      isSearchModalOpen: false,
    }),
}));
