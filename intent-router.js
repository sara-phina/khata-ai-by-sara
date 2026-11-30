/* ==========================================================================
   Khata AI (Powered by Sara AI • SERAFINA)
   Part B: Intent Router (Business Command vs General/Web Search Query)
   Routes shopkeeping/UI/creator commands to existing flows cleanly.
   ========================================================================== */
(function initOrbIntentRouter(globalObj) {
  const EXPLICIT_WEB_RE = /(?:search\s*karo|google\s*karo|web\s*search|internet\s*(?:par|pe|mein|me)|खोजो|सर्च\s*करो|इंटरनेट\s*पर|गूगल\s*करो|\bgoogle\b|\bsearch\b)/i;

  const BUSINESS_GUARD_RE = /(?:उधार|udhaar|udhar|जमा|jama|नकद|cash|upi|ऑनलाइन|online|बिक्री|bikri|खर्च|kharch|expense|स्टॉक|stock|कैटलॉग|catalogue|catalog|साड़ी|saree|सूट|suit|कुर्ता|kurta|बिल|bill|पर्चा|parcha|\bqr\b|क्यूआर|स्कैनर|scanner|खाता|khata|हिसाब|hisab|बकाया|bakaya|बकी|pending|overdue|वसूली|vasooli|क्लोज़िंग|closing|रिपोर्ट|report|इनसाइट्स|insights|whatsapp|व्हाट्सऐप|मर्ज|merge|फोन\s*(?:नंबर|सेव|जोड़)|phone\s*save|सेटिंग्स|settings|डार्क\s*मोड|dark\s*mode|लाइट\s*मोड|light\s*mode|मराठी|marathi|गुजराती|gujarati|english|hindi|किसने\s*बना|बनाया|creator|who\s*made|serafina|sarephina|क्या\s*कर\s*सकती|band\s*karo|बंद\s*करो|kholo|खोलो|jodo|जोड़ो|likho|लिखो|likh|add\s*kar|rate\s*list|रेट\s*लिस्ट|demo\s*mode|डेमो\s*मोड|hey\s*sara|hi\s*sara|hiee|heyy|namaste|नमस्ते|sara\s*live|सारा\s*लाइव)/i;

  const WEB_QUESTION_RE = /(?:सोने\s*का\s*भाव|sone\s*ka\s*bhav|gold\s*(?:rate|price)|चांदी\s*का\s*भाव|silver\s*(?:rate|price)|chandi\s*ka\s*bhav|petrol\s*(?:ka\s*)?(?:rate|price|daam|dam)?|diesel\s*(?:ka\s*)?(?:rate|price|daam|dam)?|पेट्रोल|डीजल|gst\s*(?:rate|slab|क्या|कितना)|टैक्स\s*रेट|tax\s*rate|मौसम|mausam|weather|temperature|तापमान|बारिश|barish|news|समाचार|samachar|cricket|match\s*score|nifty|sensex|share\s*market|बैंक\s*छुट्टी|bank\s*holiday|train\s*(?:status|ticket)|pm\s*kisan|sarkari\s*yojana|kya\s*hota\s*hai|kaisa\s*hai|kya\s*hai\b|क्या\s*होता\s*है|who\s*is|what\s*is|explain|recipe|कैसे\s*बनता|kaise\s*banta|ipl|world\s*cup|dollar\s*(?:rate|ka\s*rate)|rupee|rupay|ifsc\s*code|pin\s*code|std\s*code|population|jankari|जानकारी)/i;

  function cleanSearchQuery(raw) {
    return String(raw || "")
      .replace(/^(?:hey|heyy|hi|hiee|hello|हे|हाय)?\s*(?:sara|sarah|सारा)?[\s,।:;-]*/i, "")
      .replace(/^(?:search\s*karo|google\s*karo|web\s*search|सर्च\s*करो|खोजो|गूगल\s*करो|इंटरनेट\s*पर\s*(?:खोजो|बताओ|देखो))[\s,:-]*/i, "")
      .replace(/\s*(?:search\s*karo|google\s*karo|सर्च\s*करो|खोजो)\s*$/i, "")
      .trim() || String(raw || "").trim();
  }

  function matchesShopEntity(lowerText, appState) {
    if (!appState) return false;
    const custs = Array.isArray(appState.customers) ? appState.customers : [];
    for (const c of custs) {
      const nm = String(c.customer_name || c.name || "").trim().toLowerCase();
      if (nm.length >= 3 && lowerText.includes(nm)) return true;
    }
    const prods = Array.isArray(appState.products) ? appState.products : [];
    for (const p of prods) {
      const pn = String(p.product_name || "").trim().toLowerCase();
      if (pn.length >= 3 && lowerText.includes(pn)) return true;
    }
    return false;
  }

  function classifyIntent(rawText, appState) {
    const raw = String(rawText || "").trim();
    if (!raw) return { intent: "business", query: raw, cleanedQuery: "", reason: "empty" };

    // 1. Never interrupt an active transaction dialog / clarify / confirm FSM
    const st = appState || (typeof state !== "undefined" ? state : null);
    if (st && (["NEEDS_CLARIFICATION", "AWAITING_CONFIRMATION", "SAVING", "ERROR"].includes(st.txState) || st.dialogFlow || st.liveKhataStandby || st.liveStockStandby)) {
      return { intent: "business", query: raw, cleanedQuery: raw, reason: "active_business_fsm" };
    }

    const lower = raw.toLowerCase();
    // 2. Explicit web search triggers always route to browser unless it's strictly looking inside shop ledger/khata
    if (EXPLICIT_WEB_RE.test(lower) && !/(?:khata|खाता|stock|स्टॉक|customer|ग्राहक|udhaar|उधार)/i.test(lower)) {
      return { intent: "web_search", query: raw, cleanedQuery: cleanSearchQuery(raw), reason: "explicit_web_search" };
    }

    // 3. Guard all shopkeeping, ledger, GST-with-bill, UI automation, greeting, creator & capability queries
    if (BUSINESS_GUARD_RE.test(lower) || matchesShopEntity(lower, st)) {
      return { intent: "business", query: raw, cleanedQuery: raw, reason: "business_guard" };
    }

    // 4. General real-world / web information questions
    if (WEB_QUESTION_RE.test(lower)) {
      return { intent: "web_search", query: raw, cleanedQuery: cleanSearchQuery(raw), reason: "general_web_question" };
    }

    return { intent: "business", query: raw, cleanedQuery: raw, reason: "default_business" };
  }

  globalObj.OrbIntentRouter = {
    classifyIntent,
    cleanSearchQuery,
    isWebQuery(rawText, appState) {
      return classifyIntent(rawText, appState).intent === "web_search";
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
