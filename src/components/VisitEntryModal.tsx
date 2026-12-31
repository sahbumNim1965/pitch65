import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bus,
  Camera,
  Home,
  Loader2,
  MapPin,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { STADIUM_BY_ID, STADIUMS } from '../data/stadiums';
import type {
  CompetitionId,
  MatchTag,
  OpenLigaMatch,
  PhotoRecord,
  VisitRecord,
  VisitType,
} from '../types';
import { useApp } from '../context/AppContext';
import { compressPhotoFile } from '../services/imageService';
import { getDistanceToStadium } from '../services/distanceService';
import { resolveVisitTypeFromMatch } from '../services/openLigaService';
import { formatKm, getTodayISO } from '../utils/format';

const ALL_TAGS: MatchTag[] = ['Flutlicht', 'Derby', 'Pokal', 'Regen', 'Ausverkauft', 'Erstes Mal'];
const COMPETITIONS: Array<{ id: CompetitionId; label: string }> = [
  { id: 'bl1', label: '1. Liga' },
  { id: 'bl2', label: '2. Liga' },
  { id: 'bl3', label: '3. Liga' },
  { id: 'dfb', label: 'DFB-Pokal' },
  { id: 'other', label: 'Sonstiges' },
];
const MAX_PHOTOS_PER_VISIT = 10;

interface VisitEntryModalProps {
  open: boolean;
  initialType?: VisitType;
  initialStadiumId?: string | null;
  prefillMatch?: OpenLigaMatch | null;
  editingVisit?: VisitRecord | null;
  onClose: () => void;
  onSaved?: (stadiumId: string, isFirstVisit: boolean) => void;
}

export function VisitEntryModal({
  open,
  initialType = 'general',
  initialStadiumId = null,
  prefillMatch = null,
  editingVisit = null,
  onClose,
  onSaved,
}: VisitEntryModalProps) {
  const { settings, carRouteCache, saveVisit, getPhotosForIds, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [type, setType] = useState<VisitType>(initialType);
  const [competition, setCompetition] = useState<CompetitionId>('other');
  const [matchId, setMatchId] = useState<number | undefined>(undefined);
  const [kickoffTime, setKickoffTime] = useState<string | undefined>(undefined);
  const [stadiumId, setStadiumId] = useState<string>(initialStadiumId ?? '');
  const [stadiumQuery, setStadiumQuery] = useState('');
  const [showStadiumPicker, setShowStadiumPicker] = useState(false);

  const [date, setDate] = useState(getTodayISO());
  const [homeScore, setHomeScore] = useState('');
  const [awayScore, setAwayScore] = useState('');
  const [opponent, setOpponent] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<MatchTag[]>([]);

  const [existingPhotos, setExistingPhotos] = useState<PhotoRecord[]>([]);
  const [newPhotos, setNewPhotos] = useState<PhotoRecord[]>([]);
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingVisit) {
      setType(editingVisit.type);
      setCompetition(editingVisit.competition ?? 'other');
      setMatchId(editingVisit.matchId);
      setKickoffTime(editingVisit.kickoffTime);
      setStadiumId(editingVisit.stadiumId);
      setDate(editingVisit.date);
      setHomeScore(editingVisit.homeScore !== null ? String(editingVisit.homeScore) : '');
      setAwayScore(editingVisit.awayScore !== null ? String(editingVisit.awayScore) : '');
      setOpponent(editingVisit.opponent ?? '');
      setNotes(editingVisit.notes);
      setTags(editingVisit.tags ?? []);
      setNewPhotos([]);
      setRemovedPhotoIds([]);
      setShowStadiumPicker(false);
      getPhotosForIds(editingVisit.photoIds).then(setExistingPhotos).catch(() => setExistingPhotos([]));
    } else if (prefillMatch) {
      const autoType = resolveVisitTypeFromMatch(prefillMatch, settings.favoriteClubId);
      setType(autoType);
      setCompetition(prefillMatch.competition);
      setMatchId(prefillMatch.matchId);
      setKickoffTime(prefillMatch.time || undefined);
      setStadiumId(prefillMatch.mappedHomeStadiumId ?? '');
      setDate(prefillMatch.date || getTodayISO());
      setHomeScore(prefillMatch.homeScore !== null ? String(prefillMatch.homeScore) : '');
      setAwayScore(prefillMatch.awayScore !== null ? String(prefillMatch.awayScore) : '');
      setOpponent(`${prefillMatch.homeTeamName} – ${prefillMatch.awayTeamName}`);
      setNotes('');
      setTags(prefillMatch.competition === 'dfb' ? ['Pokal'] : []);
      setExistingPhotos([]);
      setNewPhotos([]);
      setRemovedPhotoIds([]);
      setShowStadiumPicker(!prefillMatch.mappedHomeStadiumId);
    } else {
      setType(initialType);
      setCompetition('other');
      setMatchId(undefined);
      setKickoffTime(undefined);
      setStadiumId(initialStadiumId ?? '');
      setDate(getTodayISO());
      setHomeScore('');
      setAwayScore('');
      setOpponent('');
      setNotes('');
      setTags([]);
      setExistingPhotos([]);
      setNewPhotos([]);
      setRemovedPhotoIds([]);
      setShowStadiumPicker(!initialStadiumId);
    }
    setStadiumQuery('');
  }, [open, editingVisit, prefillMatch, initialType, initialStadiumId, settings.favoriteClubId, getPhotosForIds]);

  const selectedStadium = stadiumId ? STADIUM_BY_ID[stadiumId] : undefined;
  const distInfo = useMemo(
    () =>
      selectedStadium
        ? getDistanceToStadium(settings.homeCity, selectedStadium, settings.distanceMode, carRouteCache)
        : null,
    [selectedStadium, settings.homeCity, settings.distanceMode, carRouteCache]
  );

  const filteredStadiums = useMemo(() => {
    const q = stadiumQuery.trim().toLowerCase();
    return STADIUMS.filter((s) =>
      !q
        ? true
        : s.name.toLowerCase().includes(q) ||
          s.club.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.clubShort.toLowerCase().includes(q)
    ).sort((a, b) => a.league - b.league || a.club.localeCompare(b.club, 'de'));
  }, [stadiumQuery]);

  const toggleTag = (tag: MatchTag) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    e.target.value = '';

    const currentCount = existingPhotos.length + newPhotos.length;
    const remaining = MAX_PHOTOS_PER_VISIT - currentCount;
    if (remaining <= 0) {
      showToast(`Maximal ${MAX_PHOTOS_PER_VISIT} Fotos pro Eintrag`);
      return;
    }

    setCompressing(true);
    try {
      const toProcess = files.slice(0, remaining);
      const compressed: PhotoRecord[] = [];
      for (const file of toProcess) {
        const record = await compressPhotoFile(file, editingVisit?.id ?? 'pending', settings.photoQuality);
        compressed.push(record);
      }
      setNewPhotos((prev) => [...prev, ...compressed]);
    } catch {
      showToast('Foto konnte nicht verarbeitet werden');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stadiumId) {
      showToast('Bitte wähle ein Stadion aus');
      setShowStadiumPicker(true);
      return;
    }
    setSaving(true);
    try {
      const parsedHome = homeScore.trim() === '' ? null : Math.max(0, Number(homeScore));
      const parsedAway = awayScore.trim() === '' ? null : Math.max(0, Number(awayScore));

      const res = await saveVisit({
        id: editingVisit?.id,
        stadiumId,
        type,
        competition,
        matchId,
        kickoffTime,
        date,
        homeScore: Number.isNaN(parsedHome) ? null : parsedHome,
        awayScore: Number.isNaN(parsedAway) ? null : parsedAway,
        opponent,
        notes,
        tags,
        newPhotos,
        keptPhotoIds: existingPhotos.map((p) => p.id),
        removedPhotoIds,
      });

      onClose();
      onSaved?.(stadiumId, res.isFirstVisitToStadium);
      if (!res.isFirstVisitToStadium) {
        showToast(editingVisit ? 'Eintrag aktualisiert' : 'Spiel gespeichert');
      }
    } catch {
      showToast('Speichern fehlgeschlagen');
    } finally {
      setSaving(false);
    }
  };

  const allPreviewPhotos = [
    ...existingPhotos.map((p) => ({ ...p, isNew: false })),
    ...newPhotos.map((p) => ({ ...p, isNew: true })),
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[56] flex items-end justify-center bg-black/80 backdrop-blur-xs"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="stadium-card sheet-max-h flex w-full max-w-[460px] flex-col rounded-t-[26px] pt-3"
          >
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20" />
            <div className="flex shrink-0 items-center justify-between px-5 pb-3">
              <h3 className="font-display text-[22px] leading-none font-black text-[#f2efe9] uppercase">
                {editingVisit ? 'Eintrag bearbeiten' : prefillMatch ? 'Spiel übernehmen' : 'Stadion eintragen'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#242c27] text-[#f2efe9] ring-1 ring-white/15 active:scale-90"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto px-5"
            >
              {/* Type segmented switch (Heimspiel / Auswärtsfahrt / Allgemein) */}
              <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-[#f2efe9]/[0.05] p-1">
                <button
                  type="button"
                  onClick={() => setType('home')}
                  className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11.5px] font-bold transition ${
                    type === 'home' ? 'bg-[#22a055] text-[#f2efe9]' : 'text-[#b5beb8]'
                  }`}
                >
                  <Home className="h-3.5 w-3.5" /> Heim
                </button>
                <button
                  type="button"
                  onClick={() => setType('away')}
                  className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11.5px] font-bold transition ${
                    type === 'away' ? 'bg-[#eab308] text-[#111412]' : 'text-[#b5beb8]'
                  }`}
                >
                  <Bus className="h-3.5 w-3.5" /> Auswärts
                </button>
                <button
                  type="button"
                  onClick={() => setType('general')}
                  className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11.5px] font-bold transition ${
                    type === 'general' ? 'bg-[#f2efe9] text-[#111412]' : 'text-[#b5beb8]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" /> Allgemein
                </button>
              </div>

              {/* Competition picker (incl. DFB-Pokal!) */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                  Wettbewerb
                </label>
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  {COMPETITIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCompetition(c.id)}
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                        competition === c.id
                          ? 'bg-[#f2efe9] text-[#111412]'
                          : 'bg-[#f2efe9]/[0.05] text-[#b5beb8] ring-1 ring-white/[0.06]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stadium selector */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                  Stadion
                </label>
                {selectedStadium && !showStadiumPicker ? (
                  <button
                    type="button"
                    onClick={() => setShowStadiumPicker(true)}
                    className="flex w-full items-center justify-between rounded-xl p-3 text-left ring-1 ring-white/15"
                    style={{
                      background: `linear-gradient(135deg, ${selectedStadium.colors[0]}33, #171d19)`,
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[13px] font-black ring-1 ring-white/20"
                        style={{
                          background: `linear-gradient(135deg, ${selectedStadium.colors[0]}, ${selectedStadium.colors[1]})`,
                          color: selectedStadium.accentText ?? '#ffffff',
                        }}
                      >
                        {selectedStadium.clubShort}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-[#f2efe9]">
                          {selectedStadium.name}
                        </p>
                        <p className="truncate text-[11.5px] text-[#c7cec9]">
                          {selectedStadium.club}
                          {distInfo ? ` · ${distInfo.isEstimated ? 'ca. ' : ''}${formatKm(distInfo.km)}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="ml-2 text-[11px] font-bold text-[#eab308]">Ändern</span>
                  </button>
                ) : (
                  <div className="rounded-xl bg-[#f2efe9]/[0.04] p-2.5 ring-1 ring-white/10">
                    <div className="mb-2 flex items-center gap-2 rounded-lg bg-black/35 px-3 py-2">
                      <Search className="h-4 w-4 text-[#8c968f]" />
                      <input
                        value={stadiumQuery}
                        onChange={(e) => setStadiumQuery(e.target.value)}
                        placeholder="Verein, Stadion oder Stadt…"
                        className="w-full bg-transparent text-[13.5px] text-[#f2efe9] outline-none placeholder:text-[#6f7872]"
                      />
                    </div>
                    <div className="no-scrollbar max-h-[190px] overflow-y-auto">
                      {filteredStadiums.map((s) => {
                        const d = getDistanceToStadium(
                          settings.homeCity,
                          s,
                          settings.distanceMode,
                          carRouteCache
                        );
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setStadiumId(s.id);
                              setShowStadiumPicker(false);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: s.colors[0] }}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-semibold text-[#f2efe9]">
                                  {s.club}
                                </p>
                                <p className="truncate text-[11px] text-[#9aa39d]">
                                  {s.name} · {s.league}. Liga
                                </p>
                              </div>
                            </div>
                            {d && (
                              <span className="tabular ml-2 shrink-0 text-[11px] text-[#9aa39d]">
                                {formatKm(d.km)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Date + Score */}
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                    Datum
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full rounded-xl bg-[#f2efe9]/[0.06] px-3 py-2.5 text-[14px] text-[#f2efe9] ring-1 ring-white/10 outline-none focus:ring-[#eab308]/60"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                    Ergebnis
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      inputMode="numeric"
                      value={homeScore}
                      onChange={(e) => setHomeScore(e.target.value)}
                      placeholder="–"
                      className="font-display tabular w-full rounded-xl bg-[#f2efe9]/[0.06] py-2 text-center text-[19px] font-black text-[#f2efe9] ring-1 ring-white/10 outline-none focus:ring-[#eab308]/60"
                    />
                    <span className="font-bold text-[#6f7872]">:</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      inputMode="numeric"
                      value={awayScore}
                      onChange={(e) => setAwayScore(e.target.value)}
                      placeholder="–"
                      className="font-display tabular w-full rounded-xl bg-[#f2efe9]/[0.06] py-2 text-center text-[19px] font-black text-[#f2efe9] ring-1 ring-white/10 outline-none focus:ring-[#eab308]/60"
                    />
                  </div>
                </div>
              </div>

              {/* Match title / opponent */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                  Spiel / Gegner (optional)
                </label>
                <input
                  value={opponent}
                  onChange={(e) => setOpponent(e.target.value)}
                  placeholder="z. B. 1. FC Magdeburg – HSV"
                  className="w-full rounded-xl bg-[#f2efe9]/[0.06] px-3.5 py-2.5 text-[14px] text-[#f2efe9] ring-1 ring-white/10 outline-none placeholder:text-[#6f7872] focus:ring-[#eab308]/60"
                />
              </div>

              {/* Tags */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_TAGS.map((tag) => {
                    const active = tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold ring-1 transition ${
                          active
                            ? 'bg-[#22a055]/25 text-[#f2efe9] ring-[#22a055]/60'
                            : 'bg-[#f2efe9]/[0.04] text-[#9aa39d] ring-white/[0.08]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                  Notizen
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Stimmung, Block, Stadionwurst, Erinnerungen…"
                  className="w-full resize-none rounded-xl bg-[#f2efe9]/[0.06] px-3.5 py-2.5 text-[14px] text-[#f2efe9] ring-1 ring-white/10 outline-none placeholder:text-[#6f7872] focus:ring-[#eab308]/60"
                />
              </div>

              {/* Photos */}
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[10.5px] font-bold tracking-wider text-[#9aa39d] uppercase">
                    Fotos ({allPreviewPhotos.length}/{MAX_PHOTOS_PER_VISIT})
                  </label>
                  <button
                    type="button"
                    disabled={compressing || allPreviewPhotos.length >= MAX_PHOTOS_PER_VISIT}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#f2efe9]/[0.08] px-3 py-1.5 text-[11.5px] font-bold text-[#f2efe9] ring-1 ring-white/10 active:scale-95 disabled:opacity-45"
                  >
                    {compressing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#eab308]" />
                    ) : (
                      <Camera className="h-3.5 w-3.5 text-[#eab308]" />
                    )}
                    Foto hinzufügen
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleFilesSelected}
                  />
                </div>

                {allPreviewPhotos.length > 0 && (
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                    {allPreviewPhotos.map((p) => (
                      <div key={p.id} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/15">
                        <img src={p.dataUrl} alt="Stadionfoto" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            p.isNew
                              ? setNewPhotos((prev) => prev.filter((x) => x.id !== p.id))
                              : (() => {
                                  setExistingPhotos((prev) => prev.filter((x) => x.id !== p.id));
                                  setRemovedPhotoIds((prev) => [...prev, p.id]);
                                })()
                          }
                          aria-label="Foto entfernen"
                          className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving || compressing}
                className="mb-3 w-full rounded-xl bg-[#22a055] py-3.5 text-[15px] font-bold text-[#f2efe9] shadow-[0_6px_20px_rgba(34,160,85,0.3)] active:scale-[0.98] disabled:opacity-60"
              >
                {saving ? 'Speichere…' : editingVisit ? 'Änderungen speichern' : 'Eintrag speichern'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
