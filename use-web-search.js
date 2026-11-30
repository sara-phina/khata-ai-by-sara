/* ==========================================================================
   Khata AI (Powered by Sara AI • SERAFINA)
   Part B: useWebSearch Hook (Step 2: Rich Mock Data; Step 3: POST /agent/search)
   Zero frontend API keys. Clean state machine: idle -> loading -> success|error
   ========================================================================== */
(function initUseWebSearchHook(globalObj) {
  function getMockSearchPayload(query) {
    const q = String(query || "").trim();
    const lower = q.toLowerCase();

    if (/(?:सोना|सोने|gold|sona|sone|चांदी|chandi|silver)/i.test(lower)) {
      return {
        summary: "आज भारत में 24 कैरेट सोने का औसत भाव लगभग ₹78,450 प्रति 10 ग्राम और 22 कैरेट सोने का भाव ₹71,910 प्रति 10 ग्राम के आसपास चल रहा है। चांदी लगभग ₹94,200 प्रति किलो पर है (स्थानीय ज्वैलर के मेकिंग चार्ज अलग हो सकते हैं)।",
        results: [
          {
            title: "आज का 24K और 22K गोल्ड रेट — प्रमुख भारतीय शहर",
            url: "https://www.goodreturns.in/gold-rates/",
            snippet: "दिल्ली, मुंबई, जयपुर और लखनऊ में आज के ताज़ा सोने व चांदी के बाज़ार भाव, 10 ग्राम और 1 ग्राम रेट चार्ट सहित।",
            source: "Goodreturns",
            image: ""
          },
          {
            title: "MCX Gold & Silver Live Spot Update",
            url: "https://www.moneycontrol.com/commodity/gold-price.html",
            snippet: "अंतर्राष्ट्रीय बुलियन बाज़ार के अनुसार गोल्ड फ्यूचर्स और हाजिर कीमतों में हल्की बढ़त दर्ज की गई है।",
            source: "Moneycontrol",
            image: ""
          },
          {
            title: "ज्वैलरी खरीदते समय हॉलमार्क (HUID) व GST नियम",
            url: "https://www.bis.gov.in/",
            snippet: "सोने के आभूषणों पर 3% GST और BIS HUID हॉलमार्क सत्यापन की आधिकारिक जानकारी।",
            source: "BIS India",
            image: ""
          }
        ],
        related: ["आज चांदी का भाव", "सोने पर GST कितना लगता है", "22K और 24K सोने में अंतर"]
      };
    }

    if (/(?:gst|टैक्स|tax)/i.test(lower)) {
      return {
        summary: "भारत में कपड़े व वस्त्रों पर ₹1,000 तक 5% GST और ₹1,000 से अधिक के रेडीमेड परिधानों पर 12% GST लागू होता है। किराना व पैक्ड खाद्य वस्तुओं पर श्रेणी अनुसार 0%, 5% या 12% GST स्लैब लागू होते हैं।",
        results: [
          {
            title: "CBIC Official GST Rate Finder — टेक्सटाइल व रिटेल स्लैब",
            url: "https://cbic-gst.gov.in/gst-goods-services-rates.html",
            snippet: "HSN कोड के हिसाब से साड़ी, सूट, परिधान और सामान्य दुकान सामग्री की आधिकारिक GST दरें।",
            source: "CBIC GST Portal",
            image: ""
          },
          {
            title: "दुकानदारों के लिए GST बिलिंग और कम्पोज़िशन स्कीम नियम",
            url: "https://www.gst.gov.in/",
            snippet: "छोटे व्यापारियों के लिए इनवॉइस प्रारूप, थ्रेशोल्ड सीमा और मासिक रिटर्न गाइड।",
            source: "GST.gov.in",
            image: ""
          }
        ],
        related: ["कपड़ों पर HSN कोड क्या है", "रेडीमेड गारमेंट GST दर", "सोने पर GST कितना है"]
      };
    }

    if (/(?:मौसम|mausam|weather|बारिश|barish|तापमान|taapman)/i.test(lower)) {
      return {
        summary: "आज मौसम साफ़ से आंशिक रूप से बादल रहने की संभावना है। दिन का तापमान लगभग 24°C और रात का तापमान 13°C के आसपास रहेगा; बारिश की संभावना कम है।",
        results: [
          {
            title: "IMD ताज़ा मौसम पूर्वानुमान (भारत मौसम विज्ञान विभाग)",
            url: "https://mausam.imd.gov.in/",
            snippet: "शहर-वार 7 दिन का तापमान, हवा की गति और वर्षा अलर्ट देखें।",
            source: "IMD Mausam",
            image: ""
          },
          {
            title: "AccuWeather स्थानीय घंटे-दर-घंटे रिपोर्ट",
            url: "https://www.accuweather.com/",
            snippet: "आर्द्रता (Humidity), AQI और शाम के मौसम की सटीक जानकारी।",
            source: "AccuWeather",
            image: ""
          }
        ],
        related: ["कल का मौसम कैसा रहेगा", "जयपुर आज का तापमान", "मानसून अपडेट"]
      };
    }

    return {
      summary: `"${q}" के बारे में मुख्य वेब स्रोतों से ताज़ा जानकारी जुटाई गई है। आप नीचे दिए गए भरोसेमंद लिंक कार्ड खोलकर पूरा विवरण नए टैब में पढ़ सकते हैं या संबंधित विषयों पर क्लिक करके आगे खोज सकते हैं।`,
      results: [
        {
          title: `${q} — ताज़ा जानकारी और गाइड`,
          url: `https://www.google.com/search?q=${encodeURIComponent(q)}`,
          snippet: `"${q}" से जुड़ी प्रमुख ख़बरें, रेट अपडेट और विश्वसनीय वेब स्रोत एक साथ देखें।`,
          source: "Web Search",
          image: ""
        },
        {
          title: `${q} — हिंदी विश्वकोश व संदर्भ`,
          url: `https://hi.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`,
          snippet: "विषय की पृष्ठभूमि, मुख्य तथ्य और परिभाषा सरल हिंदी भाषा में पढ़ें।",
          source: "Wikipedia हिन्दी",
          image: ""
        }
      ],
      related: ["आज सोने का भाव", "GST rate kya hai", "आज का मौसम कैसा है"]
    };
  }

  function createWebSearchHook(initialOptions = {}) {
    const hookState = {
      mode: initialOptions.mode || "mock", // "mock" | "live"
      endpoint: initialOptions.endpoint || "/agent/search",
      status: "idle", // "idle" | "loading" | "success" | "error"
      query: "",
      summary: "",
      results: [],
      related: [],
      error: null
    };

    const listeners = new Set();
    function notify() {
      const snap = { ...hookState, results: [...hookState.results], related: [...hookState.related] };
      listeners.forEach((fn) => { try { fn(snap); } catch (e) {} });
    }

    function subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }

    function setMode(nextMode) {
      hookState.mode = nextMode === "live" ? "live" : "mock";
    }

    function setEndpoint(url) {
      if (url) hookState.endpoint = String(url);
    }

    async function search(rawQuery) {
      const q = String(rawQuery || "").trim();
      if (!q) {
        hookState.status = "error";
        hookState.error = "कृपया खोजने के लिए कोई प्रश्न लिखें या बोलें।";
        notify();
        return hookState;
      }

      hookState.status = "loading";
      hookState.query = q;
      hookState.summary = "";
      hookState.results = [];
      hookState.related = [];
      hookState.error = null;
      notify();

      try {
        if (hookState.mode === "mock") {
          await new Promise((r) => setTimeout(r, initialOptions.mockDelayMs ?? 520));
          const payload = getMockSearchPayload(q);
          hookState.status = "success";
          hookState.summary = payload.summary || "सारांश उपलब्ध नहीं है।";
          hookState.results = Array.isArray(payload.results) ? payload.results : [];
          hookState.related = Array.isArray(payload.related) ? payload.related : [];
          notify();
          return hookState;
        }

        const headers = { "Content-Type": "application/json" };
        if (typeof initialOptions.getAuthHeaders === "function") {
          Object.assign(headers, initialOptions.getAuthHeaders() || {});
        }
        const res = await fetch(hookState.endpoint, {
          method: "POST",
          headers,
          body: JSON.stringify({ query: q, lang: "hi" })
        });
        const data = await res.json();
        if (!res.ok || data.status === "error") {
          throw new Error(data.error || data.reply || "सर्च सेवा में अस्थायी समस्या आई।");
        }
        const results = Array.isArray(data.results) ? data.results : [];
        hookState.status = "success";
        hookState.summary = data.summary || (results.length ? "नीचे प्रमुख परिणाम दिए गए हैं।" : "इस विषय पर कोई परिणाम नहीं मिला — कृपया दूसरे शब्दों में खोजें।");
        hookState.results = results;
        hookState.related = Array.isArray(data.related) ? data.related : [];
        notify();
        return hookState;
      } catch (err) {
        hookState.status = "error";
        hookState.error = err.message || "इंटरनेट सर्च में त्रुटि आई — कृपया दोबारा प्रयास करें।";
        hookState.summary = hookState.error;
        notify();
        return hookState;
      }
    }

    function reset() {
      hookState.status = "idle";
      hookState.query = "";
      hookState.summary = "";
      hookState.results = [];
      hookState.related = [];
      hookState.error = null;
      notify();
    }

    return { subscribe, search, reset, setMode, setEndpoint, getState: () => ({ ...hookState }) };
  }

  globalObj.createWebSearchHook = createWebSearchHook;
})(typeof window !== "undefined" ? window : globalThis);
