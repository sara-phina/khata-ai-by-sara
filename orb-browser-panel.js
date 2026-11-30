/* ==========================================================================
   Khata AI (Powered by Sara AI • SERAFINA)
   Part B: OrbBrowserPanel UI & Non-Destructive Intent Hook
   - Corner Orb animates to bottom-right (~60px, 0.9s ease) + speech bubble
   - Full-screen slide-up browser: traffic-light dots, rounded address bar,
     tabs, gradient loader, Hindi typing summary, result cards (new tab),
     "ye bhi dekho" chips, "Nayi search" close, hi-IN TTS + Stop
   ========================================================================== */
(function initOrbBrowserPanel(globalObj) {
  if (typeof document === "undefined") return;

  const REDUCED_MOTION = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const searchHook = globalObj.createWebSearchHook({ mode: "mock" });

  let isOpen = false;
  let activeTab = "all"; // "all" | "summary" | "links"
  let typingTimer = null;
  let typedChars = 0;
  let fullSummaryTarget = "";
  let isReadingAloud = false;
  let mounted = false;

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stopBrowserSpeech() {
    isReadingAloud = false;
    if (typeof setAIState === "function" && isOpen) setAIState("idle");
    syncCornerOrbAndBubble();
  }

  function speakHindiSummary(text, onDone) {
    const clean = String(text || "").trim();
    if (!clean) return;
    stopBrowserSpeech();
    isReadingAloud = true;
    if (typeof setAIState === "function") setAIState("speaking");
    syncCornerOrbAndBubble(clean);

    const finish = () => {
      isReadingAloud = false;
      syncCornerOrbAndBubble();
      if (onDone) onDone();
    };
    if (typeof speakWithPolly === "function") {
      void speakWithPolly(clean).finally(finish);
    } else {
      finish();
    }
  }

  function clearTyping() {
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }

  function startSummaryTyping(summaryText) {
    clearTyping();
    fullSummaryTarget = String(summaryText || "");
    const targetEl = document.getElementById("orbbrowserSummaryText");
    if (!targetEl) return;
    if (REDUCED_MOTION || fullSummaryTarget.length <= 4) {
      typedChars = fullSummaryTarget.length;
      targetEl.textContent = fullSummaryTarget;
      return;
    }
    typedChars = 0;
    targetEl.innerHTML = '<span class="orbbrowser-cursor" aria-hidden="true"></span>';
    typingTimer = setInterval(() => {
      typedChars += 3;
      if (typedChars >= fullSummaryTarget.length) {
        clearTyping();
        targetEl.textContent = fullSummaryTarget;
      } else {
        targetEl.innerHTML = escHtml(fullSummaryTarget.slice(0, typedChars)) + '<span class="orbbrowser-cursor" aria-hidden="true"></span>';
      }
    }, 18);
  }

  function syncCornerOrbAndBubble(customBubbleText) {
    const orb = document.getElementById("orbbrowserCornerOrb");
    const bubble = document.getElementById("orbbrowserSpeechBubble");
    const bTxt = document.getElementById("orbbrowserBubbleText");
    const bStop = document.getElementById("orbbrowserBubbleStop");
    const panelStop = document.getElementById("orbbrowserStopVoiceBtn");
    if (!orb || !bubble) return;

    const snap = searchHook.getState();
    orb.classList.toggle("is-visible", isOpen);
    orb.classList.toggle("is-thinking", snap.status === "loading");
    orb.classList.toggle("is-speaking", isReadingAloud);

    const msg = customBubbleText || (
      snap.status === "loading" ? "ठीक है, सर्च कर रही हूँ..." :
      isReadingAloud ? "मैं सारांश पढ़कर सुना रही हूँ..." :
      snap.summary ? snap.summary.slice(0, 96) + (snap.summary.length > 96 ? "..." : "") :
      ""
    );

    if (isOpen && msg) {
      bubble.classList.add("is-visible");
      if (bTxt) bTxt.textContent = msg;
    } else {
      bubble.classList.remove("is-visible");
    }

    if (bStop) bStop.style.display = isReadingAloud ? "inline-flex" : "none";
    if (panelStop) panelStop.style.display = isReadingAloud ? "inline-flex" : "none";
  }

  function ensureMounted() {
    if (mounted) return;
    let host = document.getElementById("orbbrowser-mount");
    if (!host) {
      host = document.createElement("div");
      host.id = "orbbrowser-mount";
      document.body.appendChild(host);
    }
    host.innerHTML = `
      <div class="orbbrowser-backdrop" id="orbbrowserBackdrop" aria-hidden="true"></div>
      <section class="orbbrowser-panel" id="orbbrowserPanel" role="dialog" aria-modal="true" aria-label="Sara AI Web Browser" aria-hidden="true">
        <form class="orbbrowser-chrome" id="orbbrowserOmniForm">
          <div class="orbbrowser-dots" aria-hidden="true">
            <span class="orbbrowser-dot orbbrowser-dot--r"></span>
            <span class="orbbrowser-dot orbbrowser-dot--a"></span>
            <span class="orbbrowser-dot orbbrowser-dot--g"></span>
          </div>
          <div class="orbbrowser-omnibox">
            <span class="orbbrowser-omni-lock" aria-hidden="true">🔒</span>
            <input class="orbbrowser-omni-in" id="orbbrowserOmniInput" type="search" placeholder="कुछ भी सर्च करें..." autocomplete="off" aria-label="Web search query" />
            <button class="orbbrowser-omni-go" type="submit">खोजें</button>
          </div>
          <div class="orbbrowser-chrome-actions">
            <button class="orbbrowser-btn orbbrowser-btn--stop" id="orbbrowserStopVoiceBtn" type="button" style="display:none;">⏹ आवाज़ रोकें</button>
            <button class="orbbrowser-btn orbbrowser-btn--primary" id="orbbrowserCloseBtn" type="button">✕ नई सर्च</button>
          </div>
        </form>

        <nav class="orbbrowser-tabs" aria-label="Browser tabs">
          <button class="orbbrowser-tab is-active" data-obtab="all" type="button">🌐 सभी परिणाम</button>
          <button class="orbbrowser-tab" data-obtab="summary" type="button">✨ हिंदी सारांश</button>
          <button class="orbbrowser-tab" data-obtab="links" type="button">🔗 वेब लिंक (<span id="orbbrowserLinkCount">0</span>)</button>
        </nav>

        <div class="orbbrowser-loader-track"><div class="orbbrowser-loader-fill" id="orbbrowserLoaderFill"></div></div>

        <div class="orbbrowser-viewport" id="orbbrowserViewport"></div>
      </section>

      <div class="orbbrowser-speech-bubble" id="orbbrowserSpeechBubble" aria-live="polite">
        <div class="orbbrowser-bubble-head">
          <span>✦ Sara AI</span>
          <button class="orbbrowser-bubble-stop" id="orbbrowserBubbleStop" type="button" style="display:none;">⏹ रोकें</button>
        </div>
        <div id="orbbrowserBubbleText">ठीक है, सर्च कर रही हूँ...</div>
      </div>

      <button class="orbbrowser-corner-orb" id="orbbrowserCornerOrb" type="button" aria-label="बोलने के लिए Sara ऑर्ब पर टैप करें" title="फिर से बोलने के लिए टैप करें">
        <span class="orbbrowser-corner-orb-core" aria-hidden="true"></span>
      </button>
    `;

    document.getElementById("orbbrowserOmniForm").onsubmit = (e) => {
      e.preventDefault();
      const val = (document.getElementById("orbbrowserOmniInput").value || "").trim();
      if (val) openAndSearch(val);
    };
    document.getElementById("orbbrowserCloseBtn").onclick = closePanel;
    document.getElementById("orbbrowserBackdrop").onclick = closePanel;
    document.getElementById("orbbrowserStopVoiceBtn").onclick = stopBrowserSpeech;
    document.getElementById("orbbrowserBubbleStop").onclick = stopBrowserSpeech;

    document.getElementById("orbbrowserCornerOrb").onclick = () => {
      stopBrowserSpeech();
      if (typeof toggleListening === "function") toggleListening(false);
    };

    host.querySelectorAll("[data-obtab]").forEach((btn) => {
      btn.onclick = () => {
        activeTab = btn.dataset.obtab || "all";
        host.querySelectorAll("[data-obtab]").forEach((t) => t.classList.toggle("is-active", t.dataset.obtab === activeTab));
        renderViewport(searchHook.getState(), false);
      };
    });

    searchHook.subscribe((snap) => {
      const loader = document.getElementById("orbbrowserLoaderFill");
      if (loader) loader.classList.toggle("is-loading", snap.status === "loading");
      const lc = document.getElementById("orbbrowserLinkCount");
      if (lc) lc.textContent = String((snap.results || []).length);
      const omni = document.getElementById("orbbrowserOmniInput");
      if (omni && snap.query) omni.value = snap.query;

      renderViewport(snap, snap.status === "success");
      syncCornerOrbAndBubble();

      if (snap.status === "success" && isOpen) {
        speakHindiSummary(snap.summary);
      } else if (snap.status === "error" && isOpen) {
        if (typeof setAIState === "function") setAIState("error");
        speakHindiSummary(snap.error || "सर्च में समस्या आई।");
      }
    });

    mounted = true;
  }

  function renderViewport(snap, animateSummary = false) {
    const vp = document.getElementById("orbbrowserViewport");
    if (!vp) return;

    if (snap.status === "loading") {
      vp.innerHTML = `
        <article class="orbbrowser-summary-card">
          <div class="orbbrowser-summary-head">
            <div class="orbbrowser-summary-title"><span>✦</span> <span>Sara AI वेब खोज रही है...</span></div>
          </div>
          <div class="orbbrowser-summary-text">"${escHtml(snap.query)}" के लिए ताज़ा व सटीक परिणाम निकाले जा रहे हैं...</div>
        </article>
      `;
      return;
    }

    if (snap.status === "error") {
      vp.innerHTML = `<div class="orbbrowser-empty-box">${escHtml(snap.error || "कोई परिणाम नहीं मिला। कृपया दोबारा प्रयास करें।")}</div>`;
      return;
    }

    const showSummary = activeTab === "all" || activeTab === "summary";
    const showLinks = activeTab === "all" || activeTab === "links";
    const results = snap.results || [];
    const related = snap.related || [];

    const summaryHtml = showSummary ? `
      <article class="orbbrowser-summary-card">
        <div class="orbbrowser-summary-head">
          <div class="orbbrowser-summary-title"><span>✦</span> <span>Sara AI • हिंदी सारांश</span></div>
          <button class="orbbrowser-btn" id="orbbrowserReadBtn" type="button">🔊 सुनें</button>
        </div>
        <div class="orbbrowser-summary-text" id="orbbrowserSummaryText">${animateSummary ? "" : escHtml(snap.summary)}</div>
      </article>
    ` : "";

    const linksHtml = showLinks ? `
      <section>
        <div class="orbbrowser-sec-heading">वेब परिणाम (${results.length})</div>
        ${results.length ? `
          <div class="orbbrowser-results-grid">
            ${results.map((r) => `
              <a class="orbbrowser-result-card" href="${escHtml(r.url)}" target="_blank" rel="noopener noreferrer">
                <div class="orbbrowser-result-top">
                  ${r.image ? `<img class="orbbrowser-thumb" src="${escHtml(r.image)}" alt="${escHtml(r.title)}" loading="lazy" onerror="this.style.display='none'" />` : ""}
                  <div style="min-width:0;flex:1;">
                    <div class="orbbrowser-source-badge">${escHtml(r.source || "वेब स्रोत")}</div>
                    <div class="orbbrowser-result-title">${escHtml(r.title)}</div>
                  </div>
                </div>
                <div class="orbbrowser-result-snippet">${escHtml(r.snippet)}</div>
                <div class="orbbrowser-result-cta">नए टैब में खोलें ↗</div>
              </a>
            `).join("")}
          </div>
        ` : `<div class="orbbrowser-empty-box">कोई सीधा वेब लिंक नहीं मिला — कृपया खोज बदलकर देखें।</div>`}
      </section>
    ` : "";

    const relatedHtml = (related.length && activeTab === "all") ? `
      <section>
        <div class="orbbrowser-sec-heading">ये भी देखो</div>
        <div class="orbbrowser-related-row">
          ${related.map((qTxt) => `<button class="orbbrowser-related-chip" type="button" data-related="${escHtml(qTxt)}">🔍 ${escHtml(qTxt)}</button>`).join("")}
        </div>
      </section>
    ` : "";

    vp.innerHTML = summaryHtml + linksHtml + relatedHtml;

    const readBtn = document.getElementById("orbbrowserReadBtn");
    if (readBtn) readBtn.onclick = () => speakHindiSummary(snap.summary);

    vp.querySelectorAll("[data-related]").forEach((chip) => {
      chip.onclick = () => openAndSearch(chip.dataset.related);
    });

    if (animateSummary && snap.summary) {
      startSummaryTyping(snap.summary);
    }
  }

  async function openAndSearch(query) {
    ensureMounted();
    isOpen = true;
    activeTab = "all";
    document.querySelectorAll("[data-obtab]").forEach((t) => t.classList.toggle("is-active", t.dataset.obtab === "all"));

    const backdrop = document.getElementById("orbbrowserBackdrop");
    const panel = document.getElementById("orbbrowserPanel");
    const orb = document.getElementById("orbbrowserCornerOrb");

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");

    if (orb) {
      orb.classList.add("is-visible");
      orb.classList.remove("is-docked");
      setTimeout(() => {
        if (isOpen) orb.classList.add("is-docked");
      }, 30);
    }

    if (typeof setAIState === "function") setAIState("thinking");
    speakHindiSummary("ठीक है, सर्च कर रही हूँ");
    await searchHook.search(query);
  }

  function closePanel() {
    isOpen = false;
    clearTyping();
    stopBrowserSpeech();
    searchHook.reset();

    const backdrop = document.getElementById("orbbrowserBackdrop");
    const panel = document.getElementById("orbbrowserPanel");
    const orb = document.getElementById("orbbrowserCornerOrb");
    const bubble = document.getElementById("orbbrowserSpeechBubble");

    if (backdrop) {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
    }
    if (panel) {
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
    }
    if (orb) {
      orb.classList.remove("is-visible", "is-docked", "is-thinking", "is-speaking");
    }
    if (bubble) bubble.classList.remove("is-visible");
    if (typeof setAIState === "function") setAIState("idle");
  }

  function installCommandRouterHook() {
    ensureMounted();
    if (typeof globalObj.handleUserCommand === "function" && !globalObj.__orbBrowserWrapped) {
      globalObj.__orbBrowserWrapped = true;
      const origHandleUserCommand = globalObj.handleUserCommand;
      globalObj.handleUserCommand = async function wrappedHandleUserCommand(raw) {
        const text = String(raw || "").trim();
        const decision = globalObj.OrbIntentRouter
          ? globalObj.OrbIntentRouter.classifyIntent(text, typeof state !== "undefined" ? state : null)
          : { intent: "business", cleanedQuery: text };

        if (decision.intent === "web_search") {
          const askIn = document.getElementById("askInput");
          const topIn = document.getElementById("topAskInput");
          if (askIn) askIn.value = "";
          if (topIn) topIn.value = "";
          if (typeof setSaraTranscript === "function") {
            setSaraTranscript(text, "ठीक है, सर्च कर रही हूँ...");
          }
          return await openAndSearch(decision.cleanedQuery || text);
        }

        return await origHandleUserCommand.apply(this, arguments);
      };
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installCommandRouterHook);
  } else {
    installCommandRouterHook();
  }

  globalObj.OrbBrowserPanel = {
    openAndSearch,
    close: closePanel,
    stopSpeech: stopBrowserSpeech,
    getSearchHook: () => searchHook,
    isOpen: () => isOpen
  };
})(typeof window !== "undefined" ? window : globalThis);
