# Rental Board — Design Inspiration & Decisions

## Design Brief (Step 1)

**What it is:** A neighborhood tool-sharing marketplace. Trust-first, hyper-local.

**What it should feel like:** Calm, dependable, neighborly. NOT corporate. NOT startup-hype. NOT consumer-casual.

**Mood words:** Approachable. Functional. Trustworthy. Clean. Not flashy.

**Users:** Neighbors. Adults. Borrowing and lending.

**Trust signals to emphasize:** User scores, transparent pricing, neighborhood locality.

---

## Reference 1: Turo (P2P car rental)

**Why this reference:** Closest analog — P2P asset rental with trust, booking, and conflict resolution.

### Browse / Search page
- **What works:** [e.g., "Filter chips at top, 3-column grid, price prominent on image"]
- **What doesn't:** [e.g., "Too much promo/branding clutter at top"]
- **Rule to steal:** [e.g., "Filter chips not dropdowns; card shows price + distance"]

### Listing detail page
- **What works:** [...]
- **What doesn't:** [...]
- **Rule to steal:** [...]

### Booking / request flow
- **What works:** [...]
- **What doesn't:** [...]
- **Rule to steal:** [...]

### Trust signals
- **What works:** [...]
- **Rule to steal:** [...]

### Overall aesthetic
- **Colors:** [e.g., "White background, bold dark text, one accent color"]
- **Typography:** [e.g., "Sans-serif, generous spacing, bold headings"]
- **Imagery:** [e.g., "Full-width hero photos on detail; square thumbnails on cards"]

---

## Reference 2: Facebook Marketplace

**Why this reference:** Casual, neighborhood-focused, familiar to non-technical users.

### Browse / Search page
- **What works:** [...]
- **What doesn't:** [...]
- **Rule to steal:** [...]

### Listing detail page
- **What works:** [...]
- **What doesn't:** [...]
- **Rule to steal:** [...]

### Booking / request flow
- **What works:** [...]
- **Rule to steal:** [...]

### Trust signals
- **What works:** [e.g., "Seller profile with photo + join date + rating"]
- **Rule to steal:** [...]

### Overall aesthetic
- **Colors:** [...]
- **Typography:** [...]
- **Imagery:** [...]

---

## Reference 3: Airbnb

**Why this reference:** Gold standard for trust + browsing + booking in a marketplace context.

### Browse / Search page
- **What works:** [e.g., "Category tabs, clean cards with location + price + rating"]
- **What doesn't:** [...]
- **Rule to steal:** [...]

### Listing detail page
- **What works:** [e.g., "Left column images, right column sticky booking card"]
- **What doesn't:** [...]
- **Rule to steal:** [...]

### Booking / request flow
- **What works:** [e.g., "Multi-step, clear confirmation, no ambiguity"]
- **Rule to steal:** [...]

### Trust signals
- **What works:** [e.g., "Superhost badge, star rating, reviews count"]
- **Rule to steal:** [...]

### Overall aesthetic
- **Colors:** [...]
- **Typography:** [...]
- **Imagery:** [...]

---

## Synthesis: What We're Stealing

### From Turo:
- [e.g., "Sticky price card on detail page"]
- [...]
- [...]

### From Facebook Marketplace:
- [e.g., "Category chips at top of browse"]
- [...]
- [...]

### From Airbnb:
- [e.g., "Trust badge hierarchy: score + badge + review count"]
- [...]
- [...]

---

## Design System Decisions (Step 4)

### Colors
- **Primary:** [e.g., `#0f172a` — slate-900 for buttons, headings]
- **Background:** [e.g., `#faf9f6` — warm off-white]
- **Surface:** [e.g., `#ffffff` — white for cards]
- **Accent success:** [e.g., `#16a34a` — green-600 for approved]
- **Accent warning:** [e.g., `#d97706` — amber-600 for pending]
- **Accent danger:** [e.g., `#dc2626` — red-600 for declined/cancel]
- **Text primary:** [e.g., `#0f172a` — slate-900]
- **Text muted:** [e.g., `#64748b` — slate-500]

### Typography
- **Heading font:** [e.g., `Geist Sans` — already installed]
- **Body font:** [e.g., `Geist Sans`]
- **Scale:** [e.g., "14px body, 16px large body, 20px h3, 28px h2, 40px h1"]

### Spacing
- **Card padding:** [e.g., `p-4` / `p-5`]
- **Grid gap:** [e.g., `gap-4` / `gap-6`]
- **Section spacing:** [e.g., `mb-8` / `mb-12`]

### Components
- **Border radius:** [e.g., `rounded-lg` (8px) for buttons, `rounded-xl` (12px) for cards]
- **Shadows:** [e.g., `shadow-sm` for cards, `shadow-lg` for dropdowns/modals]
- **Borders:** [e.g., `border border-gray-200` for subtle separation]

### Layout
- **Max width (browse):** [e.g., `max-w-6xl`]
- **Max width (single-column):** [e.g., `max-w-4xl`]
- **Grid columns:** [e.g., "1 / 2 / 3 / 4 at breakpoints"]

### Navigation
- **Header:** [e.g., "Sticky, white background, thin bottom border"]
- **Logo:** [e.g., "Text only, bold, left-aligned"]
- **Footer:** [e.g., "None in V1 — minimalist"]

### Specific patterns to adopt
- [e.g., "Trust badge: score percentage + rental count + color-coded background"]
- [e.g., "Status badges: full-width colored strips on cards"]
- [e.g., "Modals: white card, centered, backdrop blur"]
- [e.g., "Filter chips: rounded pills, not dropdowns"]

---

## What We're Explicitly NOT Doing

- ❌ Dark mode in V1 (log for V2)
- ❌ Animations beyond subtle hover states
- ❌ Complex illustrations or icons (keep it text + simple SVG)
- ❌ Custom cursor or scroll effects
- ❌ Autoplay videos or hero animations
- ❌ Chat/messaging UI (deferred — phone reveal handles contact)

---

## Pages to Rebuild (with priority)

1. **`/browse`** (highest priority — first impression)
2. **`/assets/[id]`** (asset detail — conversion-critical)
3. **`/my-rentals`** (borrower view — key retention page)
4. **`/dashboard`** (owner's own assets)
5. **`/dashboard/requests`** (owner's incoming requests)
6. **`/dashboard/new`** (listing form)
7. **`/login` and `/register`** (auth pages — trust-critical)
8. **`/`** (landing — sets the tone)

**Rebuild in this order** — highest-impact pages first, so even if you run out of time, the most important pages look good.