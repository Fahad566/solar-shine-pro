/* ============================================================
   SOLAR SHINE PRO — SETTINGS
   Sab kuch yahan se badlein: numbers, rates, chhutti ke din.
   ============================================================ */
window.SITE = {
  name: "Solar Shine Pro",
  partner: "Kharal Solar Installation",

  // Booking ka WhatsApp yahan aayega (country code 92, shuru ka 0 hata kar)
  whatsapp: "923056880294",

  phones: [
    { label: "M Usman (Founder)", number: "0305 6880294" },
    { label: "M Ali (CEO)", number: "0309 1561902" },
    { label: "Kharal Solar — Installation", number: "0305 7307326" },
    { label: "Kharal Solar — Installation", number: "0328 6912293" }
  ],
  address: "Opposite Hascol Pump, Rajapur, Khanewal Road, Multan",
  mapQuery: "Hascol Pump Rajapur Khanewal Road Multan",

  /* ---------- GOOGLE REVIEWS ----------
     googleReviewUrl: Google Business > "Ask for reviews" wala link (g.page/r/.../review)
     googleMapsUrl:   Google Maps par business ka link
     trustindexId:    Trustindex widget code mein loader.js? ke baad wala ID
     Khali chhorein to button Google Maps search khol dega aur widget nahi dikhega. */
  reviews: {
    googleReviewUrl: "",
    googleMapsUrl: "",
    trustindexId: ""
  },

  /* ---------- CLEANING RATES (Rs) — apne rates daal dein ---------- */
  cleaning: {
    perPlate: 120,        // ek plate ka rate
    minimumCharge: 1500,  // kam az kam bill
    monthlyDiscount: 15   // % off: mahine mein 2 visits wale plan par
  },

  /* ---------- BOOKING TIME SLOTS ---------- */
  slots: [
    { id: "morning", label: "Subah", time: "7 – 10 AM" },
    { id: "evening", label: "Shaam", time: "4 – 7 PM" }
  ],
  daysAhead: 21,   // kitne din aage tak booking khuli ho
  weeklyOff: [],   // 0=Sunday ... 5=Friday. Misal: [5] = har Jumma band

  /* ---------- BUSY / BOOKED DIN ----------
     Format: "YYYY-MM-DD" (pura din band) ya "YYYY-MM-DD morning" (sirf ek slot)  */
  blocked: [
    // "2026-12-05",
    // "2026-12-07 morning"
  ],

  /* ---------- GOOGLE SHEET SE FREE DIN (optional) ----------
     Sheet mein 2 columns: date | slot   (slot khali = pura din band)
     File > Share > Publish to web > CSV — wo link yahan paste karein. */
  sheetCsvUrl: ""
};
