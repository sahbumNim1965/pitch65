import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Loader2, Search, Trash2, X } from 'lucide-react';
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
      setType(resolveVisitTypeFromMatch(prefillMatch, settings.favoriteClubId));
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
    const remaining = MAX_PHOTOS_PER_VISIT - (existingPhotos.length + newPhotos.length);
    if (remaining <= 0) return;

    setCompressing(true);
    try {
      const compressed: PhotoRecord[] = [];
      for (const file of files.slice(0, remaining)) {
        compressed.push(await compressPhotoFile(file, editingVisit?.id ?? 'pending', settings.photoQuality));
      }
      setNewPhotos((prev) => [...prev, ...compressed]);
    } catch {
      showToast('Foto fehlgeschlagen');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stadiumId) {
      showToast('Stadion wählen');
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
        showToast(editingVisit ? 'Gespeichert' : 'Eingetragen');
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
          className="fixed inset-0 z-[56] flex items-end justify-center bg-black/84"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="sheet-max-h flex w-full max-w-[480px] flex-col border-t border-[#2c2c2c] bg-[#0a0a0a]"
          >
            <div className="rule-b flex shrink-0 items-center justify-between px-4 py-3">
              <h3 className="font-display text-[22px] leading-none font-black text-white uppercase">
                {editingVisit ? 'Bearbeiten' : 'Eintrag'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#2c2c2c] text-white active:bg-white active:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto px-4 pt-4"
            >
              {/* Type */}
              <div className="mb-4 grid grid-cols-3 border border-[#2c2c2c]">
                {([
                  { id: 'home', label: 'Heim' },
                  { id: 'away', label: 'Auswärts' },
                  { id: 'general', label: 'Allgemein' },
                ] as const).map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setType(t.id)}
                    className={`font-display py-2.5 text-[12.5px] font-black tracking-wider uppercase ${
                      i > 0 ? 'border-l border-[#2c2c2c]' : ''
                    } ${type === t.id ? 'bg-white text-black' : 'text-[#888]'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Competition */}
              <div className="mb-4">
                <p className="font-display mb-1.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  Wettbewerb
                </p>
                <div className="no-scrollbar flex gap-1 overflow-x-auto">
                  {COMPETITIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCompetition(c.id)}
                      className={`font-display shrink-0 border px-2.5 py-1.5 text-[11px] font-bold tracking-wider uppercase ${
                        competition === c.id
                          ? 'border-white bg-white text-black'
                          : 'border-[#2c2c2c] text-[#999]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stadium */}
              <div className="mb-4">
                <p className="font-display mb-1.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  Stadion
                </p>
                {selectedStadium && !showStadiumPicker ? (
                  <button
                    type="button"
                    onClick={() => setShowStadiumPicker(true)}
                    className="flex w-full items-center justify-between border border-[#2c2c2c] bg-[#111] p-3 text-left"
                    style={{ borderLeft: `3px solid ${selectedStadium.colors[0]}` }}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-white">{selectedStadium.name}</p>
                      <p className="truncate text-[11.5px] text-[#888]">
                        {selectedStadium.club}
                        {distInfo ? ` · ${distInfo.isEstimated ? '~' : ''}${formatKm(distInfo.km)}` : ''}
                      </p>
                    </div>
                    <span className="font-display ml-2 text-[11px] font-bold tracking-wider text-white uppercase">
                      Ändern
                    </span>
                  </button>
                ) : (
                  <div className="border border-[#2c2c2c] bg-black p-2">
                    <div className="mb-2 flex items-center gap-2 border-b border-[#222] px-1 pb-2">
                      <Search className="h-4 w-4 text-[#777]" />
                      <input
                        value={stadiumQuery}
                        onChange={(e) => setStadiumQuery(e.target.value)}
                        placeholder="Verein oder Stadion"
                        className="w-full bg-transparent text-[13.5px] text-white outline-none placeholder:text-[#555]"
                      />
                    </div>
                    <div className="no-scrollbar max-h-[190px] divide-y divide-[#1a1a1a] overflow-y-auto">
                      {filteredStadiums.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setStadiumId(s.id);
                            setShowStadiumPicker(false);
                          }}
                          className="flex w-full items-center justify-between px-1 py-2 text-left active:bg-[#161616]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: s.colors[0] }} />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-bold text-white">{s.club}</p>
                              <p className="truncate text-[11px] text-[#777]">{s.name}</p>
                            </div>
                          </div>
                          <span className="font-display text-[11px] font-bold text-[#666]">
                            {s.league === 3 ? '3. Liga' : `${s.league}. BL`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Date + Score */}
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="font-display mb-1.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                    Datum
                  </p>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full border border-[#2c2c2c] bg-black px-3 py-2.5 text-[13.5px] text-white outline-none focus:border-white"
                  />
                </div>
                <div>
                  <p className="font-display mb-1.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                    Ergebnis
                  </p>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      inputMode="numeric"
                      value={homeScore}
                      onChange={(e) => setHomeScore(e.target.value)}
                      placeholder="–"
                      className="font-display tabular w-full border border-[#2c2c2c] bg-black py-2 text-center text-[20px] font-black text-white outline-none focus:border-white"
                    />
                    <span className="font-bold text-[#666]">:</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      inputMode="numeric"
                      value={awayScore}
                      onChange={(e) => setAwayScore(e.target.value)}
                      placeholder="–"
                      className="font-display tabular w-full border border-[#2c2c2c] bg-black py-2 text-center text-[20px] font-black text-white outline-none focus:border-white"
                    />
                  </div>
                </div>
              </div>

              {/* Opponent */}
              <div className="mb-4">
                <p className="font-display mb-1.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  Spiel
                </p>
                <input
                  value={opponent}
                  onChange={(e) => setOpponent(e.target.value)}
                  placeholder="Optional"
                  className="w-full border border-[#2c2c2c] bg-black px-3 py-2.5 text-[14px] text-white outline-none placeholder:text-[#555] focus:border-white"
                />
              </div>

              {/* Tags */}
              <div className="mb-4">
                <p className="font-display mb-1.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  Tags
                </p>
                <div className="flex flex-wrap gap-1">
                  {ALL_TAGS.map((tag) => {
                    const active = tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`font-display border px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase ${
                          active
                            ? 'border-white bg-white text-black'
                            : 'border-[#2c2c2c] text-[#999]'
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
                <p className="font-display mb-1.5 text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                  Notizen
                </p>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional"
                  className="w-full resize-none border border-[#2c2c2c] bg-black px-3 py-2.5 text-[14px] text-white outline-none placeholder:text-[#555] focus:border-white"
                />
              </div>

              {/* Photos */}
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-display text-[11px] font-bold tracking-[0.14em] text-[#777] uppercase">
                    Fotos ({allPreviewPhotos.length}/{MAX_PHOTOS_PER_VISIT})
                  </p>
                  <button
                    type="button"
                    disabled={compressing || allPreviewPhotos.length >= MAX_PHOTOS_PER_VISIT}
                    onClick={() => fileInputRef.current?.click()}
                    className="font-display inline-flex items-center gap-1.5 border border-[#333] px-2.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase disabled:opacity-40"
                  >
                    {compressing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Camera className="h-3.5 w-3.5" />
                    )}
                    Hinzufügen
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
                      <div key={p.id} className="relative h-24 w-24 shrink-0 overflow-hidden border border-[#2c2c2c]">
                        <img src={p.dataUrl} alt="" className="h-full w-full object-cover" />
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
                          aria-label="Entfernen"
                          className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center bg-black/80 text-white"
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
                className="font-display mb-3 w-full bg-white py-3.5 text-[16px] font-black tracking-[0.14em] text-black uppercase active:bg-[#d4d4d4] disabled:opacity-60"
              >
                {saving ? 'Speichere…' : 'Speichern'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
