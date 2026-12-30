import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertCircle, Loader2 } from 'lucide-react';
import { BottomNav, type AppTab } from './components/BottomNav.tsx';
import { BrowseTeas } from './components/BrowseTeas.tsx';
import { ContextBanner } from './components/ContextBanner.tsx';
import { Header } from './components/Header.tsx';
import { PreferenceControls } from './components/PreferenceControls.tsx';
import { RecommendationCard } from './components/RecommendationCard.tsx';
import { TeaShelf } from './components/TeaShelf.tsx';
import catalogData from './data/teas.json';
import { requestRecommendation } from './lib/api.ts';
import {
  loadManualCoords,
  loadTempUnit,
  saveManualCoords,
  saveTempUnit,
  type TempUnit,
} from './lib/preferences.ts';
import {
  addShelfTea,
  getShelfNames,
  hasTeaOnShelf,
  loadShelf,
  removeShelfTea,
  saveShelf,
  type ShelfTea,
} from './lib/shelf.ts';
import {
  type Coordinates,
  detectUserCoordinates,
  fetchLiveWeather,
  getSeason,
  getTimeOfDay,
  OTTAWA_FALLBACK,
} from './lib/weather.ts';
import type {
  CaffeinePref,
  CatalogTea,
  RecommendApiResponse,
  SourceMode,
  TempPref,
  WeatherContext,
} from './shared/schemas.ts';

const MAX_EXCLUDES = 10;
const CATALOG = catalogData as CatalogTea[];
const CATALOG_BY_NAME = new Map(
  CATALOG.map((tea) => [tea.name.trim().toLowerCase(), tea]),
);

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('recommend');
  const [tempUnit, setTempUnit] = useState<TempUnit>(() => loadTempUnit());
  const [tempPref, setTempPref] = useState<TempPref>('auto');
  const [caffeinePref, setCaffeinePref] = useState<CaffeinePref>('auto');
  const [mode, setMode] = useState<SourceMode>('explore');

  const [shelf, setShelf] = useState<ShelfTea[]>(() => loadShelf());
  const shelfRef = useRef<ShelfTea[]>(shelf);
  const [shelfError, setShelfError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [excludeTeas, setExcludeTeas] = useState<string[]>([]);
  const [manualCoords, setManualCoords] = useState<Coordinates | null>(() =>
    loadManualCoords(),
  );

  useEffect(() => {
    shelfRef.current = shelf;
    saveShelf(shelf);
  }, [shelf]);

  useEffect(() => {
    saveTempUnit(tempUnit);
  }, [tempUnit]);

  useEffect(() => {
    saveManualCoords(manualCoords);
  }, [manualCoords]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  function handleChangeTemp(next: TempPref) {
    setTempPref(next);
    setExcludeTeas([]);
  }

  function handleChangeCaffeine(next: CaffeinePref) {
    setCaffeinePref(next);
    setExcludeTeas([]);
  }

  function handleChangeMode(next: SourceMode) {
    setMode(next);
    setExcludeTeas([]);
  }

  const weatherQuery = useQuery({
    queryKey: [
      'weather',
      manualCoords?.latitude ?? 'auto',
      manualCoords?.longitude ?? 'auto',
      manualCoords?.locationName ?? 'auto',
    ],
    queryFn: async () => {
      const coords = manualCoords ?? (await detectUserCoordinates());
      return fetchLiveWeather(coords);
    },
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });

  const activeWeatherContext: WeatherContext = weatherQuery.data?.context ?? {
    season: getSeason(new Date(), OTTAWA_FALLBACK.latitude),
    timeOfDay: getTimeOfDay(new Date().getHours()),
    temperatureC: 10,
    weatherDescription: 'Mild skies',
    locationName: OTTAWA_FALLBACK.locationName,
  };

  const recommendMutation = useMutation<
    RecommendApiResponse,
    Error,
    { excludes: string[]; overrideMode?: SourceMode }
  >({
    mutationFn: async ({ excludes, overrideMode }) => {
      const effectiveMode = overrideMode ?? mode;
      return requestRecommendation({
        mode: effectiveMode,
        tempPref,
        caffeinePref,
        context: activeWeatherContext,
        shelf: getShelfNames(shelfRef.current),
        excludeTeas: excludes.slice(-MAX_EXCLUDES),
      });
    },
    onSuccess: (data, variables) => {
      const name = data.recommendation.teaName;
      setExcludeTeas((prev) => {
        const base = variables.excludes.length === 0 ? [] : prev;
        if (base.some((t) => t.toLowerCase() === name.toLowerCase())) {
          return base;
        }
        return [...base, name].slice(-MAX_EXCLUDES);
      });
    },
  });

  function showToast(message: string) {
    setToast(message);
  }

  function commitShelf(next: ShelfTea[]) {
    shelfRef.current = next;
    setShelf(next);
  }

  function handlePour(overrideMode?: SourceMode) {
    const effectiveMode = overrideMode ?? mode;
    if (effectiveMode === 'shelf' && shelfRef.current.length === 0) {
      setActiveTab('browse');
      showToast('Add a tea to your shelf first.');
      return;
    }
    recommendMutation.mutate({ excludes: [], overrideMode: effectiveMode });
  }

  function handlePickAnother() {
    if (mode === 'shelf' && shelfRef.current.length === 0) {
      setActiveTab('browse');
      return;
    }
    const currentTea = recommendMutation.data?.recommendation.teaName;
    const nextExcludes =
      currentTea &&
      !excludeTeas.some((t) => t.toLowerCase() === currentTea.toLowerCase())
        ? [...excludeTeas, currentTea].slice(-MAX_EXCLUDES)
        : excludeTeas.slice(-MAX_EXCLUDES);

    recommendMutation.mutate({ excludes: nextExcludes });
  }

  function handleToggleCatalogTea(tea: CatalogTea) {
    setShelfError(null);
    const current = shelfRef.current;
    if (hasTeaOnShelf(current, tea.name)) {
      commitShelf(removeShelfTea(current, tea.name));
      showToast(`Removed ${tea.name}`);
      return;
    }
    const res = addShelfTea(current, {
      id: tea.id,
      name: tea.name,
      category: tea.category,
      isCustom: false,
    });
    if (!res.added) {
      setShelfError(res.error ?? 'Could not add tea.');
      return;
    }
    commitShelf(res.shelf);
    showToast(`Added ${tea.name} to shelf`);
  }

  function handleAddCustomTea(name: string): boolean {
    setShelfError(null);
    const res = addShelfTea(shelfRef.current, { name, isCustom: true });
    if (!res.added) {
      setShelfError(res.error ?? 'Could not add tea.');
      return false;
    }
    commitShelf(res.shelf);
    showToast(`Added ${res.shelf[0]!.name} to shelf`);
    return true;
  }

  function handleAddRecommendedToShelf() {
    const rec = recommendMutation.data?.recommendation;
    if (!rec) return;
    setShelfError(null);
    const catalogMatch = CATALOG_BY_NAME.get(rec.teaName.trim().toLowerCase());
    const res = addShelfTea(shelfRef.current, {
      id: catalogMatch?.id,
      name: catalogMatch?.name ?? rec.teaName,
      category: catalogMatch?.category ?? rec.category,
      isCustom: !catalogMatch,
    });
    if (!res.added) {
      showToast(res.error ?? 'Already on your shelf');
      return;
    }
    commitShelf(res.shelf);
    showToast(`Saved ${res.shelf[0]!.name} to shelf`);
  }

  function handleRemoveShelfTea(id: string) {
    setShelfError(null);
    commitShelf(removeShelfTea(shelfRef.current, id));
  }

  const currentRec = recommendMutation.data?.recommendation;
  const currentRecOnShelf = currentRec
    ? hasTeaOnShelf(shelf, currentRec.teaName)
    : false;

  return (
    <div className="flex min-h-[100dvh] w-full justify-center">
      <div className="parlor-frame flex min-h-[100dvh] w-full max-w-[430px] flex-col">
        <Header />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-card-in pointer-events-none fixed top-[calc(1rem+env(safe-area-inset-top))] left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-border-warm bg-espresso px-4 py-2 text-center text-xs font-semibold text-parlor shadow-lg"
          >
            {toast}
          </div>
        )}

        <main className="flex-1 px-4 pt-2 pb-6">
          {activeTab === 'recommend' && (
            <div className="space-y-4">
              <ContextBanner
                weather={weatherQuery.data}
                isLoading={weatherQuery.isLoading}
                isFetching={weatherQuery.isFetching}
                isError={weatherQuery.isError}
                tempUnit={tempUnit}
                hasManualCity={manualCoords !== null}
                onToggleUnit={() =>
                  setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'))
                }
                onRefresh={() => void weatherQuery.refetch()}
                onSelectCity={(coords) => {
                  setManualCoords(coords);
                  setExcludeTeas([]);
                }}
                onResetCity={() => {
                  setManualCoords(null);
                  setExcludeTeas([]);
                }}
              />

              <PreferenceControls
                tempPref={tempPref}
                caffeinePref={caffeinePref}
                mode={mode}
                shelfCount={shelf.length}
                onChangeTemp={handleChangeTemp}
                onChangeCaffeine={handleChangeCaffeine}
                onChangeMode={handleChangeMode}
                onOpenBrowse={() => {
                  setShelfError(null);
                  setActiveTab('browse');
                }}
              />

              <button
                type="button"
                onClick={() => handlePour()}
                disabled={
                  recommendMutation.isPending ||
                  (mode === 'shelf' && shelf.length === 0)
                }
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-terracotta px-5 font-display text-base font-semibold text-parlor shadow-[var(--shadow-cta)] transition hover:bg-terracotta-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {recommendMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Finding your tea...</span>
                  </>
                ) : (
                  <span>{currentRec ? 'Try another' : 'Recommend a tea'}</span>
                )}
              </button>

              {recommendMutation.isError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-rose bg-blush px-4 py-3 text-xs leading-relaxed text-espresso"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-dark" />
                  <span>{recommendMutation.error.message}</span>
                </div>
              )}

              {currentRec && (
                <RecommendationCard
                  key={`${currentRec.teaName}-${currentRec.servingMethod}`}
                  recommendation={currentRec}
                  fallbackUsed={recommendMutation.data?.fallbackUsed ?? false}
                  mode={mode}
                  tempUnit={tempUnit}
                  isOnShelf={currentRecOnShelf}
                  isPickingAnother={recommendMutation.isPending}
                  onPickAnother={handlePickAnother}
                  onAddToShelf={handleAddRecommendedToShelf}
                />
              )}

              {!currentRec && !recommendMutation.isPending && (
                <p className="px-4 pt-1 text-center text-xs text-cocoa">
                  Matched to your local weather, season, and time of day.
                </p>
              )}
            </div>
          )}

          {activeTab === 'shelf' && (
            <TeaShelf
              shelf={shelf}
              shelfError={shelfError}
              onAddCustomTea={handleAddCustomTea}
              onRemoveTea={handleRemoveShelfTea}
              onOpenBrowse={() => {
                setShelfError(null);
                setActiveTab('browse');
              }}
              onRecommendFromShelf={() => {
                setMode('shelf');
                setExcludeTeas([]);
                setActiveTab('recommend');
                handlePour('shelf');
              }}
            />
          )}

          {activeTab === 'browse' && (
            <BrowseTeas
              shelf={shelf}
              tempUnit={tempUnit}
              onToggleShelfTea={handleToggleCatalogTea}
              shelfError={shelfError}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          shelfCount={shelf.length}
          onChangeTab={(tab) => {
            setShelfError(null);
            setActiveTab(tab);
          }}
        />
      </div>
    </div>
  );
}

export default App;
