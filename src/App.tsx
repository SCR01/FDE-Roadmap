import React, { useCallback, useEffect, useState } from "react";
import { LandingPage } from "./components/LandingPage";
import { RoadmapPage } from "./components/RoadmapPage";
import { SiteHeader } from "./components/SiteHeader";
import { UnlockPage } from "./components/UnlockPage";
import { CURRICULUM_CHAPTERS, TOTAL_CHECKPOINTS } from "./data/curriculum";
import { AppPage, RoadmapProgress, UnlockState } from "./types";
import {
  loadProgress,
  loadUnlockState,
  resetProgressStorage,
  saveProgress,
  saveUnlockState,
} from "./utils/storage";

const VALID_CHAPTER_IDS = new Set(CURRICULUM_CHAPTERS.map((ch) => ch.id));

function parseHashRoute(): { page: AppPage; chapterId?: string } {
  if (typeof window === "undefined") return { page: "landing" };
  const hash = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
  if (!hash || hash === "home" || hash === "overview") return { page: "landing" };
  if (hash === "unlock") return { page: "unlock" };
  if (hash === "roadmap") return { page: "roadmap" };
  if (VALID_CHAPTER_IDS.has(hash)) {
    return { page: "roadmap", chapterId: hash };
  }
  return { page: "landing" };
}

function resolveGatedPage(isUnlocked: boolean): { page: AppPage; chapterId?: string } {
  if (!isUnlocked) {
    return { page: "unlock" };
  }
  const route = parseHashRoute();
  // Returning unlocked visitors never need to see the unlock screen again
  if (route.page === "unlock") {
    return { page: "landing" };
  }
  return route;
}

export default function App() {
  const [unlockState, setUnlockState] = useState<UnlockState>(() => loadUnlockState());
  const [page, setPage] = useState<AppPage>(() => resolveGatedPage(unlockState.isUnlocked).page);
  const [progress, setProgress] = useState<RoadmapProgress>(() => {
    const stored = loadProgress();
    const route = resolveGatedPage(unlockState.isUnlocked);
    if (route.chapterId && VALID_CHAPTER_IDS.has(route.chapterId)) {
      return { ...stored, activeChapterId: route.chapterId };
    }
    return stored;
  });

  // Normalize URL hash immediately if a locked visitor lands directly on a guide URL
  useEffect(() => {
    if (!unlockState.isUnlocked) {
      if (window.location.hash !== "#unlock") {
        window.history.replaceState(null, "", "#unlock");
      }
      if (page !== "unlock") {
        setPage("unlock");
      }
    } else if (window.location.hash === "#unlock") {
      window.history.replaceState(null, "", "#home");
      if (page === "unlock") {
        setPage("landing");
      }
    }
  }, [unlockState.isUnlocked, page]);

  // Guard browser back/forward and manual hash changes
  useEffect(() => {
    const onHashChange = () => {
      const resolved = resolveGatedPage(unlockState.isUnlocked);
      setPage(resolved.page);
      if (!unlockState.isUnlocked) {
        if (window.location.hash !== "#unlock") {
          window.history.replaceState(null, "", "#unlock");
        }
        return;
      }
      if (window.location.hash === "#unlock") {
        window.history.replaceState(null, "", "#home");
      }
      if (resolved.chapterId && VALID_CHAPTER_IDS.has(resolved.chapterId)) {
        setProgress((prev) => ({ ...prev, activeChapterId: resolved.chapterId! }));
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [unlockState.isUnlocked]);

  // Persist progress locally whenever it changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Persist permanent unlock flag strictly after successful backend verification
  useEffect(() => {
    if (unlockState.isUnlocked) {
      saveUnlockState(unlockState);
    }
  }, [unlockState]);

  const navigate = useCallback(
    (nextPage: AppPage, chapterId?: string) => {
      if (!unlockState.isUnlocked) {
        setPage("unlock");
        if (window.location.hash !== "#unlock") {
          window.location.hash = "unlock";
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Already unlocked users clicking "Unlock guide" go straight to the roadmap overview
      const targetPage: AppPage = nextPage === "unlock" ? "landing" : nextPage;
      setPage(targetPage);
      if (chapterId && VALID_CHAPTER_IDS.has(chapterId)) {
        setProgress((prev) => ({ ...prev, activeChapterId: chapterId }));
        window.location.hash = chapterId;
      } else if (targetPage === "landing") {
        window.location.hash = "home";
      } else {
        window.location.hash = targetPage;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [unlockState.isUnlocked]
  );

  const handleSelectChapter = useCallback(
    (chapterId: string) => {
      if (!unlockState.isUnlocked) {
        setPage("unlock");
        window.location.hash = "unlock";
        return;
      }
      if (!VALID_CHAPTER_IDS.has(chapterId)) return;
      setProgress((prev) => ({ ...prev, activeChapterId: chapterId }));
      setPage("roadmap");
      window.location.hash = chapterId;
    },
    [unlockState.isUnlocked]
  );

  const handleToggleCheckpoint = useCallback((checkpointId: string) => {
    setProgress((prev) => {
      const exists = prev.completedCheckpointIds.includes(checkpointId);
      const nextIds = exists
        ? prev.completedCheckpointIds.filter((id) => id !== checkpointId)
        : [...prev.completedCheckpointIds, checkpointId];

      const justCompletedAll =
        nextIds.length >= TOTAL_CHECKPOINTS &&
        prev.completedCheckpointIds.length < TOTAL_CHECKPOINTS;

      return {
        ...prev,
        completedCheckpointIds: nextIds,
        completedAt:
          nextIds.length >= TOTAL_CHECKPOINTS
            ? prev.completedAt ?? new Date().toISOString()
            : null,
        celebrationDismissed: justCompletedAll
          ? false
          : nextIds.length < TOTAL_CHECKPOINTS
          ? false
          : prev.celebrationDismissed,
      };
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    window.location.hash = "chapter-01";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleDismissCelebration = useCallback(() => {
    setProgress((prev) => ({ ...prev, celebrationDismissed: true }));
  }, []);

  const handleCompleteUnlock = useCallback((postUrl: string) => {
    const nextState: UnlockState = {
      isUnlocked: true,
      postUrl,
      unlockedAt: new Date().toISOString(),
    };
    // Save immediately to localStorage before switching routes
    saveUnlockState(nextState);
    setUnlockState(nextState);
    setPage("landing");
    window.history.replaceState(null, "", "#home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#17151B]">
      <SiteHeader
        currentPage={page}
        onNavigate={(nextPage) => navigate(nextPage)}
        completedCount={progress.completedCheckpointIds.length}
        totalCount={TOTAL_CHECKPOINTS}
      />

      {!unlockState.isUnlocked || page === "unlock" ? (
        <UnlockPage
          initialPostUrl={unlockState.postUrl}
          onCompleteUnlock={handleCompleteUnlock}
        />
      ) : page === "landing" ? (
        <LandingPage
          onNavigate={(nextPage) => navigate(nextPage)}
          onSelectChapter={handleSelectChapter}
          completedCheckpointIds={progress.completedCheckpointIds}
          isUnlocked={unlockState.isUnlocked}
        />
      ) : (
        <RoadmapPage
          progress={progress}
          onSelectChapter={handleSelectChapter}
          onToggleCheckpoint={handleToggleCheckpoint}
          onResetProgress={handleResetProgress}
          onDismissCelebration={handleDismissCelebration}
          onGoHome={() => navigate("landing")}
        />
      )}
    </div>
  );
}
