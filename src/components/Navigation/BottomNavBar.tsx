import React from 'react';
import { BookOpen, Compass, FileText, Home, MoreHorizontal, Package, Sparkles, UserRound, X } from 'lucide-react';

export type AppTab = 'home' | 'generate' | 'explore' | 'belajar' | 'profile' | 'articles' | 'catalog';

interface BottomNavBarProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { tab: AppTab; label: string; ariaLabel: string; Icon: React.ComponentType<{ className?: string }>; mobile: boolean }[] = [
  { tab: 'home', label: 'Home', ariaLabel: 'Beranda', Icon: Home, mobile: true },
  { tab: 'explore', label: 'Explore', ariaLabel: 'Eksplorasi Resep', Icon: Compass, mobile: true },
  { tab: 'belajar', label: 'Belajar', ariaLabel: 'Belajar Mengolah Sorgum', Icon: BookOpen, mobile: true },
  { tab: 'articles', label: 'Artikel', ariaLabel: 'Artikel Sorgum', Icon: FileText, mobile: false },
  { tab: 'catalog', label: 'Katalog', ariaLabel: 'Katalog Produk', Icon: Package, mobile: false },
  { tab: 'generate', label: 'Generate', ariaLabel: 'Generate Resep AI', Icon: Sparkles, mobile: true },
  { tab: 'profile', label: 'Profile', ariaLabel: 'Profil Pengguna', Icon: UserRound, mobile: true },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onSelectTab,
}) => {
  const [isMoreOpen, setIsMoreOpen] = React.useState(false);

  const handleSecondaryNavigation = (tab: AppTab) => {
    onSelectTab(tab);
    setIsMoreOpen(false);
  };

  return (
    <>
      <div className="fixed right-3 top-3 z-[60] md:hidden">
        <button
          type="button"
          onClick={() => setIsMoreOpen((open) => !open)}
          aria-label={isMoreOpen ? 'Tutup menu lainnya' : 'Buka menu lainnya'}
          aria-expanded={isMoreOpen}
          className="flex h-10 items-center gap-1.5 rounded-full border border-[#c2c8c0]/70 bg-[#F9F9F7]/95 px-3 text-[#2d4b37] shadow-[0_6px_18px_rgba(45,75,55,0.12)] backdrop-blur-md"
        >
          {isMoreOpen ? <X className="h-4 w-4" /> : <MoreHorizontal className="h-4 w-4" />}
          <span className="text-[11px] font-extrabold">Lainnya</span>
        </button>
        {isMoreOpen && (
          <div className="absolute right-0 top-12 w-48 rounded-2xl border border-[#d5d9cb] bg-white p-2 shadow-[0_14px_30px_rgba(45,75,55,0.16)]">
            <button type="button" onClick={() => handleSecondaryNavigation('articles')} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-[#2d4b37] hover:bg-[#eef3ec]">
              <FileText className="h-4 w-4" /> Artikel Sorgum
            </button>
            <button type="button" onClick={() => handleSecondaryNavigation('catalog')} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-[#2d4b37] hover:bg-[#eef3ec]">
              <Package className="h-4 w-4" /> Katalog Produk
            </button>
          </div>
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 min-h-16 overflow-x-auto bg-[#F9F9F7]/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(45,75,55,0.10)] backdrop-blur-md border-t border-[#c2c8c0]/60 md:top-0 md:bottom-auto md:border-b md:border-t-0 md:shadow-[0_8px_24px_rgba(45,75,55,0.10)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex min-h-16 w-full items-center justify-around gap-1 md:w-max md:min-w-full md:justify-center">
          {NAV_ITEMS.map(({ tab, label, ariaLabel, Icon, mobile }) => {
            const isActive = currentTab === tab;
            return (
              <button
                key={tab}
                onClick={() => onSelectTab(tab)}
                className={`${mobile ? 'flex' : 'hidden md:flex'} flex-col md:flex-row items-center justify-center transition-all duration-200 px-2.5 sm:px-4 py-1.5 rounded-full ${
                  isActive
                    ? 'bg-[#2d4b37] text-white shadow-xs'
                    : 'text-[#424843] hover:bg-[#e2e3e1]'
                }`}
                aria-label={ariaLabel}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon aria-hidden="true" className="mb-0.5 h-4 w-4 sm:h-[18px] sm:w-[18px] md:mb-0 md:mr-1" />
                <span className="text-[10px] sm:text-sm font-bold tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
