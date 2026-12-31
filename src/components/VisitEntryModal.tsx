import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bus,
  Camera,
  Loader2,
  MapPin,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { STADIUM_BY_ID, STADIUMS } from '../data/stadiums';
import type { MatchTag, PhotoRecord, VisitRecord, VisitType } from '../types';
import { useApp } from '../context/AppContext';
import { compressPhotoFile } from '../services/imageService';
import { getDistanceToStadium } from '../services/distanceService';
import { formatKm, getTodayISO } from '../utils/format';

const ALL_TAGS: MatchTag[] = ['Flutlicht', 'Derby', 'Pokal', 'Regen', 'Ausverkauft', 'Erstes Mal'];
const MAX_PHOTOS_PER_VISIT = 10;

interface VisitEntryModalProps {
  open: boolean;
  initialType?: VisitType;
  initialStadiumId?: string | null;
  editingVisit?: VisitRecord | null;
  onClose: () => void;
  onSaved?: (stadiumId: string, isFirstVisit: boolean) => void;
}

export function VisitEntryModal({
  open,
  initialType = 'general',
  initialStadiumId = null,
  editingVisit = null,
  onClose,
  onSaved,
}: VisitEntryModalProps) {
  const { settings, carRouteCache, saveVisit, getPhotosForIds, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [type, setType] = useState<VisitType>(initialType);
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
    } else {
      setType(initialType);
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
  }, [open, editingVisit, initialType, initialStadiumId, getPhotosForIds]);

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
      if (files.length > remaining) {
        showToast(`Es wurden ${remaining} Fotos hinzugefügt (Limit: ${MAX_PHOTOS_PER_VISIT})`);
      }
    } catch {
      showToast('Foto konnte nicht verarbeitet werden');
    } finally {
      setCompressing(false);
    }
  };

  const removeExistingPhoto = (id: string) => {
    setExistingPhotos((prev) => prev.filter((p) => p.id !== id));
    setRemovedPhotoIds((prev) => [...prev, id]);
  };

  const removeNewPhoto = (id: string) => {
    setNewPhotos((prev) => prev.filter((p) => p.id !== id));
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
        showToast(editingVisit ? 'Eintrag aktualisiert' : 'Besuch gespeichert');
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/78 backdrop-blur-md"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel flex max-h-[92vh] w-full max-w-[460px] flex-col rounded-t-[32px] pt-3"
          >
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" />
            <div className="flex items-center justify-between px-5 pb-3">
              <h3 className="text-[18px] font-extrabold text-white">
                {editingVisit
                  ? 'Eintrag bearbeiten'
                  : type === 'away'
                  ? 'Auswärtsfahrt eintragen'
                  : 'Stadionbesuch eintragen'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="scroll-touch pb-safe-sheet flex-1 overflow-y-auto px-5"
            >
              {/* Type segmented switch */}
              <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-white/[0.05] p-1 ring-1 ring-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setType('general')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-bold transition ${
                    type === 'general'
                      ? 'bg-emerald-400 text-[#05120e]'
                      : 'text-slate-300'
                  }`}
                >
                  <MapPin className="h-4 w-4" /> Besuch
                </button>
                <button
                  type="button"
                  onClick={() => setType('away')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-bold transition ${
                    type === 'away'
                      ? 'bg-sky-400 text-[#041421]'
                      : 'text-slate-300'
                  }`}
                >
                  <Bus className="h-4 w-4" /> Auswärtsfahrt
                </button>
              </div>

              {/* Stadium selector */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Stadion
                </label>
                {selectedStadium && !showStadiumPicker ? (
                  <button
                    type="button"
                    onClick={() => setShowStadiumPicker(true)}
                    className="flex w-full items-center justify-between rounded-2xl p-3 text-left ring-1 ring-white/15"
                    style={{
                      background: `linear-gradient(135deg, ${selectedStadium.colors[0]}33, rgba(16,22,34,0.85))`,
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[10px] font-black ring-1 ring-white/25"
                        style={{
                          background: `linear-gradient(135deg, ${selectedStadium.colors[0]}, ${selectedStadium.colors[1]})`,
                          color: selectedStadium.accentText ?? '#ffffff',
                        }}
                      >
                        {selectedStadium.clubShort}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-white">
                          {selectedStadium.name}
                        </p>
                        <p className="truncate text-[11.5px] text-slate-300">
                          {selectedStadium.club}
                          {distInfo ? ` · ${distInfo.isEstimated ? 'ca. ' : ''}${formatKm(distInfo.km)}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="ml-2 text-[11px] font-semibold text-emerald-300">Ändern</span>
                  </button>
                ) : (
                  <div className="rounded-2xl bg-white/[0.04] p-2.5 ring-1 ring-white/10">
                    <div className="mb-2 flex items-center gap-2 rounded-xl bg-black/30 px-3 py-2">
                      <Search className="h-4 w-4 text-slate-400" />
                      <input
                        value={stadiumQuery}
                        onChange={(e) => setStadiumQuery(e.target.value)}
                        placeholder="Verein, Stadion oder Stadt…"
                        className="w-full bg-transparent text-[13.5px] text-white outline-none placeholder:text-slate-500"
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
                            className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-left hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: s.colors[0] }}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-semibold text-white">
                                  {s.club}
                                </p>
                                <p className="truncate text-[11px] text-slate-400">
                                  {s.name} · {s.league}. Liga
                                </p>
                              </div>
                            </div>
                            {d && (
                              <span className="tabular ml-2 shrink-0 text-[11px] text-slate-400">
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

              {/* Date + Score row */}
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Datum
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full rounded-2xl bg-white/[0.06] px-3 py-2.5 text-[14px] text-white ring-1 ring-white/10 outline-none focus:ring-emerald-400/50"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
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
                      className="tabular w-full rounded-2xl bg-white/[0.06] py-2.5 text-center text-[15px] font-bold text-white ring-1 ring-white/10 outline-none focus:ring-emerald-400/50"
                    />
                    <span className="font-bold text-slate-500">:</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      inputMode="numeric"
                      value={awayScore}
                      onChange={(e) => setAwayScore(e.target.value)}
                      placeholder="–"
                      className="tabular w-full rounded-2xl bg-white/[0.06] py-2.5 text-center text-[15px] font-bold text-white ring-1 ring-white/10 outline-none focus:ring-emerald-400/50"
                    />
                  </div>
                </div>
              </div>

              {/* Optional opponent / match title */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Gegner (optional)
                </label>
                <input
                  value={opponent}
                  onChange={(e) => setOpponent(e.target.value)}
                  placeholder={type === 'away' ? 'z. B. FCM vs. Gastgeber' : 'z. B. HSV, Pokalspiel…'}
                  className="w-full rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-[14px] text-white ring-1 ring-white/10 outline-none placeholder:text-slate-500 focus:ring-emerald-400/50"
                />
              </div>

              {/* Optional match tags */}
              <div className="mb-4">
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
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
                        className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 transition ${
                          active
                            ? 'bg-emerald-400/20 text-emerald-200 ring-emerald-300/40'
                            : 'bg-white/[0.04] text-slate-400 ring-white/[0.08]'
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
                <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Notizen
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Stimmung, Block, Stadionwurst, Erinnerungen…"
                  className="w-full resize-none rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-[14px] text-white ring-1 ring-white/10 outline-none placeholder:text-slate-500 focus:ring-emerald-400/50"
                />
              </div>

              {/* Multi-photo upload section */}
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Fotos ({allPreviewPhotos.length}/{MAX_PHOTOS_PER_VISIT})
                  </label>
                  <button
                    type="button"
                    disabled={compressing || allPreviewPhotos.length >= MAX_PHOTOS_PER_VISIT}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1 text-[11.5px] font-semibold text-white ring-1 ring-white/10 active:scale-95 disabled:opacity-45"
                  >
                    {compressing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-300" />
                    ) : (
                      <Camera className="h-3.5 w-3.5 text-emerald-300" />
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
                      <div key={p.id} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/15">
                        <img src={p.dataUrl} alt="Stadionfoto" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => (p.isNew ? removeNewPhoto(p.id) : removeExistingPhoto(p.id))}
                          aria-label="Foto entfernen"
                          className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-1.5 text-[10.5px] text-slate-500">
                  Automatisch scharf optimiert (
                  {settings.photoQuality === 'high' ? '2048 px Extra hoch' : '1600 px Standard'}) · nur lokal gespeichert
                </p>
              </div>

              <button
                type="submit"
                disabled={saving || compressing}
                className="mb-3 w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 py-3.5 text-[15px] font-bold text-[#05120e] shadow-[0_8px_28px_rgba(52,211,153,0.28)] active:scale-[0.98] disabled:opacity-60"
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
