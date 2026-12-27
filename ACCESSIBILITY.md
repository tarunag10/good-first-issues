# Accessibility Statement

This project aims to meet WCAG 2.2 AA. The page is static and browser-only.

## Implemented

- Semantic landmarks (`header`, `nav`, `main`, sections with accessible names).
- Skip link to the `#main` focus target at the top of the page.
- Visible 3px focus outline on links, buttons, inputs, selects, and textareas.
- Labelled controls: file list textarea, search field, category and status filters.
- Status live regions for filter counts, copy/save feedback, and saved examples.
- Decorative product preview exposed as `role="img"` with a text alternative.
- Keyboard-operable controls with native buttons and selects; no custom widgets.
- Responsive layout from 320px upward; the primary nav stays visible at narrow widths.
- `prefers-reduced-motion` respected for smooth scrolling.
- Long file names wrap inside cards and previews.

## Known limitations

- Automated checks are a static smoke check (`npm run build`) plus jsdom tests; no axe run or real screen-reader pass runs in CI.
- Clipboard and download behaviour depends on browser permission; failures fall back to a selected text box.
- The filter form submits via JavaScript; with JavaScript disabled, only the default page content is shown.

## Reporting

File an issue labelled `accessibility` with the browser, viewport, keyboard or screen-reader steps, and expected behaviour.
