# Khata AI (by Sara AI) — Voice-First AI Business Manager & Showroom Sales Assistant

- **Live Working Prototype:** https://staging.dukn4vj48suhk.amplifyapp.com/
- **Demo Video:** https://youtube.com/shorts/EGv3KEf7wxw?si=zYaecyQHRRpRXzWX
- **GitHub Repository:** https://github.com/sara-phina/khata-ai-by-sara
- ## System Architecture
- <img width="1672" height="941" alt="Khata AI Voice-First Retail Architecture (1)" src="https://github.com/user-attachments/assets/cef41dc1-925c-4421-b773-ca9f92ca8687" />

- **Team:** Seraphina.x (`TM-CC3A3217817`) | **Competition ID:** `AWS-9F997EA7D10E`
- - **Official Product Commercial:(AI GENERATED )** https://youtu.be/VMd4nfsO5y4
- **Built by:** Prince Rajak (B.Sc. Hons. Instrumentation, Bhaskaracharya College of Applied Sciences, University of Delhi)

---

## Idea Brief
Over 63 million Indian MSMEs, kirana/apparel retailers, and local caterers still manage daily billing, udhaar (credit) ledgers, and stock tracking on paper registers or complex English-only ERPs. During rush hours, shopkeepers cannot type, and customer price negotiations + tax invoicing stay disconnected from inventory.

**Khata AI (by Sara AI)** is a bilingual (Hindi, Hinglish, English, Marathi, Gujarati), voice-first PWA and showroom kiosk activated by `"Hey Sara"`. It enables shopkeepers to record udhaar/jama ledger entries and update stock rates completely hands-free, while **Customer Mode** acts as an interactive AI showroom salesgirl—helping shoppers discover products by voice, negotiate prices with live owner approval, pay via dynamic UPI QR, and receive an instant rubber-stamped digital tax invoice.

---

## Key Features
1. **Live Khata (Voice Ledger):** Natural Hindi/Hinglish voice entries (*"Sharma ji ke ₹2,400 udhaar likho"*) with duplicate-customer disambiguation, Hindi number parsing, idempotent commits, and tamper-audit history.
2. **Live Stock & Rates:** Real-time voice catalog and pricing updates synced instantly across the owner counter and digital storefront.
3. **Customer Mode (AI Showroom Salesgirl):** Interactive voice kiosk (demoed on *Mehta Vastralaya*) featuring:
   - Voice-driven product filtering by color, budget, and occasion
   - Live price bargaining routed to the shop owner's screen for instant Approve / Counter / Decline
   - Voice/touch customer detail capture, dynamic UPI QR + Cash checkout, live paper tax invoice, and digital rubber-stamp receipt
   - Animated 3D Sara orb synchronized with speech output
4. Bid feature it's especially for India market if aa customer wants to take that product at lower cost the agent sends the request to the owner and takes approval and sells the product at that price .
---

## Build Summary & AWS Cloud Architecture
**Khata AI (by Sara AI)** runs on a 100% serverless, multi-tenant **AWS** architecture designed for zero
## Run locally
1. Clone the repo
2. docker compose up
3. Open http://localhost:3000
No secret keys needed to see the app. Voice/AI features need keys: copy .env.example to .env and fill placeholders (backend runs on AWS Lambda).
