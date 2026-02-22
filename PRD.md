# Product Requirements Document (PRD): Sofia P2P Parking Marketplace

## 1. Executive Summary

**The Problem:** Sofia suffers from a chronic shortage of public parking (Blue/Green zones), especially in high-density areas like Lozenets, Medical Academy, and the Center. Concurrently, thousands of private driveways and underground garage spots sit empty during business hours.

**The Solution:** A Peer-to-Peer (P2P) marketplace app that connects private spot owners (Hosts) with drivers (Seekers) needing short-term parking by the hour.

**Objective for MVP:** Launch in a hyper-local zone (e.g., Lozenets), validate the P2P matching model, test the Twilio/GSM barrier integration, and process the first 500 successful transactions.

---

## 2. Target Personas

- **The Host (Supply Side):** "Ivan" lives in a gated complex in Krastova Vada or an apartment block in Lozenets. He has a dedicated parking spot but drives to his office on Tsarigradsko Shose from 09:00 to 18:00. He wants passive income but fears someone will block his spot when he returns home.
- **The Driver (Demand Side):** "Maria" has a dentist appointment near Medical Academy. She is willing to pay a premium (e.g., 3 to 5 BGN/hour) to guarantee a spot immediately rather than circling the block for 20 minutes hoping for a Green Zone spot.

---

## 3. Core Business Logic & Rules

### A. Pricing & Monetization Rules

The platform uses a dual-sided commission model to cover Stripe payment fees and generate platform revenue.

- **Base Rate:** Set by the Host (e.g., 2.00 BGN / hour).
- **Minimum Booking:** 1 hour. Increments of 30 minutes thereafter.
- **Driver Service Fee (Markup):** 15% added to the base rate. (If Base is 2.00 BGN, the Driver sees and pays 2.30 BGN).
- **Host Platform Fee (Take Rate):** 5% deducted from the Host's earnings. (Host receives 1.90 BGN).

### B. The Overstay & Penalty Logic (Crucial for Trust)

If a Driver does not vacate the spot by the end of their booking, it ruins the experience for the Host.

- **Grace Period:** 10 minutes past the booking end-time.
- **Extension:** Drivers can extend the session in the app _only if_ the spot has not been booked by someone else for the immediate next time slot.
- **Penalty Trigger:** At minute 11, the Driver is automatically charged a **Penalty Fee of 20.00 BGN**.
- **Penalty Split:** 10.00 BGN goes to the Host for the severe inconvenience; 10.00 BGN is retained by the platform.

### C. Garage/Barrier Access Logic (MVP)

Since we are not deploying physical IoT hardware in Phase 1, we rely on the existing GSM dialers (barriers that open when called from a permitted phone number).

- **Rule:** The Driver _never_ sees the actual phone number of the barrier.
- **Flow:** The app displays an "Open Barrier" button _only_ during the active booking window. When tapped, the app sends a request to our backend. The backend uses the Twilio API to call the barrier from a centralized virtual platform number. _(Note: The Host must add our Twilio virtual number to their barrier's "whitelist" during onboarding)._

---

## 4. Key User Journeys (Happy Paths)

### Flow 1: Host Lists a Spot

1. Host enters address; map pinpoints GPS coordinates.
2. Host uploads 2-3 clear photos (Driveway, Barrier, Spot itself).
3. Host inputs specific instructions (e.g., "Park between the white pillar and the wall").
4. Host sets the GSM dialer phone number (kept hidden in backend).
5. Host configures Availability Schedule (e.g., "Recurring: Mon-Fri, 09:00-18:00").
6. Host connects their Revolut/Bulgarian Bank IBAN via Stripe Connect.

### Flow 2: Driver Books and Parks

1. Driver opens app, searches destination (e.g., "Pirogov Hospital").
2. Map populates available spots based on `ST_DistanceSphere` spatial query.
3. Driver selects a spot, chooses duration (e.g., 2 hours).
4. App pre-authorizes the Driver's credit card (holds the funds via Stripe).
5. Driver navigates to the GPS pin using Google Maps/Waze integration.
6. Driver arrives, clicks "Open Barrier" in the app (Twilio dials the gate).
7. Driver parks and clicks "I'm Parked".
8. At the end of the session, Driver leaves, clicks "I've Left", and the payment is formally captured.

---

## 5. Edge Cases & Risk Mitigation

| Scenario                                             | System Behavior / Business Rule                                                                                                                                                                                                |
| :--------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Driver cancels booking 5 mins before start.**      | Full refund minus a 0.50 BGN Stripe processing fee to prevent card testing spam.                                                                                                                                               |
| **Host cancels an upcoming booking.**                | Host is penalized in the search ranking algorithm. Driver gets a 100% refund immediately.                                                                                                                                      |
| **Spot is physically occupied when Driver arrives.** | Driver clicks "Report Issue - Spot Taken". Driver must upload a photo as proof. Booking is immediately cancelled/refunded, and Host's profile is temporarily suspended pending review.                                         |
| **Driver damages property.**                         | Platform Terms of Service explicitly state this is a P2P transaction. App provides a formal "Incident Report" log with timestamps to aid the Host in filing a claim with their civil liability insurance or local authorities. |
