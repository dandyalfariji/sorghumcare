import React from 'react';

export type AppTab = 'home' | 'generate' | 'explore' | 'belajar' | 'profile' | 'articles' | 'catalog';

interface BottomNavBarProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { tab: AppTab; label: string; ariaLabel: string; icon: string }[] = [
  { tab: 'home', label: 'Home', ariaLabel: 'Beranda', icon: 'home' },
  { tab: 'explore', label: 'Explore', ariaLabel: 'Eksplorasi Resep', icon: 'travel_explore' },
  { tab: 'belajar', label: 'Belajar', ariaLabel: 'Belajar Mengolah Sorgum', icon: 'menu_book' },
  { tab: 'articles', label: 'Artikel', ariaLabel: 'Artikel Sorgum', icon: 'article' },
  { tab: 'catalog', label: 'Katalog', ariaLabel: 'Katalog Produk', icon: 'inventory_2' },
  { tab: 'generate', label: 'Generate', ariaLabel: 'Generate Resep AI', icon: 'magic_button' },
  { tab: 'profile', label: 'Profile', ariaLabel: 'Profil Pengguna', icon: 'person' },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onSelectTab,
}) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 min-h-16 overflow-x-auto bg-[#F9F9F7]/95 px-2 shadow-[0_8px_24px_rgba(45,75,55,0.10)] backdrop-blur-md border-b border-[#c2c8c0]/60 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="mx-auto flex min-h-16 w-max min-w-full items-center justify-start gap-1 sm:justify-center">
      {NAV_ITEMS.map(({ tab, label, ariaLabel, icon }) => {
        const isActive = currentTab === tab;
        return (
          <button
            key={tab}
            onClick={() => onSelectTab(tab)}
            className={`flex flex-col items-center justify-center transition-all duration-200 px-2.5 sm:px-4 py-1.5 rounded-full ${
              isActive
                ? 'bg-[#2d4b37] text-white shadow-xs'
                : 'text-[#424843] hover:bg-[#e2e3e1]'
            }`}
            aria-label={ariaLabel}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="text-xs sm:text-sm font-bold tracking-tight">{label}</span>
          </button>
        );
      })}
      </div>
    </nav>
  );
};
