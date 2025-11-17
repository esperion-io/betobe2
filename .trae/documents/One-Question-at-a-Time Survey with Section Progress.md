## Current Behavior (Context)

* Sections toggle as whole blocks via `.survey-section` with Prev/Next and transitions (script.js:43–49, 151–173).

* Progress bar shows overall section progress only: `(currentSection / totalSections) * 100` (script.js:175–186). Markup and ARIA are in index.html:27–35.

## Goal

* Show one question at a time (question-by-question navigation inside each section).

* Keep section progress visible in the progress bar, reflecting intra-section progress while preserving overall progress semantics.

## High-Level Changes

* Introduce question-level state and navigation within the existing section architecture.

* Compute progress as a composite of completed sections plus current section’s question completion.

* Validate per question instead of validating the entire section at once.

## JavaScript Updates (script.js)

1. State

* Add `currentQuestion` (starts at 0) and `questionsInSection` (array of counts gathered from DOM).

* Extend saved state in `localStorage` to include `currentQuestion` for the active section.

1. Initialization

* In `initializeSections()` (script.js:51–69), after showing section 1, hide all `.question-group` in that section except the first and set `currentQuestion = 0`.

* Build `questionsInSection` by iterating over each `.survey-section` and counting `.question-group` children.

1. Navigation (question-first)

* Replace `nextSection()` with `nextQuestion()`:

  * Validate the current question; if valid, advance to the next `.question-group` within the section.

  * If it was the last question in the section, advance to the next section and reset `currentQuestion = 0`.

* Replace `previousSection()` with `previousQuestion()`:

  * If not at the first question, go to previous `.question-group` in the section.

  * If at the first question of the section and not the first section, go to the last question of the previous section.

* Update button visibility logic:

  * Hide `prev` on first section and first question.

  * Show `submit` only when on the last section’s last question; otherwise show `next`.

* Wire buttons: `prevBtn` → `previousQuestion()`, `nextBtn` → `nextQuestion()`.

1. Show/Hide per Question

* Add `showQuestion(sectionIndex, questionIndex)` and `hideQuestion(sectionIndex, questionIndex)`:

  * Toggle `display` and add CSS classes for transitions similar to sections (`.question-active`, `.question-prev`).

  * Move focus to the first interactive control in the shown question for accessibility.

1. Validation

* Create `validateCurrentQuestion()`:

  * Query inputs contained within the current `.question-group`.

  * Apply existing required/selection checks but scoped to that group (reuse logic from `validateCurrentSection()` 95–149).

1. Progress Calculation & ARIA

* Replace `updateProgress()` logic:

  * Compute composite progress: `completedSections = currentSection - 1`.

  * `sectionFraction = (currentQuestion + 1) / questionsInSection[currentSection - 1]`.

  * `progress = ((completedSections + sectionFraction) / totalSections) * 100`.

* Update progress text to: `Section X of Y — Question q of Q` and keep `aria-valuenow` reflecting the composite percent (script.js:175–186).

1. Persistence

* In `saveCurrentSection()` (script.js:202–224), also store `currentQuestion` for the active section.

* In `loadSavedState()` (script.js:226–272), restore `currentQuestion`, hide all questions in the section, and show the restored one; then ensure buttons/progress are in sync.

## HTML/CSS Adjustments

* Keep existing markup in `index.html` (question groups already exist under each section).

* Add CSS for question-level transitions:

  * `.question-group { display: none; opacity: 0; transform: translateX(20px); transition: opacity .3s, transform .3s; }`

  * `.question-group.question-active { display: block; opacity: 1; transform: translateX(0); }`

  * `.question-group.question-prev { transform: translateX(-20px); }`

* No structural changes required; reuse current classes and responsive behavior in `styles.css`.

## Accessibility

* Maintain `aria-live` updates for progress text and keep `role="progressbar"` values accurate.

* Move focus to the first input of the shown question; ensure keyboard users can navigate smoothly.

* Respect reduced motion media query for transitions.

## Edge Cases & Validation Nuances

* Radios and checkbox groups: validate only those inside the current `.question-group`.

* "Other:" text inputs remain disabled until their parent option is chosen (existing logic unaffected).

* Handle empty sections gracefully if any have a single question.

## Rollout Steps

1. Implement JS state and navigation changes; update button handlers.
2. Add question-level show/hide helpers and progress calculation.
3. Extend persistence to include `currentQuestion`.
4. Add minimal CSS for `.question-group` transitions consistent with existing section animations.
5. Verify keyboard navigation, ARIA, and reduced motion.
6. Test restoring state, edge cases, and final submit visibility on last question.

## Deliverables

* Updated `script.js` with question-by-question navigation and composite progress.

* Minor `styles.css` additions for question transitions.

* No changes to `index.html` structure beyond using existing `.question-group` wrappers.

## Notes (References)

* Form root: index.html:37; Buttons: index.html:409–417.

* Progress markup: index.html:27–35; Progress logic: script.js:175–186.

* Section nav & validation: script.js:43–93, 95–149, 151–173, 202–272.

* CSS baseline for sections/buttons/progress: styles.css:139–171, 181–196, 321–405.

