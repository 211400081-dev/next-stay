# Next-Stay: Complete Project Documentation (A to Z)

**Next-Stay** is a professional-grade Hotel Management System designed for seamless automation of hospitality operations in Pakistan. It combines a premium React-based frontend with a robust Node.js/MongoDB backend, specifically tailored for the local market with PKR support and Karachi timezone synchronization.

---

## 🛠️ 1. Technical Architecture

### Tech Stack
*   **Frontend:** React (Vite) + Framer Motion (Animations) + Lucide (Icons) + Vanilla CSS (Premium UI)
*   **Backend:** Node.js + Express.js
*   **Database:** MongoDB (Mongoose ODM)
*   **AI Engine:** Groq SDK (Llama 3.3 70B) for Chat & Sentiment Analysis
*   **Payments:** Stripe (Native PKR support)
*   **Email:** Nodemailer (Dynamic SMTP templates)
*   **Timezone:** Strict `Asia/Karachi` (PKT) synchronization across all layers

### Key Technical Patterns
*   **Role-Based Access Control (RBAC):** Middleware-enforced roles (`admin`, `reception`, `housekeeping`, `guest`).
*   **Real-time Polling:** Staff dashboards use 10-second adaptive polling for live occupancy and task tracking.
*   **Centralized Date Handling:** All components use `dateUtils.js` to ensure 100% consistency with PKT, avoiding local browser time drifts.
*   **Audit Logger:** Comprehensive tracking of every critical action (check-in, status change, maintenance report) with actor ID and impact details.
*   **Auto-Cancellation Job:** A background process runs every 10 minutes to cancel "Pay at Hotel" bookings that exceed the 5-hour confirmation window.

---

## 🗺️ 2. Core Business Logic & Flows

### A. The Room Status Cycle (State Machine)
Rooms transition through a strict logic to ensure data integrity:
1.  **Available:** Default state. Open for all booking types.
2.  **Booked:** Reserved. The room title is blocked on the Reception Calendar.
3.  **Occupied:** Guest has checked in. Reception confirms → Status: `Occupied`.
4.  **Dirty:** System auto-marks room as `Dirty` immediately upon checkout.
5.  **In Progress:** Housekeeping has started the cleaning session.
6.  **Maintenance:** Blocks the room from the booking engine. Only Admin can resolve this back to `Dirty`.

### B. Booking & Verification Flow
1.  **Selection:** Search with filters (Price, Capacity, Amenities).
2.  **Validation:** Dual-layer check (Frontend UI + Backend Mongoose Query) for date overlaps.
3.  **Checkout Requirements:**
    *   **CNIC:** Strict 13-digit validation.
    *   **Phone:** Strict 11-digit validation.
4.  **Payment Models:**
    *   **Online (Stripe):** Immediate payment in PKR. Status: `confirmed`.
    *   **Pay at Hotel:** Status: `pending`. Triggers the 5-hour countdown.

---

## 📊 3. Visual System Flows

### I. Comprehensive Booking Lifecycle
```mermaid
graph TD
    A[Guest: Room Search] --> B{Room Available?}
    B -- No --> A
    B -- Yes --> C[Checkout Form]
    C --> D{Payment?}
    D -- Online --> E[Stripe PKR]
    E --> F[Booking: CONFIRMED]
    D -- Pay at Hotel --> G[Booking: PENDING]
    G --> H{5-Hour Window}
    H -- Expired --> I[System: AUTO-CANCEL]
    H -- Staff Confirms --> F
    F --> J[Status: ROOM BOOKED]
    J --> K[Check-in]
    K --> L[Status: ROOM OCCUPIED]
```

### II. Housekeeping & Maintenance Flow
```mermaid
stateDiagram-v2
    [*] --> Dirty : After Checkout
    Dirty --> In_Progress : Staff Starts
    In_Progress --> Available : Staff Completes
    
    Available --> Maintenance : Issue Reported
    Occupied --> Maintenance : Issue Reported
    In_Progress --> Maintenance : Issue Reported
    
    Maintenance --> Dirty : Admin Resolves
```

### III. AI Receptionist Logic
```mermaid
sequenceDiagram
    participant G as Guest (UI)
    participant C as ChatBot Component
    participant S as Server (Express)
    participant AI as AI Service (Groq)
    participant DB as System Context

    G->>C: Asks "What is the price of Deluxe?"
    C->>S: POST /api/ai/chat
    S->>DB: Fetch Current Prices & Policy
    S->>AI: Prompt + Context + History
    AI-->>S: Response in Roman Urdu/English
    S-->>C: JSON Response
    C->>G: Friendly Message
```

---

## 👥 4. Module Specifications

### 📂 Guest Module (Customer Experience)
*   **Dynamic Landing:** Real-time "Featured Rooms" based on ratings.
*   **Booking Dashboard:** Self-service portal to view history and download PDF Invoices.
*   **Smart Chat:** Llama-3 powered receptionist that knows your hotel's specific pricing and policies.
*   **Security:** Email-based password recovery and profile management.

### 📂 Administration (Management & Strategy)
*   **AI Insights:** Sentiment analysis of guest reviews to identify areas of improvement.
*   **Staff Control:** Complete CRUD for Receptionists and Housekeeping accounts.
*   **Finance:** Multi-currency ready reporting (focused on PKR) with exportable data.
*   **Global Settings:** Dynamic control over Tax Rates, Contact Info, and the Auto-Cancellation timer.

### 📂 Receptionist (Operations)
*   **Live Dashboard:** Real-time view of "Expected Arrivals" and "Due Departures".
*   **Drag-&-Drop Calendar:** Visual management of all reservations on a timeline.
*   **Walk-in Engine:** Quick booking for offline guests with immediate invoice generation.
*   **Billing Center:** Manage split payments, discounts, and extra service charges.

### 📂 Housekeeping (Service Quality)
*   **Task Hub:** Mobile-optimized list of rooms requiring attention.
*   **Real-time Reports:** Ability to flag "Maintenance Issues" instantly, which notifies Admin.
*   **Audit Trail:** Every room cleaned is logged with a timestamp for performance tracking.

---

## ✅ 5. Compliance & Security
*   **Data Integrity:** Mongoose schemas enforce strict types for all financial transactions.
*   **Authentication:** JWT-based session management with role-protected API endpoints.
*   **Regional Accuracy:** Fixed UTC+5 offset ensures "Check-in Date" matches the wall clock in Pakistan precisely.

---
*Last Updated: December 2025*
*Created & Maintained by Antigravity AI*
