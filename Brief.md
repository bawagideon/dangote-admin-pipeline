# Role: Principal Backend Architect

# Task: Setup Secure Foundation for "Dangote Branch" Prototype

# Stack: Next.js 14, Supabase (Postgres), TypeScript

Step 1: Database Schema
Create a Supabase SQL migration including these strict tables:

1. `users`: id, email, role (ENUM: 'ADMIN', 'OPS', 'TEAM', 'MD', 'CLIENT'), department_id, full_name, avatar_url.
2. `tickets`: id, status, client_name, service_type, cost (NUMERIC), budget (NUMERIC), location_gps, assigned_to_id.
3. `audit_logs`: id, user_id, action, timestamp, ip_address, old_value, new_value.
4. `teams`: id, name, manager_id.
5. `team_members`: team_id, user_id, role_in_team ('LEADER', 'MEMBER').

Step 2: The "Ironclad" RLS Policies (Security)
Enable RLS on ALL tables. Write policies that enforce:

- **MD/Admin:** Can View/Edit ALL rows.
- **Ops Manager:** Can View ALL in their `department_id`. Can Edit `tickets` where `status` is NOT 'Closed'.
- **Team:** Can View ONLY `tickets` assigned to them. Can Update ONLY `location_gps` and `status` (to 'Review'). NEVER `cost`.
- **Client:** Can View ONLY `tickets` linked to their `client_email`.

Step 3: Auth & 2FA

- Configure Supabase Auth.
- Create a middleware that enforces TOTP (Time-based One-Time Password) for roles 'ADMIN' and 'MD'. Redirect them to `/setup-2fa` if not enabled.

Output the SQL and the `middleware.ts` file.

# Role: Senior Logic Engineer

# Task: Implement the "Dangote Workflow" State Machine

# Stack: XState v5, TypeScript

Create a `workflowMachine.ts` that enforces this Exact Linear Path:

1. `idle`: Initial state.
2. `submitted`: Client has submitted request. (Admin View)
3. `invoiced`: Admin has sent cost advice. (Client View)
4. `paid`: Payment confirmed. (Ops View)
5. `processing`: Ops Manager assigned tasks. (Team View)
6. `review`: Team submitted work. Ops Manager checking.
    - *Event: REJECT* -> Return to `processing`.
    - *Event: APPROVE* -> Go to `final_approval`.
7. `final_approval`: MD Approval.
8. `closed`: Process completed.

**Requirements:**

1. **Guards:** Use `checkRole('ADMIN')` etc., to prevent unauthorized transitions.
2. **Side Effects:** On every transition, trigger `logAuditTrail()` to save the action to Supabase.
3. **Escalation Hack:** Add a transition from `processing` -> `escalated` if the SLA timer > 48 hours.

Output the XState machine code and a hook `useWorkflow(ticketId)` to use it in components.

# Role: UI/UX Expert (Enterprise)

# Task: Build Role-Based Dashboards

# Stack: Tailwind CSS, Shadcn/UI, Lucide Icons

Create a `DashboardLayout` that conditionally renders 4 distinct views based on `user.role`:

1. **The Admin Vault (/admin):**
   - Use `Shadcn Table` for a dense list of all tickets.
   - Show Columns: Client, Cost, Status, Margin.
   - Action: "Generate Invoice" button.

2. **The Ops Tower (/ops):**
   - Use a Kanban Board (Drag and Drop). Columns: Paid, Processing, Review.
   - **Feature:** "SLA Timer". Show a countdown badge on cards. Red if < 2 hours.
   - **Hack:** Geo-fencing indicator. Show "Site Verified" badge if GPS matches.

3. **The Team Workshop (/team):**
   - **Mobile-First Design:** Hide Data Tables. Use "Bento Cards" (Big buttons, clear text).
   - **Privacy:** Do NOT render the `Cost` or `Budget` data even if the API sends it.
   - **Action:** Big "Upload Proof" button (Camera access).

4. **The MD Cockpit (/md):**
   - Minimalist. Dark Mode.
   - Top Cards: "Cash Flow Today", "Pending Approvals (>₦10M)".
   - **Hack:** "Risk Score". Next to the Approve button, show a calculated risk % based on budget variance.

Output the Layout code and the 4 page components.

# Role: Real-Time Systems Engineer

# Task: Context-Aware Chat & Notifications

# Stack: Supabase Realtime, React

Step 1: The Notification Firewall
Create a `useNotificationSystem` hook:

- Listen to `audit_logs` INSERT events.
- **Filter Logic:**
  - If `user.role === 'MD'`, ONLY notify if `amount > 5,000,000`.
  - If `user.role === 'TEAM'`, ONLY notify if `ticket.assigned_to === user.id`.
- UI: A "Bell" icon in the navbar with a red badge count.

Step 2: Contextual Chat (The "WhatsApp Killer")
Create a `TicketChat` component:

- It must live INSIDE the Ticket Detail view.
- Messages are linked to `ticket_id`.
- **Side-to-Side Logic:** Allow users to type `@OpsManager` to trigger a specific alert.
- **Typing Indicator:** Show "Admin is typing..." using Supabase Presence.

Output the Hook and the Chat Component.

# Role: Enterprise Integration Specialist

# Task: Team Management & Public Portal

Step 1: Dynamic Team Management
Create a `TeamSettings` page (Ops Manager only):

- List all members.
- Action: "Add Contractor" -> Modal to set Expiry Date (Time-bombed access).
- Action: "Delegate" -> Button to assign authority to another user for X days.

Step 2: The Consumer Portal (External View)
Create a public route `/track/[ticketId]`:

- **Security:** It must NOT require login, but should show LIMITED data.
- **Display:** A "Domino's Pizza Tracker" style progress bar (Submitted -> Processing -> Delivered).
- **Data:** Show ONLY `status`, `eta`, and `download_invoice_url`. Hide internal names/costs.

Output the Settings Page and the Public Tracking Page.

<EXTENDED_BRIEF>

# Role & Objective

You are a Principal Security Architect and UX Engineer.
Your goal: Build the "Dangote-Grade" Enterprise Command Center.
**Core Philosophy:** "Zero Trust Security, Instant Real-Time Data, Mobile-First Density."

# Tech Stack Updates

* **Auth:** Supabase Auth + **TOTP (Authenticator App) Enforcement**.
- **Realtime:** Supabase Realtime (WebSockets) for the "War Room" Notification Center.
- **Mobile UI:** Tailwind CSS `hidden/block` classes to swap Tables for Cards on small screens.

# Feature 1: The "War Room" Notification System (Secure & Instant)

Create a `NotificationSystem` component that:

1. **Listens:** Subscribes to the `audit_logs` table via Supabase Realtime.
2. **Filters:** Only triggers if `log.recipient_role === user.current_role`.
3. **Alerts:**
    - **Toast:** A sliding alert (top-right) saying "New Task: #1234 - Approved".
    - **Bell:** Updates a badge count on the navbar.
4. **Storage:** Save notifications to a `notifications` table, NOT email.

# Feature 2: Corporate 2FA (TOTP)

Implement a strict "Enforce 2FA" middleware:

1. **Setup Flow:** If `user.mfa_enabled` is false, redirect to `/setup-2fa`.
2. **QR Generation:** Generate a QR code using `otpauth` library.
3. **Verification:** User must scan with Google/Microsoft Authenticator and enter the 6-digit code.
4. **Login Gate:** Block ALL access to dashboard routes until TOTP is verified.
5. **Disable Email Magic Links** for login. Password + TOTP only.

# Feature 3: Modern Mobile "Data Transformer"

The UI must handle high-density data on small screens without scrolling horizontally.
**Implementation Rule:**
- **Create `<ResponsiveDataView />`:**
  - **Desktop (`md:block`):** Render the full `Shadcn <Table />` with all 8 columns.
  - **Mobile (`md:hidden`):** Render a `Flex-Col` stack of **"Bento Cards"**.
- **The Card Design:**
  - Top Left: Status Badge (Color-coded).
  - Top Right: Date.
  - Center: Big bold Title/Client Name.
  - Bottom: "View Details" Action Button.

# Revised Database Schema (Additions)

Add these specific fields to the Schema setup:

1. `notifications` Table:
    - `id`, `user_id`, `message`, `link`, `is_read`, `created_at`.
2. `audit_logs` Table (Enhanced):
    - `ip_address` (Log the user's IP).
    - `user_agent` (Log if they used Mobile or Desktop).

# Role & Objective

You are a Principal Product Engineer for a Fortune 500 Enterprise System.
Your goal is to build a "Role-Isolated" Workflow Engine where each user role lives in a completely different UI environment.

**Core Philosophy:** "The CEO needs a Cockpit, The Manager needs a Control Tower, The Worker needs a Tool."

# Phase 1: The "Digital Habitats" (Strict Layout Separation)

Modify the `DashboardLayout` to render four distinct "Micro-Apps" based on `user.role`:

## 1. The MD Cockpit (`/md`)

* **Layout:** Minimalist, Dark Mode option, Big KPI Cards.
- **Key Component:** `<RiskAlertBanner />`. Shows "3 Approvals > ₦10M pending."
- **Data:** Show `CashFlowVariance` (Budget vs Actual).
- **Interaction:** "One-Tap Approve" with FaceID (simulated via Biometric Web API).

## 2. The Ops Control Tower (`/ops`)

* **Layout:** High-Density Kanban Board (DnD).
- **Key Component:** `<SLA_Timer />`. Color codes tasks (Green = Safe, Red = <2 hrs left).
- **Data:** Show `LPO_Status` and `GRN_Verification` (Goods Received Notes).
- **Constraint:** Implement **Geo-Fencing**. The "Verify Site" button is DISABLED unless `navigator.geolocation` matches the Project Site Coordinates (Mock this logic).

## 3. The Team Workshop (`/team`)

* **Layout:** Mobile-First, Single Column, Large Buttons.
- **Key Component:** `<OfflineForm />` using `TanStack Query` (persist to local storage). Allows uploading "Proof of Work" photos without internet.
- **Data Privacy:** Strict JSON filtering. `cost` and `client_budget` fields must NEVER reach this client.

## 4. The Admin Vault (`/admin`)

* **Layout:** Data Grid (Ag-Grid or Shadcn Table) with Excel Export.
- **Key Component:** `<AuditReplayPlayer />`. A slider to step through `audit_logs` versions.

# Role & Objective

You are a Principal Enterprise Architect.
Your goal is to build the "Governance Layer" for the Workflow System.
**Focus:** Side-to-Side Communication, Delegation, and Intelligent Notification Routing.

# Feature 1: The "Request & Delegate" System (Side-to-Side)

Create a `RequestManager` machine/service with these distinct capabilities:

1. **Delegate Authority:**
    - Allow a user to set an `Out_Of_Office` status.
    - Select a `Delegate_User` (must be same Role or higher).
    - **Constraint:** All actions by the delegate are signed as `signed_by: Delegate (on_behalf_of Original)`.
2. **Peer-to-Peer Transfer:**
    - Allow Team Members to transfer "Asset Custody" (e.g., Tools/Vehicles).
    - **Logic:** Team A requests Transfer -> Team B accepts.
    - **Audit:** Log both geolocation points of the transfer.

# Feature 2: The Notification Firewall (Smart Routing)

Implement a `NotificationDispatcher` in the Backend (Edge Function):

1. **Sanitization:** Before sending a payload, check `recipient.role`.
    - If `recipient == 'TEAM'`, delete `cost`, `budget`, `client_name`.
2. **Noise Cancelling:**
    - **MD Rules:** Only notify if `priority === 'CRITICAL'` OR `value > Threshold`.
    - **Admin Rules:** Batch low-priority alerts (send 1 summary per hour).
3. **Delivery Channels:**
    - **In-App:** WebSocket Toast (Instant).
    - **Mobile:** Push Notification (Expo Notifications).
    - **Urgent:** WhatsApp Integration (Twilio) ONLY for "Site Down" alerts.

# Feature 3: Optimistic UI & "Realtime" Sync

1. **Hook:** Create `useRealtimeSubscription(table, rowId)`.
2. **Logic:** When a user performs an action (e.g., "Approve"):
    - **Step A:** Update Local State immediately (Optimistic).
    - **Step B:** Send API Request.
    - **Step C:** If API fails, rollback Local State and show Error Toast.
    - **Step D:** Listen for WebSocket confirmation to "Hard Confirm" the change.

# Data Schema Additions

1. `delegations` table:
    - `id`, `delegator_id`, `delegatee_id`, `start_date`, `end_date`, `permissions_scope`.
2. `requests` table (Side-to-Side):
    - `id`, `sender_id`, `receiver_id`, `type` ('ASSET', 'QUERY', 'APPROVAL'), `status`, `payload`.

# Role & Objective

You are a Principal Enterprise Solutions Architect.
Your goal is to build the **"Team Ecosystem"** and **"External Integration Layer"** for the Workflow System.
**Focus:** Dynamic Team Management, Field-Level Data Privacy, and Customer-Facing Portals.

# Feature 1: The Dynamic Team Engine

Create a `TeamManager` service with `pg-boss` (for job queues) and Supabase:

1. **Team Structures:**
    - **Departments:** Fixed (e.g., Logistics, Civil).
    - **Projects:** Temporary (e.g., "Lekki Bridge").
    - **Squads:** Cross-functional groups.
2. **Member Lifecycle (Self-Service):**
    - **Add Contractor:** Expire after 7 days (Time-bombed).
    - **Audit:** Log *who* added *whom*.
3. **Role Calibration:**
    - "Soft Roles": Viewer in A, Editor in B.

# Feature 2: "The Privacy Curtain" (Field-Level Security)

Implement a robust **Data Transformation Middleware** in the API route:

1. **The Filter:** Check `user.clearance_level`.
    - Low Level: DELETE `budget`, `margin`.
    - External: Return ONLY `status`, `progress`.
2. **The UI Handler:** Handle missing keys gracefully.

# Feature 3: External Service Integrations

1. **Logistics Tracking:** Webhook `/api/webhooks/logistics`. Update `ticket.location`.
2. **Customer Notifications:** Auto-email on `DISPATCHED`.

# Feature 4: Side-to-Side "Resource Bridge"

1. **Concept:** Borrow Team Assets.
2. **Flow:** Request -> Approve -> Transfer Custody -> Chat Log.

</EXTENDED_BRIEF>
