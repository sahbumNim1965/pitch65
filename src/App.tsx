import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { registerSW } from 'virtual:pwa-register';
import { AppProvider, useApp } from './context/AppContext';
import { STADIUM_BY_ID } from './data/stadiums';
import type { Stadium, VisitRecord, VisitType } from './types';
import { getCardTier } from './utils/format';

import { Onboarding } from './components/Onboarding';
import { BottomNav } from './components/BottomNav';
import { QuickAddSheet } from './components/QuickAddSheet';
import { VisitEntryModal } from './components/VisitEntryModal';
import { CardDetailModal } from './components/CardDetailModal';
import { PackOpeningModal } from './components/PackOpeningModal';
import { ClubPickerModal } from './components/ClubPickerModal';
import { SeasonArchiveModal } from './components/SeasonArchiveModal';
import { UpdateToast } from './components/UpdateToast';

import { HomeView } from './views/HomeView';
import { MapView, type MapFilter } from './views/MapView';
import { AlbumView } from './views/AlbumView';
import { WimpelView } from './views/WimpelView';
import { VisitsListView } from './views/VisitsListView';
import { SettingsView } from './views/SettingsView';

function AppShell() {
  const {
    loaded,
    settings,
    activeTab,
    setActiveTab,
    visitsByStadium,
    showVisitsList,
    setShowVisitsList,
    showSettings,
    setShowSettings,
    showClubPicker,
    setShowClubPicker,
    setFavoriteClub,
    setFocusStadiumId,
    pendingSeasonTransition,
    completeSeasonTransition,
    toastMessage,
    showToast,
  } = useApp();

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [visitInitialType, setVisitInitialType] = useState<VisitType>('general');
  const [visitInitialStadiumId, setVisitInitialStadiumId] = useState<string | null>(null);
  const [editingVisit, setEditingVisit] = useState<VisitRecord | null>(null);

  const [openCardStadium, setOpenCardStadium] = useState<Stadium | null>(null);
  const [packRevealStadium, setPackRevealStadium] = useState<Stadium | null>(null);
  const [mapFilterOverride, setMapFilterOverride] = useState<MapFilter | null>(null);

  // PWA Service Worker update prompt
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateSWFn, setUpdateSWFn] = useState<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    const updateSW = registerSW({
      onNeedRefresh() {
        setUpdateAvailable(true);
      },
    });
    setUpdateSWFn(() => updateSW);
  }, []);

  if (!loaded) {
    return (
      <div className="app-bg flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 animate-pulse rounded-2xl bg-emerald-400/20 ring-1 ring-emerald-300/30" />
          <p className="text-[13px] font-semibold tracking-widest text-slate-400 uppercase">
            Pitch65
          </p>
        </div>
      </div>
    );
  }

  if (!settings.onboardingDone) {
    return (
      <>
        <Onboarding />
        <ToastBanner message={toastMessage} />
      </>
    );
  }

  const openNewVisit = (type: VisitType, stadiumId: string | null = null) => {
    setEditingVisit(null);
    setVisitInitialType(type);
    setVisitInitialStadiumId(stadiumId);
    setVisitModalOpen(true);
  };

  const openEditVisit = (visit: VisitRecord) => {
    setEditingVisit(visit);
    setVisitInitialType(visit.type);
    setVisitInitialStadiumId(visit.stadiumId);
    setVisitModalOpen(true);
  };

  const handleSavedVisit = (stadiumId: string, isFirstVisit: boolean) => {
    if (isFirstVisit) {
      const st = STADIUM_BY_ID[stadiumId];
      if (st) setPackRevealStadium(st);
    }
  };

  const cardVisits = openCardStadium ? visitsByStadium.get(openCardStadium.id) ?? [] : [];
  const cardTier = openCardStadium ? getCardTier(openCardStadium, cardVisits.length) : 'locked';
  const cardFirstDate = cardVisits.length
    ? [...cardVisits].sort((a, b) => a.date.localeCompare(b.date))[0]?.date
    : undefined;

  return (
    <div className="app-bg relative h-full w-full overflow-hidden">
      {/* Main Active Tab Container */}
      <main
        className={`h-full w-full ${
          activeTab === 'map' ? 'overflow-hidden' : 'scroll-touch overflow-y-auto'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: activeTab === 'map' ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="h-full"
          >
            {activeTab === 'home' && (
              <HomeView
                onOpenNewVisit={() => openNewVisit('general')}
                onEditVisit={openEditVisit}
              />
            )}
            {activeTab === 'map' && (
              <MapView
                onAddVisitForStadium={(id) => openNewVisit('general', id)}
                onEditVisit={openEditVisit}
                onOpenCard={setOpenCardStadium}
                filterOverride={mapFilterOverride}
                onClearFilterOverride={() => setMapFilterOverride(null)}
              />
            )}
            {activeTab === 'album' && <AlbumView onOpenCard={setOpenCardStadium} />}
            {activeTab === 'wimpel' && <WimpelView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Bottom Glass Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenQuickAdd={() => setQuickAddOpen(true)}
      />

      {/* Quick (+) Menu Sheet */}
      <QuickAddSheet
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onPickGeneralVisit={() => {
          setQuickAddOpen(false);
          openNewVisit('general');
        }}
        onPickAwayTrip={() => {
          setQuickAddOpen(false);
          openNewVisit('away');
        }}
        onPickWishlist={() => {
          setQuickAddOpen(false);
          setMapFilterOverride('all');
          setActiveTab('map');
          showToast('Tippe ein Stadion auf der Karte an → Stern');
        }}
      />

      {/* Visit Add / Edit Modal */}
      <VisitEntryModal
        open={visitModalOpen}
        initialType={visitInitialType}
        initialStadiumId={visitInitialStadiumId}
        editingVisit={editingVisit}
        onClose={() => setVisitModalOpen(false)}
        onSaved={handleSavedVisit}
      />

      {/* Full chronological entries overlay */}
      <VisitsListView
        open={showVisitsList}
        onClose={() => setShowVisitsList(false)}
        onEditVisit={openEditVisit}
      />

      {/* Settings overlay */}
      <SettingsView open={showSettings} onClose={() => setShowSettings(false)} />

      {/* Global Club Picker (accessible from Home badge, Settings) */}
      <ClubPickerModal
        open={showClubPicker}
        selectedClubId={settings.favoriteClubId}
        onSelect={async (id) => {
          await setFavoriteClub(id);
          if (id) setFocusStadiumId(null);
          showToast(id ? 'Lieblingsverein gespeichert' : 'Neutraler Modus aktiv');
        }}
        onClose={() => setShowClubPicker(false)}
      />

      {/* Interactive Card Detail Viewer (with Gyro + WhatsApp PNG Share) */}
      <CardDetailModal
        stadium={openCardStadium}
        tier={cardTier}
        visitCount={cardVisits.length}
        firstVisitDate={cardFirstDate}
        gyroEnabled={settings.gyroEnabled}
        onClose={() => setOpenCardStadium(null)}
        onToast={showToast}
      />

      {/* Dramatic Pack Opening Reveal on first visit */}
      <PackOpeningModal
        stadium={packRevealStadium}
        onClose={() => {
          setPackRevealStadium(null);
          setActiveTab('album');
        }}
      />

      {/* Automatic Season Rollover Transition (for future season updates like 2027/28) */}
      <SeasonArchiveModal
        transition={pendingSeasonTransition}
        onComplete={completeSeasonTransition}
      />

      {/* PWA Update Toast */}
      <UpdateToast
        visible={updateAvailable}
        onUpdate={() => {
          setUpdateAvailable(false);
          updateSWFn?.(true);
        }}
        onDismiss={() => setUpdateAvailable(false)}
      />

      <ToastBanner message={toastMessage} />
    </div>
  );
}

function ToastBanner({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.94 }}
          className="pointer-events-none fixed inset-x-0 z-[80] flex justify-center px-4"
          style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 12px) + 84px)' }}
        >
          <span className="glass-pill rounded-full px-4 py-2 text-[12.5px] font-semibold text-white">
            {message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
