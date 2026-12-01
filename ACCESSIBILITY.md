# Accessibility report

Target: WCAG 2.2 AA. The tested workflow includes the overview, report dialog, ticket details and a 390-pixel mobile overview. The Playwright test uses axe-core tags wcag2a, wcag2aa, wcag21aa and wcag22aa. It asserts focus on the title field, Escape dismissal, observable form errors and no horizontal overflow on the mobile document. The incident table permits its own horizontal scrolling.

The browser exposes labeled navigation and forms, a heading hierarchy and accessible names for service bars. Status pills include words. A real browser inspection of the published demo confirmed the QA page, incident report, article link, status selector and both evidence fields were present in its accessibility tree. The report dialog has an explicit accessible name. Selecting a page focuses its heading. There are no essential animations.

The first CI browser-and-axe step passed. Its scope is limited to the included rules and states. Manual screen-reader sessions with NVDA, JAWS or VoiceOver, high zoom, forced colors, all browser engines, and the optional team-admin and model flows remain outside the recorded test. Automated results alone cannot establish full conformance.

## Repeatable manual checks

1. Tab from the first focusable element, activate Skip to workspace and confirm focus reaches the main content. Relevant criteria include 2.1.1 and 2.4.1.
2. Open Report incident using only the keyboard. Verify the dialog name, focus order, Escape dismissal and return focus. Check 2.4.3, 2.4.7 and 4.1.2.
3. Leave a required field empty, submit, correct it, and confirm that the error and successful result are announced in context. Check 3.3.1, 3.3.2 and 4.1.3.
4. At narrow width and high zoom, scroll the table and verify controls remain reachable. Check 1.4.10. Review color contrast and verify status information with colors disabled (1.4.1 and 1.4.3).
