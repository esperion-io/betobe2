## Scope
- Remove only the two selected elements in the hero section:
  - `index.html:24` — `<a href="#questionnaire-form" class="submit-button" …>Start the Questionnaire</a>`
  - `index.html:25` — `<div aria-hidden="true">section</div>`
- Do not change any other content (the coming-soon section remains unchanged).

## Changes
- Delete the anchor CTA and placeholder div from the hero `section` while keeping the headline and descriptions intact.
- No CSS changes required; `hero-section` spacing and `subtitle` margins maintain layout after removal.

## Verification
- Open the page and confirm the hero no longer shows the CTA button or the placeholder text.
- Ensure keyboard navigation and screen reader semantics remain correct (hero `h1` retained, no broken links or skipped focus targets).
- Confirm questionnaire form is still reachable via page scroll and the main navigation.

## Deliverable
- One HTML edit to `index.html` removing the two elements.

## Rollback
- If needed, reinsert the anchor and placeholder using the same lines for quick restoration.