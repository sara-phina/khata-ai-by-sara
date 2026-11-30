# SaraBox (Khata AI) — Voice-First AI Business Manager & Showroom Sales Assistant

**Live Prototype:** https://staging.dukn4vj48suhk.amplifyapp.com/  
**Demo Video:** <PASTE_YOUR_YOUTUBE_LINK_HERE>  
**Built by:** Prince Rajak (B.Sc. Hons. Instrumentation, Bhaskaracharya College of Applied Sciences, University of Delhi)

---

## Problem Statement
Over 63 million Indian MSMEs, kirana/apparel retailers, and local caterers still run daily billing, udhaar (credit) ledgers, and stock tracking on paper registers or complex English-only ERPs. Shopkeepers cannot type during rush hours, and customer negotiations + GST/tax invoicing stay disconnected from inventory.

## Solution
**SaraBox (powered by Sara AI)** is a bilingual (Hindi, Hinglish, English, Marathi, Gujarati), voice-first PWA and showroom kiosk that runs an entire retail shop hands-free using wake-word voice commands (`"Hey Sara"`):

1. **Live Khata (Voice Ledger):** Natural Hindi/Hinglish voice entries (*"Sharma ji ke ₹2,400 udhaar likho"*) with duplicate-customer disambiguation, Hindi number parsing, idempotent DynamoDB commits, and tamper-audit alerts.
2. **Live Stock & Rates:** Real-time voice catalog and pricing updates synced across counter and digital storefront.
3. **Customer Mode (AI Showroom Salesgirl):** Interactive voice sales assistant for retail showrooms (demoed on *Mehta Vastralaya*) featuring:
   - Voice-driven product discovery & filtering by color, budget, and occasion
   - Live price negotiation routed to the shop owner's screen for instant Approve / Counter / Decline
   - Voice/touch customer detail capture, dynamic UPI QR + Cash checkout, live paper tax invoice, and digital rubber-stamp receipt
   - Animated 3D dotted Sara orb with synchronized lip/speech motion

## Cloud & AI Architecture (Serverless, Multi-Tenant)
- **Frontend:** Progressive Web App (`index.html`, `voice-picker-customer.html`) hosted on **AWS Amplify** with Web Speech API wake-word/STT and `postMessage` bridge (`khata-core-bridge`) between Owner Mode and Customer Kiosk.
- **Backend:** Serverless Python runtime on **AWS Lambda (`ap-southeast-2`)** separated into Owner Ledger (`lambda_function.py`) and Customer Salesgirl (`customer_mode_sara.py`) with strict allowed-action validation per screen.
- **Database:** Multi-tenant **Amazon DynamoDB (`SeraBoxLedger`)** single-table design partitioned by `shop_id` (`#PROD`, `#CUST`, `#MEM`, `#IDEM` for idempotency).
- **LLM & Voice Failover Chain:**
  - **LLM:** Multi-key Groq round-robin failover (`llama-3.3-70b-versatile` / fast fallback) → **Google Gemini 2.5 Flash** JSON mode → **AWS Bedrock** (owner intelligence).
  - **Voice (TTS):** **Sarvam AI** expressive Indian female voice (`bulbul` multi-key failover) → **Amazon Polly** (`Kiara` / `Kajal` / `Aditi`) → Browser `SpeechSynthesis`.

## Repository Structure
- `index.html` — Main Khata AI Owner Dashboard, Live Khata, Live Stock, and embedded Customer Mode
- `voice-picker-customer.html` — Standalone & Kiosk Customer Mode UI, 3D Sara Orb, Live Invoice & UPI QR
- `lambda_function.py` — Core AWS Lambda handler, deterministic ledger engine, DynamoDB persistence & Polly TTS
- `customer_mode_sara.py` — Customer Mode salesgirl LLM orchestrator, action sanitizer & Sarvam AI TTS
- `manifest.json` & `sw.js` — PWA offline shell & installable manifest
