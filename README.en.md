# BridgeHub Spaces frontend

[Versi Bahasa Indonesia](README.md)

Web application for the BridgeHub coworking space booking and management platform. Built with React 19, Vite, Tailwind CSS, and Axios, styled using the Rectanc architectural editorial design system.

- **Live app:** `https://bridgehub-space.vercel.app`
- **Backend API:** `https://bridgehubspaces.duckdns.org/v1`

## Features

- **Role-based portals:** Dedicated workflows for `CUSTOMER`, `VENDOR`, and `ADMIN`.
- **Single-flight refresh token rotation:** Axios response interceptor queues concurrent 401 requests during token refresh so parallel API calls never trigger false-positive refresh token reuse detection.
- **Catalog and filtering:** Search by space name or address, filter by price range, capacity, and amenities, with sorting and pagination.
- **Interactive hourly slot picker:** Fetches real-time hourly availability (`AVAILABLE`, `BOOKED`, `PAST`) per date, supports contiguous multi-hour selection, and creates a 15-minute `PENDING_PAYMENT` hold.
- **Simulated payment checkout:** One-click payment settlement (`POST /v1/payments/:paymentId/simulate`) that auto-confirms reservations, plus customer cancellation for unpaid holds.
- **Vendor workspace management:** Scoped to `/v1/spaces/mine`, displays vendor KPI revenue and booking metrics, approval status (`PENDING`, `APPROVED`, `REJECTED` with reason), and preset AI space photography.
- **Admin moderation and audit logs:** Platform KPI overview, live security audit log viewer (`/v1/audit-logs`), space approval queue (`Approve`, `Reject`, `Take Down`), master amenity catalog, and user directory.

## Tech stack

- **Framework:** React 19 + Vite 8 + React Router 7
- **Styling:** Tailwind CSS 3 + Plus Jakarta Sans (square editorial geometry)
- **Icons:** Lucide React
- **HTTP client:** Axios with single-flight refresh queue
- **Deployment:** Vercel

## Local development

```bash
git clone https://github.com/rebelchain/frontend-bridgehub.git
cd frontend-bridgehub
npm install
cp .env.example .env
```

Set `VITE_API_URL` in `.env`:

```env
VITE_API_URL=http://localhost:5000/v1
```

For production on Vercel, set `VITE_API_URL=https://bridgehubspaces.duckdns.org/v1`.

Run development server, production build, and lint:

```bash
npm run dev
npm run build
npm run lint
```

## End-to-end testing walkthrough

Use the seeded backend accounts to test all three roles:

| Role | Email | Default password |
| :--- | :--- | :--- |
| `ADMIN` | `admin@bridgehub.id` | `Admin1234!` |
| `VENDOR` | `vendor@bridgehub.id` | `Vendor1234!` |
| `CUSTOMER` | `customer@bridgehub.id` | `Customer1234!` |

1. **Vendor flow:** Sign in as Vendor, create a new space in **My Spaces** (starts as `PENDING REVIEW`), and confirm it is hidden from the public **Catalog**.
2. **Admin flow:** Sign in as Admin, open **Moderation**, approve the pending space (or reject it with a reason), and inspect **Overview** to see platform metrics and live **Audit Logs**.
3. **Customer flow:** Sign in as Customer, open an approved space from **Catalog**, pick a date and contiguous hourly slots, click **Reserve & Hold Slot (15 Min)**, and click **Simulate Pay Now (Auto-Confirm)** (or cancel an unpaid booking from **My Bookings**).
