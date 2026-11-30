/* ==========================================================================
   Khata AI (Powered by Sara AI • SERAFINA)
   Part A: Non-destructive Hindi UI & Orb Glass State Polish
   Calls / observes existing UI only — zero removals or business logic edits.
   ========================================================================== */
(function initOrbDesignPolish() {
  if (typeof document === "undefined") return;

  const HINDI_TEXT_MAP = {
    "Quick Actions": "त्वरित कार्य",
    "AI Insights": "AI अंतर्दृष्टि",
    "Today": "आज",
    "Yesterday": "कल",
    "This Month": "इस महीने",
    "All": "सभी",
    "Custom": "कस्टम",
    "Collection − expenses": "कुल प्राप्ति − खर्च",
    "Manual एंट्री": "मैनुअल एंट्री",
    "Visit Source ↗": "स्रोत खोलें ↗",
    "Open in Maps ↗": "मैप में खोलें ↗",
    "Company & Product Architecture": "कंपनी और प्रोडक्ट संरचना"
  };

  function applyHindiPolishPass() {
    const lang = (typeof state !== "undefined" && state && state.lang) || document.documentElement.lang || "hi";
    if (lang !== "hi") return;

    const selectors = [
      ".seg-btn",
      ".section-title",
      ".kpi-sub",
      ".hero-q-pill span",
      ".qa-tile span",
      ".go-hint-chip span",
      "#cloudStatusTxt",
      "#liveKhataBtnLbl",
      "#launchLiveStockBtn span"
    ];

    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        const raw = (el.textContent || "").trim();
        if (HINDI_TEXT_MAP[raw]) {
          el.textContent = HINDI_TEXT_MAP[raw];
        }
      });
    });

    const netSub = document.getElementById("kpiNetSub");
    if (netSub && netSub.textContent.trim() === "Collection − expenses") {
      netSub.textContent = "कुल प्राप्ति − खर्च";
    }
    const cloudTxt = document.getElementById("cloudStatusTxt");
    if (cloudTxt && cloudTxt.textContent.trim() === "Sydney Cloud Live") {
      cloudTxt.textContent = "क्लाउड सिंक चालू";
    }
  }

  function syncOrbGlassState() {
    const mode = (typeof state !== "undefined" && state && state.aiState) ? String(state.aiState).toLowerCase() : "idle";
    const cls = (
      mode === "listening" ? "orbbrowser-orb--listening" :
      mode === "thinking" ? "orbbrowser-orb--thinking" :
      mode === "speaking" ? "orbbrowser-orb--speaking" :
      "orbbrowser-orb--idle"
    );
    ["homeGlobeBox", "globeTapArea"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el || !el.classList) return;
      el.classList.remove(
        "orbbrowser-orb--idle",
        "orbbrowser-orb--listening",
        "orbbrowser-orb--thinking",
        "orbbrowser-orb--speaking"
      );
      el.classList.add(cls);
    });
  }

  function attachPolishObservers() {
    applyHindiPolishPass();
    syncOrbGlassState();

    const pill = document.getElementById("aiStatePill");
    const status = document.getElementById("globeStatus");
    const langEl = document.getElementById("langLabel");

    if (typeof MutationObserver !== "undefined") {
      const stateObs = new MutationObserver(syncOrbGlassState);
      if (pill) stateObs.observe(pill, { attributes: true, childList: true, characterData: true, subtree: true });
      if (status) stateObs.observe(status, { attributes: true, childList: true, characterData: true, subtree: true });

      const langObs = new MutationObserver(applyHindiPolishPass);
      if (langEl) langObs.observe(langEl, { childList: true, characterData: true, subtree: true });
    }

    if (typeof setAIState === "function" && !window.__orbPolishHooked) {
      window.__orbPolishHooked = true;
      const origSetAIState = setAIState;
      window.setAIState = function(nextMode) {
        origSetAIState.apply(this, arguments);
        syncOrbGlassState();
      };
      if (typeof applyLanguage === "function") {
        const origApplyLang = applyLanguage;
        window.applyLanguage = function(lang) {
          origApplyLang.apply(this, arguments);
          applyHindiPolishPass();
        };
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachPolishObservers);
  } else {
    attachPolishObservers();
  }
})();
