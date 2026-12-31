import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { registerSW } from 'virtual:pwa-register';
import { AppProvider, useApp } from './context/AppContext';
import { STADIUM_BY_ID } from './data/stadiums';
import type { OpenLigaMatch, Stadium, VisitRecord, VisitType } from './types';
import { getCardTier } from './utils/format';

import { Onboarding } from './components/Onboarding';
import { BottomNav } from './components/BottomNav';
import { QuickAddSheet } from './components/QuickAddSheet';
import { VisitEntryModal } from './components/VisitEntryModal';
import { MatchSearchModal } from './components/MatchSearchModal';
import { ClubScheduleModal } from './components/ClubScheduleModal';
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
    visits,
    favoriteClub,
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
  const [matchSearchOpen, setMatchSearchOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [visitInitialType, setVisitInitialType] = useState<VisitType>('general');
  const [visitInitialStadiumId, setVisitInitialStadiumId] = useState<string | null>(null);
  const [prefillMatch, setPrefillMatch] = useState<OpenLigaMatch | null>(null);
  const [editingVisit, setEditingVisit] = useState<VisitRecord | null>(null);

  const [openCardStadium, setOpenCardStadium] = useState<Stadium | null>(null);
  const [packRevealStadium, setPackRevealStadium] = useState<Stadium | null>(null);
  const [mapFilterOverride, setMapFilterOverride] = useState<MapFilter | null>(null);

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
        <p className="font-display text-[22px] font-black tracking-[0.22em] text-[#eab308] uppercase">
          Pitch65
        </p>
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
    setPrefillMatch(null);
    setVisitInitialType(type);
    setVisitInitialStadiumId(stadiumId);
    setVisitModalOpen(true);
  };

  const openVisitFromMatch = (match: OpenLigaMatch) => {
    setEditingVisit(null);
    setPrefillMatch(match);
    setVisitInitialStadiumId(match.mappedHomeStadiumId);
    setMatchSearchOpen(false);
    setScheduleOpen(false);
    setVisitModalOpen(true);
  };

  const openEditVisit = (visit: VisitRecord) => {
    setEditingVisit(visit);
    setPrefillMatch(null);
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
  const loggedMatchIds = new Set(visits.map((v) => v.matchId).filter((x): x is number => x !== undefined));

  return (
    <div className="app-bg relative h-full w-full overflow-hidden">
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
                onOpenSchedule={() => setScheduleOpen(true)}
                onLogMatch={openVisitFromMatch}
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

      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenQuickAdd={() => setQuickAddOpen(true)}
      />

      <QuickAddSheet
        open={quickAddOpen}
        hasFavoriteClub={Boolean(favoriteClub)}
        favoriteClubShort={favoriteClub?.clubShort}
        onClose={() => setQuickAddOpen(false)}
        onPickMatchSearch={() => {
          setQuickAddOpen(false);
          setMatchSearchOpen(true);
        }}
        onPickMyClub={() => {
          setQuickAddOpen(false);
          openNewVisit('away');
        }}
        onPickGeneralVisit={() => {
          setQuickAddOpen(false);
          openNewVisit('general');
        }}
        onPickWishlist={() => {
          setQuickAddOpen(false);
          setMapFilterOverride('all');
          setActiveTab('map');
          showToast('Tippe ein Stadion auf der Karte an → Stern');
        }}
      />

      <MatchSearchModal
        open={matchSearchOpen}
        favoriteClubId={settings.favoriteClubId}
        onClose={() => setMatchSearchOpen(false)}
        onSelectMatch={openVisitFromMatch}
      />

      <ClubScheduleModal
        open={scheduleOpen}
        club={favoriteClub}
        loggedMatchIds={loggedMatchIds}
        onClose={() => setScheduleOpen(false)}
        onLogMatch={openVisitFromMatch}
      />

      <VisitEntryModal
        open={visitModalOpen}
        initialType={visitInitialType}
        initialStadiumId={visitInitialStadiumId}
        prefillMatch={prefillMatch}
        editingVisit={editingVisit}
        onClose={() => setVisitModalOpen(false)}
        onSaved={handleSavedVisit}
      />

      <VisitsListView
        open={showVisitsList}
        onClose={() => setShowVisitsList(false)}
        onEditVisit={openEditVisit}
      />

      <SettingsView open={showSettings} onClose={() => setShowSettings(false)} />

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

      <CardDetailModal
        stadium={openCardStadium}
        tier={cardTier}
        visitCount={cardVisits.length}
        firstVisitDate={cardFirstDate}
        isFavoriteClub={Boolean(openCardStadium && openCardStadium.id === settings.favoriteClubId)}
        gyroEnabled={settings.gyroEnabled}
        onClose={() => setOpenCardStadium(null)}
        onToast={showToast}
      />

      <PackOpeningModal
        stadium={packRevealStadium}
        onClose={() => {
          setPackRevealStadium(null);
          setActiveTab('album');
        }}
      />

      <SeasonArchiveModal
        transition={pendingSeasonTransition}
        onComplete={completeSeasonTransition}
      />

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
          style={{ bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 12px) + 86px)' }}
        >
          <span className="stadium-bar rounded-full px-4 py-2 text-[12.5px] font-bold text-[#f2efe9]">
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
