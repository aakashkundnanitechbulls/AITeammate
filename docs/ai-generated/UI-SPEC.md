# UI/UX Specification

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Status | Final |
| Last Updated | 2026-04-18 |
| Project | Expense Tracker App |

## Table of Contents
1. [Screen Inventory](#1-screen-inventory)
2. [Screen Specifications](#2-screen-specifications)
   - 2.1 [Expense Dashboard](#21-screen-expense-dashboard--route---access-expense_owner)
   - 2.2 [Add Expense Modal](#22-screen-add-expense-modal--route--modal-overlay--access-expense_owner)
   - 2.3 [Edit Expense Modal](#23-screen-edit-expense-modal--route--modal-overlay--access-expense_owner)
   - 2.4 [Delete Confirmation Dialog](#24-screen-delete-confirmation-dialog--route--dialog-overlay--access-expense_owner)
   - 2.5 [Filtered Results View](#25-screen-filtered-results-view--route-filter--access-expense_owner)
   - 2.6 [Not Found / Error Page](#26-screen-not-found--error-page--route---access-all)
3. [Navigation Map](#3-navigation-map)
4. [Shared UI Patterns](#4-shared-ui-patterns)
5. [Form Specifications](#5-form-specifications)

---

## 1. Screen Inventory

| # | Screen | Route | Persona(s) | Purpose | API Endpoints Used |
|---|--------|-------|-----------|---------|-------------------|
| 1 | Expense Dashboard | `/` | expense_owner | Primary landing screen displaying expense list, summary panel, and filter controls. Central hub for all CRUD operations and data analysis. | `GET /api/expenses`, `GET /api/expenses/summary` |
| 2 | Add Expense Modal | (modal overlay) | expense_owner | Overlay form for creating a new expense record with title, amount, category, date, and optional note. | `POST /api/expenses` |
| 3 | Edit Expense Modal | (modal overlay) | expense_owner | Overlay form pre-populated with existing expense data for in-place editing of any field. | `GET /api/expenses` (cached), `PUT /api/expenses/{id}` |
| 4 | Delete Confirmation Dialog | (dialog overlay) | expense_owner | Confirmation prompt before permanently removing an expense record. Shows expense title and amount for verification. | `DELETE /api/expenses/{id}` |
| 5 | Filtered Results View | `/?filter=...` | expense_owner | Dashboard view with active date-range and/or category filters applied. Shows filtered expense list and recalculated summary totals. | `GET /api/expenses/filter`, `GET /api/expenses/summary` |
| 6 | Not Found / Error Page | `/*` (catch-all) | all | Fallback page for invalid routes or unrecoverable application errors. Provides navigation back to dashboard. | None |

**Screen Derivation Traceability**:

| Persona Workflow (PERSONAS.md §1.6) | Screen(s) Used |
|--------------------------------------|---------------|
| W1: Log Daily Expense | Dashboard → Add Expense Modal → Dashboard (updated list + summary) |
| W2: Review Monthly Spending | Dashboard (scroll list, read summary panel) |
| W3: Analyze Category-Specific Spending | Dashboard → Filtered Results View (category filter applied) → read summary |
| W4: Correct Data Entry Error | Dashboard → Edit Expense Modal → Dashboard (updated row + summary) |
| W5: Remove Duplicate Entry | Dashboard → Delete Confirmation Dialog → Dashboard (row removed, totals recalculated) |
| W6: Compare Spending Across Time Periods | Dashboard → Filtered Results View (date filter Month 1) → note totals → clear → Filtered Results View (date filter Month 2) → compare |

---

## 2. Screen Specifications

---

### 2.1 Screen: Expense Dashboard | Route: `/` | Access: expense_owner

**Purpose**: Primary single-page interface displaying all expenses in a sortable, paginated table alongside a persistent summary panel, with filter controls and a prominent call-to-action for adding new expenses.

**Layout**:

The dashboard is divided into a **top header bar**, a **summary strip** directly below it, a **filter/action bar** beneath the summary, and a **main content area** containing the expense table. The layout uses a single-column structure on all viewports with full-width sections stacking vertically.

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER BAR                                                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  [💰 Logo/Icon]  Expense Tracker          [+ Add Expense]│   │
│  └──────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│  SUMMARY STRIP                                                   │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐  │
│  │ Total Spend│ │   Food     │ │  Travel    │ │   Bills    │  │
│  │ $1,234.56  │ │  $456.78   │ │  $234.50   │ │  $543.28   │  │
│  │ 20 entries │ │ 12 entries │ │ 5 entries  │ │ 3 entries  │  │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘  │
│  ┌────────────┐ ┌────────────┐                                  │
│  │  Shopping   │ │   Other    │                                  │
│  │   $0.00    │ │   $0.00    │                                  │
│  │ 0 entries  │ │ 0 entries  │                                  │
│  └────────────┘ └────────────┘                                  │
├─────────────────────────────────────────────────────────────────┤
│  FILTER / ACTION BAR                                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [Start Date ___] [End Date ___] [Category ▾] [Apply] [✕]│   │
│  └──────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│  EXPENSE TABLE                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Title       │ Amount  │ Category │ Date       │ Actions │   │
│  ├──────────────┼─────────┼──────────┼────────────┼─────────┤   │
│  │  Groceries   │ $45.67  │ Food     │ Apr 18, 26 │ ✏️  🗑️  │   │
│  │  Uber ride   │ $25.00  │ Travel   │ Apr 17, 26 │ ✏️  🗑️  │   │
│  │  Electric    │ $120.00 │ Bills    │ Apr 15, 26 │ ✏️  🗑️  │   │
│  │  ...         │ ...     │ ...      │ ...        │ ...     │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │       ◀ Previous   Page 1 of 8   Next ▶                 │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

**Data Displayed**:

*Header Bar*:

| Field | Source | Format | Notes |
|-------|--------|--------|-------|
| App title | Static | "Expense Tracker" | Always visible; acts as home link if on sub-route |
| Add Expense button | Static | Primary button with "+" icon | Opens Add Expense Modal on click |

*Summary Strip*:

| Field | Source (API field) | Format | Notes |
|-------|-------------------|--------|-------|
| Total spend amount | `GET /api/expenses/summary` → `totalAmount` | Currency: `$X,XXX.XX` (USD with commas, 2 decimal places) | Highlighted card with larger font; primary accent color background |
| Total expense count | Derived: sum of all `categorySummaries[].count` | Integer with "entries" label (e.g., "20 entries") | Displayed below total amount |
| Category name | `categorySummaries[].category` | Title case: "Food", "Travel", "Bills", "Shopping", "Other" | Each category in its own card |
| Category total amount | `categorySummaries[].totalAmount` | Currency: `$X,XXX.XX` | Displayed prominently inside category card |
| Category count | `categorySummaries[].count` | Integer with "entries" label (e.g., "12 entries") | Displayed below category total |
| Category percentage | Derived: `(categoryTotal / totalAmount) * 100` | Percentage: `37%` | Displayed as small badge or progress bar inside category card |

*Filter / Action Bar*:

| Field | Source | Format | Notes |
|-------|--------|--------|-------|
| Start date | User input (Zustand filterStore) | Date picker: `YYYY-MM-DD` display as `MMM DD, YYYY` | Default: empty (no date filter) |
| End date | User input (Zustand filterStore) | Date picker: `YYYY-MM-DD` display as `MMM DD, YYYY` | Default: empty (no date filter) |
| Category multi-select | User input (Zustand filterStore) | Dropdown with checkboxes: FOOD, TRAVEL, BILLS, SHOPPING, OTHER | Default: all unchecked (show all categories) |
| Active filter badges | Derived from filterStore state | Pill badges: "Apr 1 – Apr 30", "Food", "Travel" | Displayed between filter bar and table when filters active |
| Apply button | Static | Secondary button labeled "Apply" | Triggers filter API call; disabled when no filter values entered |
| Clear button | Static | Icon button "✕" or text "Clear Filters" | Resets all filters to defaults; hidden when no filters active |

*Expense Table*:

| Field | Source (API field) | Format | Notes |
|-------|-------------------|--------|-------|
| Title | `content[].title` | Plain text, truncated at 50 characters with ellipsis on overflow | Full title visible in tooltip on hover |
| Amount | `content[].amount` | Currency: `$XX.XX` (2 decimal places, comma grouping) | Right-aligned in column |
| Category | `content[].category` | Title case with colored badge: "Food" (green), "Travel" (blue), "Bills" (orange), "Shopping" (purple), "Other" (gray) | Badge color coding for quick visual identification |
| Date | `content[].date` | Human-readable: `MMM DD, YYYY` (e.g., "Apr 18, 2026") | Sorted newest-first by default |
| Note indicator | `content[].note` | Small icon (💬 or info icon) visible only when `note` is non-null | Hovering icon shows note text in tooltip; clicking expands inline |
| Edit button | Static per row | Icon button: pencil ✏️ with "Edit" tooltip | Opens Edit Expense Modal pre-populated with this row's data |
| Delete button | Static per row | Icon button: trash 🗑️ with "Delete" tooltip, danger color (red) | Opens Delete Confirmation Dialog with this row's title and amount |

*Pagination Controls*:

| Field | Source (API field) | Format | Notes |
|-------|-------------------|--------|-------|
| Current page | `pageable.pageNumber` | "Page X of Y" | Centered between navigation arrows |
| Total pages | `totalPages` | Derived from response | Used in "Page X of Y" display |
| Previous button | Static | "◀ Previous" or left-arrow icon | Disabled on first page (page 0) |
| Next button | Static | "Next ▶" or right-arrow icon | Disabled on last page (`last: true`) |
| Page size | Static | 20 records per page (not user-configurable in MVP) | Hidden from UI; hardcoded in API call |

**User Actions**:

| Action | Trigger | API Call | Success Behavior | Error Behavior |
|--------|---------|----------|-----------------|----------------|
| Open Add Expense form | Click "+ Add Expense" button in header | None (UI only) | Add Expense Modal opens with empty form, autofocus on title field | N/A |
| Open Edit Expense form | Click ✏️ edit icon on table row | None (uses cached row data) | Edit Expense Modal opens with form pre-populated from row data | N/A |
| Open Delete confirmation | Click 🗑️ delete icon on table row | None (UI only) | Delete Confirmation Dialog opens showing expense title and amount | N/A |
| Navigate to next page | Click "Next ▶" button | `GET /api/expenses?page={current+1}&size=20&sort=date,desc` | Table updates with next 20 expenses; pagination label updates; scroll to top of table | Toast: "Failed to load expenses. Please try again." + Retry button |
| Navigate to previous page | Click "◀ Previous" button | `GET /api/expenses?page={current-1}&size=20&sort=date,desc` | Table updates with previous 20 expenses; pagination label updates; scroll to top of table | Toast: "Failed to load expenses. Please try again." + Retry button |
| Apply filters | Click "Apply" button in filter bar | `GET /api/expenses/filter?startDate=...&endDate=...&category=...` | Table replaces content with filtered results; summary strip recalculates for filtered data; active filter badges appear | Toast: "Failed to apply filters. Please try again." |
| Clear all filters | Click "✕" / "Clear Filters" button | `GET /api/expenses?page=0&size=20&sort=date,desc` + `GET /api/expenses/summary` | Table reverts to unfiltered, paginated list; summary strip recalculates for all data; filter badges removed; filter inputs reset | Toast: "Failed to clear filters. Please try again." |
| Expand note | Click 💬 note indicator icon on a row | None (UI only) | Note text expands inline below the row in a lighter background sub-row, or appears in a tooltip | N/A |
| Refresh data | Pull-to-refresh (mobile) or browser refresh | `GET /api/expenses?page=0&size=20&sort=date,desc` + `GET /api/expenses/summary` | All data refetched; table and summary update | Error page or toast depending on failure type |

**States**:

**Loading** (initial page load):
- Header bar renders immediately (static content)
- Summary strip shows 6 skeleton cards (rectangular pulse animations) matching card dimensions: gray placeholder for amount text, thinner placeholder for count text
- Filter bar renders with disabled inputs (grayed out, not interactive)
- Table shows 5 skeleton rows: each row has 5 rectangular pulse placeholders matching column widths (title wider, amount narrower, category badge shape, date, action icons)
- Pagination area shows skeleton placeholder text
- Duration: typically 200-500ms; if exceeds 3 seconds, show "Taking longer than expected..." text below skeletons

**Empty** (no expenses exist):
- Summary strip shows all-zero values: "Total Spend: $0.00 — 0 entries", each category card shows "$0.00 — 0 entries"
- Filter bar renders but inputs disabled with tooltip: "Add expenses to enable filtering"
- Table area replaced with centered empty state illustration:
  - Vector illustration of an empty wallet or receipt (simple, muted colors)
  - Heading: "No expenses yet"
  - Subtext: "Start tracking your spending by adding your first expense."
  - Primary CTA button: "+ Add Your First Expense" (same action as header button — opens Add Expense Modal)
- Pagination hidden

**Error** (API failure on load):
- Header bar renders (static content)
- Summary strip shows error state: single card spanning full width with red/warning border:
  - Icon: ⚠️ warning triangle
  - Text: "Unable to load expense summary"
  - Button: "Retry" (re-triggers `GET /api/expenses/summary`)
- Table area shows error state:
  - Icon: ⚠️ warning triangle
  - Heading: "Something went wrong"
  - Subtext: "We couldn't load your expenses. Please check your connection and try again."
  - Button: "Retry" (re-triggers `GET /api/expenses`)
- Filter bar renders but inputs disabled

**Populated** (normal state with data):
- All sections render as described in Layout section above
- Summary strip animates values on first load (count-up animation from 0 to actual value over 400ms)
- Table shows up to 20 rows with alternating row background (zebra striping) for readability
- Pagination visible when `totalPages > 1`
- Filter bar fully interactive

**Responsive**:

**Desktop (1024px+)**:
- Summary strip: 6 cards in a single row (3 + 3 or all 6) using CSS grid with equal-width columns. Total spend card slightly wider (spans 1.5x) or has accent background.
- Filter bar: All controls in a single horizontal row — start date, end date, category dropdown, Apply button, Clear button — left-aligned.
- Table: Full 5-column table (Title, Amount, Category, Date, Actions) with visible column headers. Minimum column widths: Title 250px, Amount 100px, Category 120px, Date 130px, Actions 100px.
- Pagination: Centered below table.

**Tablet (768px – 1023px)**:
- Summary strip: 3 cards per row (2 rows total). Total spend card spans full width of first row.
- Filter bar: Wraps to 2 rows — date pickers on row 1, category dropdown + buttons on row 2.
- Table: Same 5-column layout but with tighter column padding. Title column truncates at 35 characters. Note tooltip on hover still functional.
- Pagination: Centered, same as desktop.

**Mobile (< 768px)**:
- Summary strip: 1 card per row stacked vertically. Total spend card at top with larger font. Category cards show in scrollable horizontal row (swipeable carousel) or 2-column grid.
- Filter bar: Collapses into a single "Filter" button that opens a full-screen slide-up panel (bottom sheet) containing:
  - Start date picker (full-width)
  - End date picker (full-width)
  - Category checkboxes (vertical list)
  - "Apply Filters" button (full-width, primary)
  - "Clear" text link
  - "✕" close button in top-right corner
- Table: Converts to **card layout** — each expense renders as a card:
  ```
  ┌─────────────────────────────┐
  │  Groceries              🍕  │  ← Title + category icon
  │  $45.67                     │  ← Amount (large)
  │  Apr 18, 2026    Food       │  ← Date + category badge
  │  💬 Weekly shopping         │  ← Note (if present)
  │  ┌─────────┐ ┌──────────┐  │
  │  │  Edit   │ │  Delete  │  │  ← Action buttons (full-width)
  │  └─────────┘ └──────────┘  │
  └─────────────────────────────┘
  ```
- Cards stack vertically with 12px gap between cards.
- Pagination: Simplified to "Load More" button at bottom of card list (replaces page numbers). Tap to append next 20 cards.

---

### 2.2 Screen: Add Expense Modal | Route: (modal overlay) | Access: expense_owner

**Purpose**: Overlay form enabling users to create a new expense record by entering title, amount, category, date, and optional note, with real-time client-side validation and server submission.

**Layout**:

The modal is a centered overlay dialog with a semi-transparent dark backdrop (`rgba(0,0,0,0.5)`). The dialog box is `max-width: 520px`, white background, `border-radius: 12px`, with `padding: 24px`. The modal animates in with a fade+scale effect (opacity 0→1, scale 0.95→1, duration 200ms ease-out).

```
┌─────────────────────────────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░ BACKDROP (dimmed) ░░░░░░░░░░░░░░░░░░░░░░ │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│  ░░░░░░░ ┌──────────────────────────────────┐ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  Add New Expense            [✕]  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │──────────────────────────────────│ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  Title *                         │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  [________________________]      │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  Amount *          Category *    │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  [$_________]     [▾ Select ]    │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  Date *                          │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  [📅 Apr 18, 2026         ]     │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  Note (optional)                 │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  [________________________]      │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │  [________________________]      │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │     [Cancel]   [Add Expense]     │ ░░░░░░░░░░░░ │
│  ░░░░░░░ └──────────────────────────────────┘ ░░░░░░░░░░░░ │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└─────────────────────────────────────────────────────────────┘
```

**Data Displayed**:

| Field | Source | Format | Notes |
|-------|--------|--------|-------|
| Modal title | Static | "Add New Expense" | Top-left of dialog, font-size: 20px, font-weight: 600 |
| Close button | Static | "✕" icon button | Top-right corner, 32x32px click target, closes modal without saving |
| Title label | Static | "Title *" | Asterisk indicates required field |
| Amount label | Static | "Amount *" | Asterisk indicates required field; "$" prefix inside input |
| Category label | Static | "Category *" | Asterisk indicates required field |
| Category options | Static enum | "Food", "Travel", "Bills", "Shopping", "Other" | Dropdown select with single selection |
| Date label | Static | "Date *" | Asterisk indicates required field |
| Date default value | System | Today's date: `new Date()` formatted as `MMM DD, YYYY` | Pre-populated with today to reduce friction per Persona §1.2 (< 30 seconds per entry) |
| Note label | Static | "Note (optional)" | Explicitly labeled optional to reduce form anxiety |
| Cancel button | Static | Secondary/ghost button: "Cancel" | Left-aligned in footer |
| Submit button | Static | Primary button: "Add Expense" | Right-aligned in footer; shows spinner during submission |

**User Actions**:

| Action | Trigger | API Call | Success Behavior | Error Behavior |
|--------|---------|----------|-----------------|----------------|
| Fill title | Type in title input | None | Character count hint appears at 80+ chars: "X/100 characters" | N/A (validation on blur/submit) |
| Fill amount | Type in amount input | None | Auto-formats to 2 decimal places on blur (e.g., "45" → "45.00") | Red border + error text if non-numeric characters entered |
| Select category | Click category dropdown, select option | None | Dropdown closes, selected value shown with category badge color | N/A (always valid selection from fixed options) |
| Select date | Click date input, pick from calendar popup | None | Calendar closes, selected date shown in `MMM DD, YYYY` format. Dates after today are grayed out / unselectable. | N/A (calendar enforces valid range) |
| Fill note | Type in note textarea | None | Character count appears: "X/500 characters" | N/A (validation on submit) |
| Submit form | Click "Add Expense" button | `POST /api/expenses` with body: `{ title, amount, category, date, note }` | (1) Button shows spinner, disables all inputs. (2) Modal closes with fade-out animation. (3) Success toast appears: "✅ Expense added successfully". (4) Expense list and summary auto-refresh via TanStack Query cache invalidation. (5) New expense appears at top of list if date is most recent. | (a) **Validation errors (400)**: Modal stays open; each invalid field shows red border + error message below input; first invalid field receives focus. (b) **Server error (500)**: Modal stays open; error toast appears: "❌ Failed to add expense. Please try again."; Submit button re-enables. (c) **Network error**: Modal stays open; error toast: "❌ Network error. Check your connection and try again."; Submit button re-enables. |
| Cancel / Close | Click "Cancel" button, "✕" close icon, press Escape key, or click backdrop | None | Modal closes with fade-out animation. If form has unsaved data (any field modified from initial state), show confirmation: "Discard changes? Your unsaved expense will be lost." with "Discard" (closes modal) and "Keep Editing" (returns to form). If form is pristine, close immediately without confirmation. | N/A |
| Tab through fields | Press Tab key | None | Focus order: Title → Amount → Category → Date → Note → Cancel → Add Expense. Shift+Tab reverses order. Focus trap: Tab from last element wraps to first element within modal. | N/A |

**States**:

**Loading** (not applicable — modal opens instantly with empty form):
- No loading state for Add modal; form fields are immediately interactive.

**Empty** (initial state when modal first opens):
- Title: empty input with placeholder text "e.g., Groceries, Coffee, Uber ride"
- Amount: empty input with "$" prefix and placeholder "0.00"
- Category: Dropdown shows placeholder "Select a category"
- Date: Pre-populated with today's date (not empty)
- Note: empty textarea with placeholder "Add a note (optional)"
- Submit button: Enabled but triggers validation on click
- Autofocus on Title field (cursor blinking in title input)

**Error** (validation errors after submission attempt):
- Invalid fields display: red border (`border-color: #EF4444`), red error text below input (`color: #EF4444`, font-size: 14px)
- Valid fields retain normal styling
- Error messages:
  - Title empty: "Title is required"
  - Title > 100 chars: "Title must not exceed 100 characters"
  - Amount empty: "Amount is required"
  - Amount ≤ 0: "Amount must be greater than 0"
  - Amount > 9,999,999.99: "Amount exceeds maximum value"
  - Amount non-numeric: "Please enter a valid number"
  - Category not selected: "Please select a category"
  - Date empty: "Date is required"
  - Date in future: "Date cannot be in the future"
  - Note > 500 chars: "Note must not exceed 500 characters"
- Focus auto-moves to first invalid field

**Populated** (user has filled in all fields, ready to submit):
- All fields show entered values with normal styling
- Submit button visually enabled (primary color, no opacity reduction)
- On submit click: button text changes to spinner + "Adding...", all inputs disabled (opacity 0.6), backdrop click disabled

**Responsive**:

**Desktop (1024px+)**: Modal centered on screen, `max-width: 520px`, `max-height: 90vh` with scroll if needed. Amount and Category fields side-by-side on same row (50%/50% split). Backdrop click area visible on all sides.

**Tablet (768px – 1023px)**: Same as desktop. Modal width adjusts to `max-width: 480px`.

**Mobile (< 768px)**: Modal transforms into a **full-screen slide-up sheet** (bottom sheet pattern):
- Slides up from bottom of screen with spring animation (200ms)
- Occupies full viewport width, height up to 95vh
- Rounded top corners (`border-radius: 16px 16px 0 0`)
- Drag handle bar at top (40px × 4px, gray, centered) — user can swipe down to close
- All fields stack vertically, full-width
- Amount and Category are full-width (no side-by-side)
- Submit and Cancel buttons are full-width, stacked vertically (Submit on top, Cancel below)
- Virtual keyboard pushes content up (form remains visible above keyboard)

---

### 2.3 Screen: Edit Expense Modal | Route: (modal overlay) | Access: expense_owner

**Purpose**: Overlay form pre-populated with an existing expense record's data, enabling the user to modify any field and save changes. Visually and structurally identical to the Add Expense Modal except for pre-filled values, different title, and different submit behavior.

**Layout**:

Identical to Add Expense Modal (Section 2.2) with the following differences:

```
┌──────────────────────────────────┐
│  Edit Expense                [✕] │   ← Title changed
│──────────────────────────────────│
│  Title *                         │
│  [Groceries_______________]      │   ← Pre-populated
│                                  │
│  Amount *          Category *    │
│  [$45.67______]   [▾ Food    ]   │   ← Pre-populated
│                                  │
│  Date *                          │
│  [📅 Apr 18, 2026         ]     │   ← Pre-populated
│                                  │
│  Note (optional)                 │
│  [Weekly shopping__________]     │   ← Pre-populated (may be empty)
│                                  │
│     [Cancel]   [Save Changes]    │   ← Button text changed
└──────────────────────────────────┘
```

**Data Displayed**:

| Field | Source (API field) | Format | Notes |
|-------|-------------------|--------|-------|
| Modal title | Static | "Edit Expense" | Replaces "Add New Expense" |
| Title input value | `expense.title` from selected row cache | Plain text | Pre-populated; user can modify |
| Amount input value | `expense.amount` from selected row cache | Decimal with 2 places: "45.67" | Pre-populated; "$" prefix in input |
| Category dropdown value | `expense.category` from selected row cache | Pre-selected enum value: "Food" | Dropdown pre-set to current category |
| Date input value | `expense.date` from selected row cache | `YYYY-MM-DD` internal, displayed as `MMM DD, YYYY` | Pre-populated; user can change |
| Note textarea value | `expense.note` from selected row cache | Plain text (may be empty string or null) | Pre-populated if note exists; empty if null |
| Submit button | Static | Primary button: "Save Changes" | Replaces "Add Expense" text |
| Expense ID | `expense.id` from selected row cache | Not displayed to user | Used internally for PUT request URL |

**User Actions**:

| Action | Trigger | API Call | Success Behavior | Error Behavior |
|--------|---------|----------|-----------------|----------------|
| Modify any field | User edits input values | None (until submit) | Field updates in form state; "Save Changes" button remains enabled | N/A (validation on blur/submit) |
| Submit changes | Click "Save Changes" button | `PUT /api/expenses/{id}` with body: `{ title, amount, category, date, note }` | (1) Button shows spinner + "Saving...", inputs disabled. (2) Modal closes. (3) Success toast: "✅ Expense updated successfully". (4) Expense list and summary auto-refresh. (5) Updated row reflects new values immediately. | (a) **Validation errors (400)**: Same as Add modal — red borders, error messages, focus first invalid field. (b) **Not Found (404)**: Modal closes; error toast: "❌ Expense not found. It may have been deleted." List refreshes. (c) **Server error (500)**: Modal stays open; error toast: "❌ Failed to update expense. Please try again." (d) **Network error**: Modal stays open; error toast: "❌ Network error. Check your connection." |
| Cancel / Close | Click "Cancel", "✕", Escape, or backdrop | None | If any field modified from original value: confirmation dialog "Discard changes?" with "Discard" / "Keep Editing". If no changes made: close immediately. | N/A |
| Detect unchanged submission | Click "Save Changes" when no fields modified | None | Toast: "ℹ️ No changes detected." Modal closes without API call. | N/A |

**States**:

**Loading** (not applicable — data comes from cached row, modal opens instantly with pre-populated form):
- If for any reason the row data is unavailable (stale cache evicted), modal shows brief skeleton state for 200ms while data refetches, then populates form.

**Empty** (not applicable — Edit always has pre-populated data):
- N/A. If expense data cannot be loaded, show error state instead.

**Error** (validation failure or API error):
- Same validation error styling as Add modal (Section 2.2).
- Additional case: if expense was deleted by another session while editing, 404 response triggers modal close + error toast + list refresh.

**Populated** (initial state — form filled with current expense data):
- All fields show current values from the expense record
- User modifies fields as needed
- Submit button always visually enabled
- Dirty state tracked: `formState.isDirty` from React Hook Form

**Responsive**: Identical to Add Expense Modal responsive behavior (Section 2.2).

---

### 2.4 Screen: Delete Confirmation Dialog | Route: (dialog overlay) | Access: expense_owner

**Purpose**: Destructive-action confirmation prompt that shows the user which expense they are about to permanently delete, requiring explicit confirmation before executing the irreversible hard delete.

**Layout**:

The dialog is a compact centered modal, smaller than the expense form modals (`max-width: 420px`). Semi-transparent dark backdrop. Dialog uses a warning color scheme.

```
┌─────────────────────────────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░░░░ BACKDROP ░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│  ░░░░░░░ ┌──────────────────────────────────┐ ░░░░░░░░░░░░ │
│  ░░░░░░░ │         ⚠️                       │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   Delete Expense?                │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   Are you sure you want to       │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   delete this expense?            │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   ┌────────────────────────────┐ │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   │  "Groceries"    $45.67     │ │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   │  Food · Apr 18, 2026       │ │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   └────────────────────────────┘ │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │   This action cannot be undone.  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │                                  │ ░░░░░░░░░░░░ │
│  ░░░░░░░ │     [Cancel]   [Delete]          │ ░░░░░░░░░░░░ │
│  ░░░░░░░ └──────────────────────────────────┘ ░░░░░░░░░░░░ │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└─────────────────────────────────────────────────────────────┘
```

**Data Displayed**:

| Field | Source (API field) | Format | Notes |
|-------|-------------------|--------|-------|
| Warning icon | Static | ⚠️ or Lucide `AlertTriangle` icon, 48px, amber/red color | Centered above title |
| Dialog title | Static | "Delete Expense?" | Font-size: 20px, font-weight: 600, centered |
| Confirmation question | Static | "Are you sure you want to delete this expense?" | Font-size: 16px, color: gray-600, centered |
| Expense title | `expense.title` from selected row | Quoted: `"Groceries"` | Displayed in summary card within dialog for user verification |
| Expense amount | `expense.amount` from selected row | Currency: `$45.67` | Displayed in summary card, right-aligned |
| Expense category | `expense.category` from selected row | Title case with dot separator: `Food` | Displayed in summary card, second line |
| Expense date | `expense.date` from selected row | Human-readable: `Apr 18, 2026` | Displayed in summary card, second line after category |
| Warning text | Static | "This action cannot be undone." | Font-size: 14px, color: red-500, centered, below summary card |
| Cancel button | Static | Secondary/ghost button: "Cancel" | Left-aligned in footer |
| Delete button | Static | Danger button (red background, white text): "Delete" | Right-aligned in footer; shows spinner during deletion |

**User Actions**:

| Action | Trigger | API Call | Success Behavior | Error Behavior |
|--------|---------|----------|-----------------|----------------|
| Confirm delete | Click "Delete" button | `DELETE /api/expenses/{id}` | (1) Button shows spinner + "Deleting...", Cancel disabled. (2) Dialog closes. (3) Success toast: "✅ Expense deleted". (4) Expense list auto-refreshes — deleted row removed. (5) Summary totals recalculate. (6) If deletion causes empty table (last record), show Empty state. (7) If deletion changes page boundaries (e.g., page 2 now empty), redirect to previous page. | (a) **Not Found (404)**: Dialog closes; toast: "❌ Expense already deleted." List refreshes. (b) **Server error (500)**: Dialog stays open; toast: "❌ Failed to delete expense. Please try again." Delete button re-enables. (c) **Network error**: Dialog stays open; toast: "❌ Network error." Delete button re-enables. |
| Cancel delete | Click "Cancel" button, press Escape key, or click backdrop | None | Dialog closes immediately with fade-out animation. No changes to data. | N/A |

**States**:

**Loading** (not applicable — dialog opens instantly with cached row data):
- N/A. Dialog renders immediately from cached row information.

**Empty** (not applicable — dialog always shows expense details):
- N/A.

**Error** (API failure during delete):
- Dialog remains open
- Delete button re-enables (stops spinning)
- Toast notification describes the error
- User can retry by clicking Delete again or cancel

**Populated** (initial and only state):
- Dialog shows expense summary (title, amount, category, date)
- Both buttons interactive
- Delete button has destructive styling (red)

**Responsive**:

**Desktop (1024px+)**: Centered dialog, `max-width: 420px`. Backdrop visible on all sides.

**Tablet (768px – 1023px)**: Same as desktop, `max-width: 400px`.

**Mobile (< 768px)**: Dialog slides up as bottom sheet (same pattern as form modals). Full-width buttons stacked vertically: Cancel on top (secondary), Delete below (danger red, full-width). Dialog height auto-fits content (does not expand to full screen).

---

### 2.5 Screen: Filtered Results View | Route: `/?filter=...` | Access: expense_owner

**Purpose**: Dashboard view with active date-range and/or category filters applied, displaying a reduced subset of expenses and recalculated summary totals. Enables the Persona §1.6 workflows for analyzing category-specific spending (W3) and comparing time periods (W6).

**Layout**:

Identical to the Expense Dashboard (Section 2.1) with the following modifications when filters are active:

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER BAR (identical to Dashboard)                             │
├─────────────────────────────────────────────────────────────────┤
│  ACTIVE FILTER BADGE BAR (new section — only visible when       │
│  filters active)                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Showing results for:                                     │   │
│  │  [Apr 1 – Apr 30 ✕] [Food ✕] [Travel ✕]   [Clear All]  │   │
│  └──────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│  SUMMARY STRIP (recalculated for filtered data)                  │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐                  │
│  │Filtered Tot│ │   Food     │ │  Travel    │  (only active    │
│  │  $691.28   │ │  $456.78   │ │  $234.50   │   categories     │
│  │ 17 entries │ │ 12 entries │ │ 5 entries  │   shown)          │
│  └────────────┘ └────────────┘ └────────────┘                  │
├─────────────────────────────────────────────────────────────────┤
│  FILTER / ACTION BAR (with active filter values populated)       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [Apr 1, 2026] [Apr 30, 26] [▾ Food,Travel] [Apply] [✕] │   │
│  └──────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│  EXPENSE TABLE (filtered results only)                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Title       │ Amount  │ Category │ Date       │ Actions │   │
│  ├──────────────┼─────────┼──────────┼────────────┼─────────┤   │
│  │  Groceries   │ $45.67  │ Food     │ Apr 18, 26 │ ✏️  🗑️  │   │
│  │  Coffee shop │ $12.50  │ Food     │ Apr 15, 26 │ ✏️  🗑️  │   │
│  │  Uber ride   │ $25.00  │ Travel   │ Apr 10, 26 │ ✏️  🗑️  │   │
│  │  ... (17 filtered results total)                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           Showing 17 of 145 total expenses               │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

**Data Displayed** (differences from Dashboard):

| Field | Source (API field) | Format | Notes |
|-------|-------------------|--------|-------|
| Active filter badge — date range | Zustand filterStore `dateRange` | Pill badge: "Apr 1 – Apr 30" with ✕ close icon | Clicking ✕ removes date filter only; re-fetches with remaining filters |
| Active filter badge — category | Zustand filterStore `selectedCategories` | Pill badge per category: "Food ✕", "Travel ✕" | Clicking ✕ on individual badge removes that category; re-fetches |
| "Clear All" link | Static | Text link: "Clear All" | Removes all filters, returns to unfiltered Dashboard view |
| "Showing results for" label | Static | Descriptive text above badges | Provides context that filters are active |
| Filtered total amount | `GET /api/expenses/summary` (recalculated) or derived from filtered list | Currency: `$691.28` | Reflects only filtered expenses, not entire database |
| Summary strip label | Static | "Filtered Total" instead of "Total Spend" | Visual indicator that totals are scoped to filters |
| Category cards (filtered) | Derived from filtered results | Only show categories present in filter results | If filtering by Food+Travel, Bills/Shopping/Other cards hidden or show $0.00 (dimmed) |
| Result count summary | Derived | "Showing 17 of 145 total expenses" | Bottom of table, replaces pagination when filter results fit one page |
| Filter input values | Zustand filterStore | Inputs pre-populated with active filter values | Allows user to modify filters without clearing first |

**User Actions**:

| Action | Trigger | API Call | Success Behavior | Error Behavior |
|--------|---------|----------|-----------------|----------------|
| Remove single date filter | Click ✕ on date range badge | `GET /api/expenses/filter?category=FOOD,TRAVEL` (date params removed) | Filtered list updates to show all dates matching category filter; date badge removed; date inputs cleared | Toast: "Failed to update filters." |
| Remove single category filter | Click ✕ on category badge (e.g., "Travel ✕") | `GET /api/expenses/filter?startDate=...&endDate=...&category=FOOD` (Travel removed) | Filtered list updates excluding Travel expenses; Travel badge removed | Toast: "Failed to update filters." |
| Clear all filters | Click "Clear All" link | `GET /api/expenses?page=0&size=20&sort=date,desc` + `GET /api/expenses/summary` | Returns to unfiltered Dashboard; all badges removed; filter inputs reset; summary shows full totals | Toast: "Failed to clear filters." |
| Modify filters | Change filter inputs and click "Apply" | `GET /api/expenses/filter?startDate=...&endDate=...&category=...` | Filtered results update; badges update to match new filter values | Toast: "Failed to apply filters." |
| Edit filtered expense | Click ✏️ on a filtered row | `PUT /api/expenses/{id}` (via Edit Modal) | If edited expense no longer matches filters (e.g., category changed from Food to Bills), it disappears from filtered list after save; summary recalculates | Same as Edit modal error handling |
| Delete filtered expense | Click 🗑️ on a filtered row | `DELETE /api/expenses/{id}` (via Delete Dialog) | Expense removed from filtered list; filtered summary recalculates; if list becomes empty, show filter-specific empty state | Same as Delete dialog error handling |

**States**:

**Loading** (filter API in progress):
- Active filter badges visible (already committed to state)
- Summary strip shows skeleton cards
- Table shows 3-5 skeleton rows
- Filter bar inputs disabled during fetch
- Brief duration: typically 100-300ms

**Empty** (filters return zero results):
- Active filter badges remain visible (user can see what filters produced no results)
- Summary strip shows: "Filtered Total: $0.00 — 0 entries"
- Table area replaced with centered empty state:
  - Icon: 🔍 magnifying glass
  - Heading: "No expenses match your filters"
  - Subtext: "Try adjusting your date range or categories."
  - Button: "Clear Filters" (resets to unfiltered Dashboard)
- "+ Add Expense" button still visible in header

**Error** (filter API failure):
- Active filter badges remain visible
- Table shows error state with retry button
- Summary strip shows error card

**Populated** (filter results found):
- Active filter badges visible with ✕ per badge
- Summary recalculated for filtered data
- Table shows filtered expenses (may be fewer than 20, no pagination needed if all fit)
- "Showing X of Y total expenses" text below table

**Responsive**: Identical responsive behavior to Dashboard (Section 2.1) with the addition of:
- **Mobile (< 768px)**: Active filter badges wrap to multiple lines; horizontal scroll if more than 3 badges; "Clear All" appears as last badge or on new line.

---

### 2.6 Screen: Not Found / Error Page | Route: `/*` | Access: all

**Purpose**: Fallback page rendered when a user navigates to a non-existent route or when an unrecoverable application error occurs. Provides clear messaging and a path back to the functional application.

**Layout**:

Full-viewport centered content with no header/footer navigation (self-contained error page).

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│                                                                   │
│                                                                   │
│                          [404 illustration]                       │
│                                                                   │
│                       Page Not Found                              │
│                                                                   │
│          The page you're looking for doesn't exist                │
│          or has been moved.                                       │
│                                                                   │
│                    [← Back to Dashboard]                          │
│                                                                   │
│                                                                   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

**Data Displayed**:

| Field | Source | Format | Notes |
|-------|--------|--------|-------|
| Illustration | Static asset | SVG illustration of confused person, broken link, or empty folder (muted colors, 200×200px) | Adds visual personality without being distracting |
| Error heading | Static | **"Page Not Found"** (404 route) or **"Something Went Wrong"** (app error) | Font-size: 28px, font-weight: 700, centered |
| Error description | Static | "The page you're looking for doesn't exist or has been moved." (404) or "An unexpected error occurred. Please try again." (app error) | Font-size: 16px, color: gray-500, centered, max-width: 400px |
| Navigation button | Static | Primary button: "← Back to Dashboard" | Links to `/`, centered below description |
| Error code | Static (404 only) | Small muted text: "Error 404" | Font-size: 12px, color: gray-300, below illustration |

**User Actions**:

| Action | Trigger | API Call | Success Behavior | Error Behavior |
|--------|---------|----------|-----------------|----------------|
| Return to dashboard | Click "← Back to Dashboard" button | None (client-side navigation) | Navigates to `/` route; Dashboard loads normally | N/A |
| Browser back | Click browser back button | None | Returns to previous route | N/A |

**States**:

**Loading**: N/A — page renders instantly from static content.

**Empty**: N/A — this is the empty/error state itself.

**Error**: This page IS the error state. For unrecoverable React errors caught by Error Boundary:
- Replace illustration and text with error-specific messaging
- Add "Reload Page" button (triggers `window.location.reload()`) alongside "Back to Dashboard"
- Optionally show error ID for support reference (if error logging is implemented)

**Populated**: Single state — always shows error message and navigation button.

**Responsive**:

**Desktop (1024px+)**: Centered in viewport, illustration 200×200px, comfortable spacing.

**Tablet (768px – 1023px)**: Same as desktop, slightly reduced illustration (160×160px).

**Mobile (< 768px)**: Illustration reduced to 120×120px. Text padding increased to 24px on sides. Button full-width with larger touch target (48px height).

---

## 3. Navigation Map

### 3.1 Screen-to-Screen Navigation

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           NAVIGATION MAP                                     │
│                        Expense Tracker SPA                                   │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌──────────────────────────────┐
                    │      Application Entry        │
                    │   https://expensetracker.com  │
                    └──────────────┬───────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────────┐
                    │                              │
                    │   EXPENSE DASHBOARD (/)       │◄─────────────────────┐
                    │                              │                       │
                    │  - Header bar                │                       │
                    │  - Summary strip             │                       │
                    │  - Filter bar                │                       │
                    │  - Expense table             │                       │
                    │  - Pagination controls        │                       │
                    │                              │                       │
                    └──┬──────┬──────┬──────┬──────┘                       │
                       │      │      │      │                              │
          ┌────────────┘      │      │      └────────────┐                │
          │                   │      │                   │                │
          ▼                   ▼      ▼                   ▼                │
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│ ADD EXPENSE  │  │ EDIT EXPENSE │  │   DELETE      │  │  FILTERED    │  │
│ MODAL        │  │ MODAL        │  │ CONFIRMATION │  │  RESULTS     │  │
│              │  │              │  │ DIALOG       │  │  VIEW        │  │
│ Trigger:     │  │ Trigger:     │  │              │  │              │  │
│ Click "+ Add │  │ Click ✏️ on  │  │ Trigger:     │  │ Trigger:     │  │
│  Expense"    │  │ table row    │  │ Click 🗑️ on  │  │ Click "Apply"│  │
│              │  │              │  │ table row    │  │ in filter bar│  │
│ Close:       │  │ Close:       │  │              │  │              │  │
│ Cancel/✕/ESC │  │ Cancel/✕/ESC │  │ Close:       │  │ Close:       │  │
│ or Submit    │  │ or Submit    │  │ Cancel/ESC   │  │ "Clear All"  │  │
│              │  │              │  │ or Confirm   │  │ resets to /  │  │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
       │                 │                 │                 │           │
       │  On success:    │  On success:    │  On success:    │  On clear:│
       │  Toast + close  │  Toast + close  │  Toast + close  │  Return   │
       └─────────────────┴─────────────────┴─────────────────┴───────────┘
                    All return to Dashboard with refreshed data


    ┌──────────────────────────────┐
    │   INVALID ROUTE (/*catch)    │
    │   NOT FOUND / ERROR PAGE     │
    │                              │
    │   Trigger: Invalid URL path  │
    │   or React Error Boundary    │
    │                              │
    │   Exit: "Back to Dashboard"  │──────────► EXPENSE DASHBOARD (/)
    │         button               │
    └──────────────────────────────┘
```

### 3.2 Navigation Elements by Screen

| Screen | Header Bar | Summary Strip | Filter Bar | Pagination | Modal/Dialog |
|--------|-----------|--------------|------------|-----------|-------------|
| Expense Dashboard | ✅ Visible (app title, + Add button) | ✅ Visible (totals, category breakdown) | ✅ Visible (date, category, apply, clear) | ✅ Visible (when > 1 page) | ❌ Hidden |
| Add Expense Modal | ✅ Visible (dimmed behind backdrop) | ✅ Visible (dimmed) | ✅ Visible (dimmed) | ✅ Visible (dimmed) | ✅ **Active** (modal overlay) |
| Edit Expense Modal | ✅ Visible (dimmed behind backdrop) | ✅ Visible (dimmed) | ✅ Visible (dimmed) | ✅ Visible (dimmed) | ✅ **Active** (modal overlay) |
| Delete Confirmation | ✅ Visible (dimmed behind backdrop) | ✅ Visible (dimmed) | ✅ Visible (dimmed) | ✅ Visible (dimmed) | ✅ **Active** (dialog overlay) |
| Filtered Results View | ✅ Visible | ✅ Visible (recalculated) | ✅ Visible (populated with active values) | ⚠️ Conditional (hidden if < 20 results) | ❌ Hidden |
| Not Found / Error Page | ❌ Hidden | ❌ Hidden | ❌ Hidden | ❌ Hidden | ❌ Hidden |

### 3.3 URL Structure & Query Parameters

| Screen | URL Pattern | Query Parameters | Example |
|--------|------------|-----------------|---------|
| Dashboard (unfiltered) | `/` | `?page=0` (optional, default 0) | `https://expensetracker.com/` |
| Dashboard (paginated) | `/` | `?page=2` | `https://expensetracker.com/?page=2` |
| Filtered Results | `/` | `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&category=FOOD,TRAVEL` | `https://expensetracker.com/?startDate=2026-04-01&endDate=2026-04-30&category=FOOD,TRAVEL` |
| Filtered + Paginated | `/` | `?startDate=...&endDate=...&category=...&page=1` | Full combination |
| Not Found | `/*` (any unmatched) | N/A | `https://expensetracker.com/settings` → 404 page |

**URL Sync Strategy**: Filter state stored in Zustand is synced bidirectionally with URL query parameters. When user applies filters, URL updates via `window.history.pushState()`. When user navigates to a URL with filter params (shared link, bookmark), filters are parsed from URL and applied to Zustand store on mount. This enables shareable filtered views and browser back/forward navigation through filter states.

### 3.4 Keyboard Navigation

| Context | Key | Action |
|---------|-----|--------|
| Any screen | `Tab` | Move focus to next interactive element |
| Any screen | `Shift+Tab` | Move focus to previous interactive element |
| Dashboard | `N` or `Ctrl+N` | Open Add Expense Modal (keyboard shortcut) |
| Table row focused | `Enter` | Open Edit Modal for focused row |
| Table row focused | `Delete` or `Backspace` | Open Delete Dialog for focused row |
| Modal/Dialog open | `Escape` | Close modal/dialog (with unsaved changes prompt if applicable) |
| Modal/Dialog open | `Tab` | Focus trapped within modal (wraps from last to first element) |
| Modal/Dialog open | `Enter` | Submit form (when submit button focused) or confirm action |
| Pagination | `←` Arrow Left | Previous page (if available) |
| Pagination | `→` Arrow Right | Next page (if available) |

---

## 4. Shared UI Patterns

### 4.1 Modals

**When to Use**: Modals are used for creating and editing expenses — actions that require focused attention on a form without losing context of the dashboard behind the overlay.

| Property | Value |
|----------|-------|
| Backdrop | `rgba(0, 0, 0, 0.5)` — semi-transparent dark overlay covering entire viewport |
| Position | Centered vertically and horizontally on desktop/tablet; bottom-sheet (slide up from bottom) on mobile |
| Width | `max-width: 520px` on desktop; full-width on mobile |
| Border radius | `12px` on desktop; `16px 16px 0 0` on mobile (rounded top corners only) |
| Padding | `24px` all sides |
| Animation In | Fade (opacity 0→1) + Scale (0.95→1), duration 200ms, ease-out. Mobile: Slide up from bottom, duration 250ms, spring easing |
| Animation Out | Fade (opacity 1→0) + Scale (1→0.95), duration 150ms, ease-in. Mobile: Slide down, duration 200ms |
| Focus Trap | Focus locked within modal. Tab cycles through interactive elements. First focusable element receives focus on open. |
| Close Methods | (1) Click ✕ button, (2) Click "Cancel" button, (3) Press Escape key, (4) Click backdrop (desktop/tablet only; disabled on mobile bottom sheet) |
| Scroll | Modal body scrolls independently if content exceeds `max-height: 90vh`. Backdrop does not scroll. Body scroll locked (`overflow: hidden` on `<body>`) while modal open. |
| Z-index | Modal: `z-index: 50`. Backdrop: `z-index: 40`. Toast notifications: `z-index: 60` (above modal). |
| Unsaved Changes | If form `isDirty` (any field modified from initial state), closing via ✕/Cancel/Escape/backdrop shows confirmation: "Discard changes? Your unsaved expense will be lost." with "Discard" (destructive, closes modal) and "Keep Editing" (returns to form). |
| Stacking | Only one modal open at a time. Unsaved changes confirmation replaces modal content (does not stack a second modal). |
| Accessibility | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to modal title, `aria-describedby` pointing to modal description if present. |

### 4.2 Toast Notifications

**When to Use**: Toasts provide non-blocking feedback for completed actions (CRUD success), errors (API failures, network issues), and informational messages (no changes detected).

| Property | Value |
|----------|-------|
| Position | Bottom-right corner on desktop/tablet. Bottom-center (full-width with 16px margin) on mobile. |
| Width | `max-width: 400px` on desktop; `calc(100vw - 32px)` on mobile |
| Duration | Success: 3 seconds auto-dismiss. Error: 5 seconds auto-dismiss (longer for error reading). Info: 3 seconds auto-dismiss. All toasts manually dismissable via ✕ icon. |
| Animation | Slide in from right (desktop) or slide up from bottom (mobile), duration 200ms. Fade out on dismiss, duration 150ms. |
| Stacking | Multiple toasts stack vertically with 8px gap. Maximum 3 visible simultaneously; oldest dismissed when 4th appears. |
| Z-index | `z-index: 60` (above modals and backdrops) |
| Types and styling | See table below |

| Toast Type | Icon | Background Color | Border | Example Message |
|-----------|------|-----------------|--------|----------------|
| Success | ✅ (Lucide `CheckCircle`) | `bg-green-50` (`#F0FDF4`) | `border-l-4 border-green-500` (`#22C55E`) | "Expense added successfully" |
| Error | ❌ (Lucide `XCircle`) | `bg-red-50` (`#FEF2F2`) | `border-l-4 border-red-500` (`#EF4444`) | "Failed to delete expense. Please try again." |
| Info | ℹ️ (Lucide `Info`) | `bg-blue-50` (`#EFF6FF`) | `border-l-4 border-blue-500` (`#3B82F6`) | "No changes detected." |
| Warning | ⚠️ (Lucide `AlertTriangle`) | `bg-amber-50` (`#FFFBEB`) | `border-l-4 border-amber-500` (`#F59E0B`) | "You have unsaved changes." |

**Accessibility**: Toasts use `role="alert"` and `aria-live="polite"` for screen reader announcement. Error toasts use `aria-live="assertive"` for immediate announcement.

### 4.3 Tables

| Property | Value |
|----------|-------|
| Header row | Sticky top (remains visible when scrolling long tables). Background: `bg-gray-50`. Font: 12px uppercase, gray-500, font-weight: 600, letter-spacing: 0.05em. |
| Row hover | Background: `bg-gray-50` on hover (subtle highlight). Cursor: `default` (not pointer, since entire row is not clickable). |
| Zebra striping | Alternating row backgrounds: odd rows `bg-white`, even rows `bg-gray-50/50` (very subtle). |
| Row borders | Bottom border on each row: `border-b border-gray-200`. |
| Column alignment | Text columns (title, category): left-aligned. Number columns (amount): right-aligned. Date: left-aligned. Actions: center-aligned. |
| Sortable columns | MVP: Not sortable by column click (default sort is date descending from API). Phase 2: Add sort indicators (▲▼) on column headers. |
| Pagination | See pagination controls in Dashboard spec. Page-based, 20 rows per page. |
| Empty state | Centered in table area: illustration + "No expenses yet" message + CTA button (see Dashboard empty state). |
| Loading state | 5 skeleton rows with pulse animation matching column widths. |
| Row actions | Edit (✏️) and Delete (🗑️) icon buttons right-aligned in Actions column. Minimum touch target: 40×40px with 8px gap between icons. |
| Text overflow | Title truncated with ellipsis at column width. Full title in `title` attribute (native browser tooltip). |
| Mobile conversion | Table converts to card list below 768px (see Dashboard responsive spec). |
| Accessibility | `<table>` element with `<thead>`, `<tbody>`. Column headers in `<th scope="col">`. Row headers (if applicable) in `<th scope="row">`. Action buttons have `aria-label`: "Edit expense: {title}" and "Delete expense: {title}". |

### 4.4 Forms

| Property | Value |
|----------|-------|
| Validation timing | **On blur**: Validate individual field when user moves focus away (tabs out or clicks elsewhere). Provides immediate feedback without interrupting typing. **On submit**: Validate all fields simultaneously on form submit. Focus moves to first invalid field. |
| Error placement | Below the input field, left-aligned. Font-size: 14px. Color: `text-red-500` (`#EF4444`). Appears with slide-down animation (100ms). |
| Error border | Invalid input border changes to `border-red-500` (`#EF4444`), 2px solid. |
| Success state | Valid fields show no special indicator (default border). No green borders or checkmarks in MVP to keep UI clean. |
| Required indicator | Asterisk (*) after label text for required fields. Color: `text-red-500`. Screen reader: `aria-required="true"` on input. |
| Optional indicator | "(optional)" text after label for optional fields. Color: `text-gray-400`. |
| Label positioning | Above input field, left-aligned. Font-size: 14px. Font-weight: 500. Color: `text-gray-700`. Margin-bottom: 4px. |
| Input styling | Border: `border-gray-300`, 1px solid. Border-radius: 8px. Padding: 10px 14px. Font-size: 16px (prevents mobile zoom on iOS). Focus: `ring-2 ring-blue-500 border-blue-500` (blue outline). Disabled: `bg-gray-100 text-gray-400 cursor-not-allowed`. |
| Placeholder text | Color: `text-gray-400`. Descriptive examples (e.g., "e.g., Groceries, Coffee, Uber ride"). Disappears on focus/typing. |
| Field spacing | 16px vertical gap between fields. Side-by-side fields: 16px horizontal gap. |
| Submit button | Full-width or right-aligned. Primary color (`bg-blue-600 text-white`). Disabled state: `opacity-50 cursor-not-allowed` during submission. Loading state: Spinner icon replaces or prepends text. |
| Character count | Appears below input when approaching limit (80% threshold). Format: "85/100 characters". Color transitions: gray (normal) → amber (80-95%) → red (96-100%). |
| Autofocus | First input field in form receives autofocus when modal opens. |
| Tab order | Follows visual order: top-to-bottom, left-to-right. Submit button last in tab order before Cancel. |
| Accessibility | All inputs have associated `<label>` elements via `htmlFor`/`id` pairing. Error messages linked via `aria-describedby`. Required fields have `aria-required="true"`. Invalid fields have `aria-invalid="true"`. |

### 4.5 Confirmation Dialogs

| Property | Value |
|----------|-------|
| When to use | Destructive actions only: deleting an expense (hard delete, irreversible). Also used for discarding unsaved form changes. |
| Dialog size | Compact: `max-width: 420px`. Shorter than form modals. |
| Icon | Warning icon (⚠️ or Lucide `AlertTriangle`): 48×48px, amber or red color depending on severity. Centered above title. |
| Title | Action-specific: "Delete Expense?" or "Discard Changes?" |
| Body | Clear description of what will happen: "This action cannot be undone." Include identifying data (expense title, amount) so user can verify. |
| Button layout | Two buttons, right-aligned. Secondary action (Cancel) on left. Primary/destructive action on right. Destructive button uses red styling (`bg-red-600 text-white`). |
| Button labels | Specific action verbs, not generic. "Delete" not "OK". "Discard" not "Yes". "Cancel" not "No". |
| Close methods | Cancel button, Escape key. Backdrop click closes (safe default = cancel). |
| Focus | On open, focus moves to Cancel button (safe default), not destructive button. This prevents accidental confirmation. |
| Accessibility | `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby` pointing to dialog title, `aria-describedby` pointing to body text. |

### 4.6 Loading States

| Context | Loading Pattern | Duration Expectation | Implementation |
|---------|----------------|---------------------|----------------|
| Initial page load (Dashboard) | Skeleton screens: gray rectangular pulse animations matching content layout | 200ms – 2s | Skeleton components for summary cards (6), table rows (5), pagination bar |
| Data refresh after CRUD | No visible loading indicator (optimistic update + background refetch) | 50ms – 300ms | TanStack Query's `isFetching` is true but `isLoading` is false; UI shows cached data immediately |
| Form submission | Inline button spinner: circular spinner icon replaces or prepends button text; inputs disabled | 100ms – 500ms | Button text changes: "Add Expense" → "Adding..." with spinner. All form inputs get `disabled` attribute. |
| Filter application | Skeleton table rows (3-5) while filter query executes | 100ms – 500ms | Table body replaced with skeleton rows; summary strip shows skeleton cards; filter badges already visible |
| Pagination (next/previous) | Skeleton table rows replacing current rows | 100ms – 300ms | Current table rows fade out (100ms), skeleton rows appear, new data fades in (100ms) |
| Delete action | Inline button spinner on Delete button in confirmation dialog | 100ms – 300ms | "Delete" → "Deleting..." with spinner; Cancel button disabled |
| Error page | No loading state | Instant | Static content renders immediately |

**Loading Best Practices**:
- Skeleton screens for initial loads (user has no previous data to show)
- Optimistic updates for mutations (show result immediately, revert on error)
- Spinners for discrete button actions (user expects to wait for specific button click)
- Never show loading spinners for less than 200ms (perceived flicker). Use `setTimeout` or `React.startTransition` to debounce short loads.
- Show "Taking longer than expected..." message if loading exceeds 5 seconds

### 4.7 Category Color Coding

Categories are color-coded consistently throughout the application (table badges, summary cards, filter badges) for quick visual identification.

| Category | Badge Color (Background) | Badge Color (Text) | Icon (Lucide) | Hex Values |
|----------|--------------------------|-------------------|--------------|------------|
| Food | `bg-green-100` | `text-green-700` | `UtensilsCrossed` | BG: `#DCFCE7`, Text: `#15803D` |
| Travel | `bg-blue-100` | `text-blue-700` | `Car` | BG: `#DBEAFE`, Text: `#1D4ED8` |
| Bills | `bg-orange-100` | `text-orange-700` | `Receipt` | BG: `#FED7AA`, Text: `#C2410C` |
| Shopping | `bg-purple-100` | `text-purple-700` | `ShoppingBag` | BG: `#F3E8FF`, Text: `#7E22CE` |
| Other | `bg-gray-100` | `text-gray-700` | `MoreHorizontal` | BG: `#F3F4F6`, Text: `#374151` |

Badge rendering: `border-radius: 9999px` (pill shape), `padding: 2px 10px`, `font-size: 12px`, `font-weight: 500`.

### 4.8 Empty States

| Context | Illustration | Heading | Subtext | CTA Button |
|---------|-------------|---------|---------|-----------|
| No expenses (first visit) | Empty wallet / receipt illustration (SVG, muted colors, 160px) | "No expenses yet" | "Start tracking your spending by adding your first expense." | "+ Add Your First Expense" (opens Add Modal) |
| Filters return no results | Magnifying glass / empty search illustration (SVG, muted colors, 120px) | "No expenses match your filters" | "Try adjusting your date range or categories." | "Clear Filters" (resets to unfiltered view) |
| API error (cannot load data) | Warning / broken connection illustration (SVG, muted colors, 120px) | "Something went wrong" | "We couldn't load your expenses. Please check your connection and try again." | "Retry" (re-triggers failed API call) |

All empty states are vertically and horizontally centered in their container, with 24px spacing between illustration, heading, subtext, and button.

### 4.9 Currency Formatting

| Property | Value |
|----------|-------|
| Symbol | `$` (USD) — hardcoded for MVP (ASSUMPTION-1 from COMPLEXITY-ASSESSMENT.md) |
| Decimal places | Always 2 (e.g., `$45.00`, not `$45`) |
| Thousands separator | Comma (e.g., `$1,234.56`, `$99,999.99`) |
| Negative amounts | Not applicable (amount validation enforces > 0) |
| Input display | `$` prefix inside input field (non-editable), user types digits only |
| Implementation | `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` |

### 4.10 Date Formatting

| Context | Format | Example | Implementation |
|---------|--------|---------|----------------|
| Table/card display | `MMM DD, YYYY` | "Apr 18, 2026" | `date-fns format(date, 'MMM dd, yyyy')` |
| Filter badge | `MMM DD` (without year if current year) | "Apr 1 – Apr 30" or "Dec 15, 2025 – Jan 15, 2026" | Omit year when both dates in current year |
| Date picker input | `MMM DD, YYYY` (display) / `YYYY-MM-DD` (value) | Display: "Apr 18, 2026", Value: "2026-04-18" | Display format in input, ISO format in API calls |
| API request | `YYYY-MM-DD` (ISO 8601) | "2026-04-18" | Standard date format for REST API query params |
| Relative (optional) | "Today", "Yesterday", "2 days ago" | Displayed next to absolute date when within 7 days | Enhances quick temporal recognition |
| Timestamp (createdAt) | Not displayed in UI | N/A | `createdAt` stored but not shown to user in MVP; available for future audit features |

---

## 5. Form Specifications

---

### 5.1 Form: Add Expense | Screen: Add Expense Modal | API: `POST /api/expenses`

| Field | Input Type | Required | Default Value | Validation Rules | Error Message(s) |
|-------|-----------|----------|--------------|-----------------|-------------------|
| Title | Text input (`<input type="text">`) | Yes | Empty | Min length: 1 character. Max length: 100 characters. Trimmed before validation (leading/trailing whitespace removed). No special character restrictions. | Empty: "Title is required." Too long: "Title must not exceed 100 characters." |
| Amount | Number input (`<input type="text" inputmode="decimal">`) | Yes | Empty | Must be a positive number. Min: 0.01. Max: 9,999,999.99. Max 2 decimal places. Must be numeric (no letters, special chars except decimal point). | Empty: "Amount is required." Zero or negative: "Amount must be greater than 0." Too many decimals: "Amount must have at most 2 decimal places." Exceeds max: "Amount exceeds maximum value of $9,999,999.99." Non-numeric: "Please enter a valid number." |
| Category | Select dropdown (`<select>` or Radix UI `Select`) | Yes | Unselected (placeholder: "Select a category") | Must be one of: FOOD, TRAVEL, BILLS, SHOPPING, OTHER. | Not selected: "Please select a category." |
| Date | Date picker (`<input type="date">` or custom calendar component) | Yes | Today's date (`new Date()`) | Must be a valid date. Must be today or in the past (not future). Format: YYYY-MM-DD internally. | Empty: "Date is required." Future date: "Date cannot be in the future." Invalid date: "Please enter a valid date." |
| Note | Textarea (`<textarea>`) | No | Empty | Max length: 500 characters. No minimum. Trimmed before submission. | Too long: "Note must not exceed 500 characters." |

**Submit**:
- Method: `POST`
- Endpoint: `/api/expenses`
- Content-Type: `application/json`
- Request body:
  ```json
  {
    "title": "Groceries",
    "amount": 45.67,
    "category": "FOOD",
    "date": "2026-04-18",
    "note": "Weekly shopping"
  }
  ```
- Amount sent as number (not string): `45.67` not `"45.67"`
- Note sent as `null` if empty (not empty string)
- Category sent as uppercase enum string: `"FOOD"` not `"Food"`

**Success**:
- Modal closes (fade-out animation, 150ms)
- Success toast: "✅ Expense added successfully" (3-second auto-dismiss)
- Form resets to initial empty state (in case modal is reopened)
- TanStack Query invalidates `['expenses']` and `['summary']` query keys
- Expense list refetches in background; new expense appears at top of list (if date is newest)
- Summary strip updates with new totals

**Error**:
- **400 Bad Request (field validation)**: Modal stays open. Server-returned field errors mapped to individual inputs (red border + error message below field). Focus moves to first invalid field. Toast not shown (inline errors sufficient).
- **500 Internal Server Error**: Modal stays open. Error toast: "❌ Failed to add expense. Please try again." (5-second auto-dismiss). Submit button re-enables. All inputs re-enable. User can retry.
- **Network Error (no response)**: Modal stays open. Error toast: "❌ Network error. Check your connection and try again." (5-second auto-dismiss). Submit button re-enables.

---

### 5.2 Form: Edit Expense | Screen: Edit Expense Modal | API: `PUT /api/expenses/{id}`

| Field | Input Type | Required | Default Value | Validation Rules | Error Message(s) |
|-------|-----------|----------|--------------|-----------------|-------------------|
| Title | Text input (`<input type="text">`) | Yes | Current expense title (e.g., "Groceries") | Same as Add form: min 1, max 100 chars, trimmed. | Same as Add form. |
| Amount | Number input (`<input type="text" inputmode="decimal">`) | Yes | Current expense amount (e.g., "45.67") | Same as Add form: positive, min 0.01, max 9,999,999.99, max 2 decimal places. | Same as Add form. |
| Category | Select dropdown | Yes | Current expense category (e.g., "FOOD" pre-selected) | Same as Add form: must be one of 5 enum values. | Same as Add form. |
| Date | Date picker | Yes | Current expense date (e.g., "2026-04-18") | Same as Add form: valid date, not future. | Same as Add form. |
| Note | Textarea | No | Current expense note (e.g., "Weekly shopping" or empty) | Same as Add form: max 500 chars. | Same as Add form. |

**Submit**:
- Method: `PUT`
- Endpoint: `/api/expenses/{id}` (id from selected expense row)
- Content-Type: `application/json`
- Request body: identical structure to Add form
  ```json
  {
    "title": "Groceries & Household",
    "amount": 52.30,
    "category": "FOOD",
    "date": "2026-04-18",
    "note": "Weekly shopping"
  }
  ```
- Full resource replacement: all fields sent in body (not partial update / PATCH)
- Unchanged fields sent with original values

**Success**:
- Modal closes (fade-out animation, 150ms)
- Success toast: "✅ Expense updated successfully" (3-second auto-dismiss)
- TanStack Query invalidates `['expenses']` and `['summary']` query keys
- Expense list refetches; updated row reflects new values
- Summary strip updates if amount or category changed
- If in filtered view and updated expense no longer matches active filters (e.g., category changed from Food to Bills while filtering by Food), the expense disappears from filtered list

**Error**:
- **400 Bad Request (field validation)**: Same as Add form error handling.
- **404 Not Found**: Modal closes. Error toast: "❌ Expense not found. It may have been deleted." (5-second auto-dismiss). Expense list refetches (removed expense will disappear).
- **500 Internal Server Error**: Same as Add form error handling.
- **Network Error**: Same as Add form error handling.

---

### 5.3 Form: Filter Expenses | Screen: Dashboard Filter Bar | API: `GET /api/expenses/filter`

| Field | Input Type | Required | Default Value | Validation Rules | Error Message(s) |
|-------|-----------|----------|--------------|-----------------|-------------------|
| Start Date | Date picker | No | Empty (no date filter) | Must be a valid date. Must be ≤ End Date (if End Date is set). Must not be in the future. | Invalid date: "Please enter a valid start date." After end date: "Start date must be before end date." Future: "Start date cannot be in the future." |
| End Date | Date picker | No | Empty (no date filter) | Must be a valid date. Must be ≥ Start Date (if Start Date is set). Must not be in the future. | Invalid date: "Please enter a valid end date." Before start date: "End date must be after start date." Future: "End date cannot be in the future." |
| Category | Multi-select dropdown (checkboxes) | No | None selected (show all categories) | Each selected value must be one of: FOOD, TRAVEL, BILLS, SHOPPING, OTHER. Zero or more selections allowed. | Invalid category: (not possible via UI; prevented by fixed options) |

**Submit**:
- Method: `GET`
- Endpoint: `/api/expenses/filter`
- Query parameters:
  - `startDate=2026-04-01` (YYYY-MM-DD, only if set)
  - `endDate=2026-04-30` (YYYY-MM-DD, only if set)
  - `category=FOOD,TRAVEL` (comma-separated, only if at least one selected)
- Parameters omitted when empty (not sent as empty string)
- Full example: `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-30&category=FOOD,TRAVEL`
- Date-only example: `GET /api/expenses/filter?startDate=2026-04-01&endDate=2026-04-30`
- Category-only example: `GET /api/expenses/filter?category=FOOD`
- No filters: redirects to `GET /api/expenses?page=0&size=20&sort=date,desc` (unfiltered list)

**Success**:
- Expense table replaces content with filtered results
- Active filter badges appear between filter bar and table
- Summary strip recalculates for filtered data set
- URL updates with query parameters (shareable, bookmarkable)
- "Showing X of Y total expenses" label appears below table

**Error**:
- **400 Bad Request (invalid params)**: Error toast: "❌ Invalid filter parameters." Filter inputs retain values; user can correct and re-apply. Table shows previous results.
- **500 Internal Server Error**: Error toast: "❌ Failed to apply filters. Please try again." Table shows previous results or error state.
- **Network Error**: Error toast: "❌ Network error. Check your connection." Table shows previous results.

---

### 5.4 Form: Delete Confirmation | Screen: Delete Confirmation Dialog | API: `DELETE /api/expenses/{id}`

This is not a traditional form (no input fields) but follows the same specification pattern for completeness.

| Field | Input Type | Required | Default Value | Validation Rules | Error Message(s) |
|-------|-----------|----------|--------------|-----------------|-------------------|
| (No input fields) | N/A | N/A | N/A | N/A | N/A |

**Submit**:
- Method: `DELETE`
- Endpoint: `/api/expenses/{id}` (id from selected expense row)
- No request body
- Triggered by clicking "Delete" button in confirmation dialog

**Success**:
- Dialog closes (fade-out animation, 150ms)
- Success toast: "✅ Expense deleted" (3-second auto-dismiss)
- TanStack Query invalidates `['expenses']` and `['summary']` query keys
- Expense list refetches; deleted row removed from table
- Summary strip updates (total and affected category decrease)
- If deleted row was the last expense: table transitions to Empty state
- If deletion causes current page to have 0 rows (e.g., only 1 item on page 3): automatically navigate to previous page (page 2)

**Error**:
- **404 Not Found**: Dialog closes. Info toast: "ℹ️ Expense already deleted." (expense may have been deleted in another tab/session). List refetches.
- **500 Internal Server Error**: Dialog stays open. Error toast: "❌ Failed to delete expense. Please try again." (5-second). Delete button re-enables.
- **Network Error**: Dialog stays open. Error toast: "❌ Network error. Check your connection." Delete button re-enables.

---

**Document Status**: ✅ COMPLETE — UI/UX Specification ready for frontend development handoff

**Cross-References**:
- BRD Section 5 (Functional Requirements FR-01 through FR-06) — each requirement mapped to screen specifications
- PERSONAS.md Section 1.6 (Expense Owner Primary Workflows W1-W6) — all 6 workflows traceable through screen inventory
- ARCHITECTURE.md Section 3.1 (Frontend Architecture) — component structure aligns with screen decomposition
- ARCHITECTURE.md Section 4 (Data Flow Specifications) — API request/response formats referenced in form specifications
- ARCHITECTURE.md Section 5.3 (Input Validation Strategy) — Zod schemas and Bean Validation rules referenced in form validation

**Validation Checklist**:
- ✅ All 6 BRD functional requirements (FR-01 through FR-06) have corresponding screens
- ✅ All 6 Expense Owner workflows (W1 through W6) traceable through screen flows
- ✅ All 4 states documented per screen (Loading, Empty, Error, Populated)
- ✅ All 3 responsive breakpoints specified per screen (Desktop, Tablet, Mobile)
- ✅ All API endpoints from ARCHITECTURE.md referenced in screen specifications
- ✅ Form specifications cover all fields from BRD data model (title, amount, category, date, note)
- ✅ Navigation map covers all screen-to-screen transitions
- ✅ Shared patterns documented (modals, toasts, tables, forms, confirmations, loading states)
- ✅ Accessibility requirements addressed (ARIA roles, keyboard navigation, focus management)
- ✅ WCAG 2.1 AA compliance considerations included (color contrast, touch targets, screen reader support)
