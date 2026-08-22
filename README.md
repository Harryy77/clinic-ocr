# ClinicOCR — AI-Powered Medical Document Intelligence Platform

ClinicOCR is an AI SaaS platform designed for small clinics and medical practitioners that converts handwritten prescriptions into structured, searchable digital medical records using **Tesseract OCR**, **Image Preprocessing**, and **Google Gemini Flash AI**.

---

## Key Features

### Phase 1 (MVP)
- **Dashboard Overview**: Metrics for Total Patients, Total Prescriptions, Starred/Important Count, and Recent Prescriptions.
- **Patient Management**: Full CRUD operations for patients (Name, Age, Gender, Phone) with searchable directory.
- **Prescription Upload & Processing**:
  - Image uploader (JPG, JPEG, PNG, webcam capture, plus 1-click sample prescriptions).
  - Tesseract OCR engine extracts verbatim raw text with live progress feedback.
  - Google Gemini Flash corrects transcription mistakes, structures medications, extracts dosage/frequency, and generates clinical summaries.
- **Doctor Review & Verification Workspace**:
  - Side-by-side zoomable image viewer alongside editable medical data.
  - Doctor maintains 100% final authority before saving records to Neon PostgreSQL.
- **Patient History & Timeline**:
  - Chronological timeline of all prescription visits with instant summaries and medicine badges.

### Phase 2 Enhancements
- **Smart Image Quality Check**: Automatic pre-OCR analysis for blurriness (Laplacian variance), low lighting/glare, and cropping warnings.
- **OCR Confidence Indicator**: Overall confidence rating (`Excellent`, `Good`, `Needs Review`) with word-level confidence highlights.
- **Smart Medicine Recognition**: Medicine badges with detection for uncertainty (e.g. `Possibly Levolin`), interactive medicine editor table.
- **Unified Multi-Field Search**: Search across patient names, phone numbers, medicine names, dates, and clinical tags.
- **Prescription Tags**: Auto-generated and custom clinical tags (`Fever`, `Pediatric`, `Antibiotic`, `ENT`, `Pain Relief`, etc.).
- **Doctor Personal Notes**: Dedicated notes and advice field.
- **⭐ Important Records**: Pin critical prescriptions to the top of patient history.
- **Medical Report & PDF Export**: Instant printable and downloadable PDF prescription reports.

---

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React, Sonner
- **Backend & Database**: Next.js Server Actions, Route Handlers, Neon PostgreSQL, Drizzle ORM (with in-memory fallback)
- **OCR & AI**: Tesseract.js (OCR), Google Gemini Flash (`@google/generative-ai`)
- **PDF Generation**: jsPDF, html2canvas

---

## Environment Configuration

Create a `.env.local` file:
```env
# Neon PostgreSQL Connection URL
DATABASE_URL=postgresql://user:password@ep-sample-123.us-east-2.aws.neon.tech/neondb?sslmode=require

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here
```

*(Note: The platform is built with a resilient zero-config fallback mode so it runs out-of-the-box even prior to configuring environment keys).*

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev

# 3. Open in your browser
http://localhost:3000
```
