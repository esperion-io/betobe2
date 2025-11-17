## Overview
Implement a lightweight, accessible floating helper widget that prompts users to view the latest market report. It matches site styling, loads without impacting performance, and persists user preferences.

## Visual Design
- Fixed widget at `bottom: 20px; right: 20px`, circular/speech bubble shape
- Subtle shadow using existing shadow tokens; colors from the green palette
- Smooth entrance animation: fade-in + slide-up
- Mobile responsive: scales to smaller width, larger tap targets

## Accessibility
- Non-modal `role="dialog"` with `aria-label="Market report prompt"`
- Clearly labeled interactive elements: `aria-label="View Report"` and `aria-label="Dismiss"`
- Keyboard accessible: focusable on show; logical tab order

## Functionality & Behavior
- Appears automatically 2s after page load
- Message: "Would you like to view our latest market report?"
- Primary action button: "View Report" → opens report in new tab with UTM parameters
- Dismiss action via an "X" icon
- Persistence:
  - Dismiss stores `mr_prompt_dismissed_at` in `localStorage`
  - View stores `mr_prompt_viewed = true` and `mr_prompt_viewed_at`
  - Show conditions: if not viewed; and dismissed older than 24h
- Remains visible until user clicks an option

## Tracking
- Log events: `impression`, `view_report`, `dismiss`
- Store metrics in `localStorage['mr_prompt_metrics']`:
  - `{ impressions, views, dismisses, last_impression_at, last_view_at, last_dismiss_at }`
- Compute conversion rate `views / impressions`; log to console for now
- Add UTM params: `?utm_source=site&utm_medium=helper_widget&utm_campaign=market_report_prompt`

## Performance
- Pure CSS + vanilla JS; no external libraries
- CSS under ~2KB; JS around ~3–6KB
- Lazy init after 2s ensures zero impact on first paint

## Implementation Steps
### 1) Styles (`styles.css`)
- Add classes:
  - `.helper-widget`, `.helper-widget__content`, `.helper-widget__cta`, `.helper-widget__dismiss`
- Use variables:
  - Colors `var(--primary-green)`, neutrals; shadows `var(--shadow-md)`
- Add keyframes:
  - `@keyframes helperFadeSlide` (opacity 0→1, translateY(12px)→0)
- Responsive rules:
  - At `max-width: 480px`, reduce width, increase padding/tap target sizes

### 2) Script (`script.js`)
- Create `class HelperWidget` near analytics classes
- Responsibilities:
  - `shouldShow()` reads `localStorage` keys and 24h logic
  - `render()` builds DOM nodes and inserts into `document.body`
  - `show()` applies animation, logs impression, focuses dismiss button
  - Handlers: `onView()` opens link with UTM (`noopener,noreferrer`), sets `mr_prompt_viewed`, hides widget; `onDismiss()` sets timestamp and hides widget
  - `updateMetrics(type)` increments counters in `mr_prompt_metrics`
- Initialize in `DOMContentLoaded` (script.js:919–925): `setTimeout(() => new HelperWidget().init(), 2000)`
- Config:
  - `REPORT_URL` constant (placeholder `https://betobe.ai/market-report` to be replaced if needed)

### 3) Show Conditions & Persistence
- Keys:
  - `mr_prompt_viewed` (bool), `mr_prompt_viewed_at` (ISO), `mr_prompt_dismissed_at` (ISO)
  - `mr_prompt_metrics` (JSON as above)
- Logic:
  - If `mr_prompt_viewed === true` → never show
  - Else if `dismissed_at` exists and `< 24h` → do not show
  - Else → show after 2s

### 4) Tracking & Conversion
- On impression: increment `impressions`
- On view: increment `views`, compute and log conversion rate
- On dismiss: increment `dismisses`
- Console logs mirror existing analytics style

## File Changes
- `index.html` unchanged; widget injected via JS
- `styles.css` add helper widget styles keyed to existing variables
- `script.js` add `HelperWidget` class and DOMContentLoaded initialization

## References to Current Code
- HTML script hook: `/Users/anthonyxiao/Dev/Esperion/betobe/index.html:464`
- DOMContentLoaded init: `/Users/anthonyxiao/Dev/Esperion/betobe/script.js:919`
- Color/shadow tokens available in `styles.css` (brand green palette)

## Assumptions
- Report URL: provide final link if different from `https://betobe.ai/market-report`
- Brand green palette remains primary; if dark mode is used, the widget inherits theme colors

## Acceptance Criteria
- Matches visual design and animation requirements
- Behavior aligns with 2s delay, persistence, and 24h reappear
- Accessible controls and labels
- Tracking stored locally with computed conversion rate
- No measurable impact on initial page load