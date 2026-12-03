# MyDevTools Project Instructions

## Project overview

MyDevTools is a browser-based React and TypeScript web application for developers. It provides reusable utilities and currently includes:

- **Copy Commands**: create groups of commands or strings, mark entries as links, copy entries to the clipboard, reorder groups, duplicate/edit/delete groups, and import/export JSON data.
- **Slug Generator**: convert text into a slug using a chosen separator, copy it to the clipboard, and keep a local history of recently used slugs.
- **Light/dark themes**: persisted in browser local storage and applied throughout the application.

The application is a frontend-only Vite project. Browser persistence is the primary data store; do not introduce a backend unless explicitly requested.

## Technology stack

- React 19 with TypeScript
- Vite 7
- React Router 7 with `HashRouter`
- Radix UI Themes and Radix primitives
- Styled Components
- Zustand with persistence middleware
- React Hook Form
- Zod and `@hookform/resolvers`
- React SortableJS for drag-and-drop
- React Toastify
- React Icons
- Vitest, React Testing Library, Jest DOM, and jsdom
- ESLint, Prettier, and TypeScript strict mode

Use packages already present before adding dependencies. The `@` alias resolves to `src/`.

## Commands

- `npm run dev` - start the Vite development server.
- `npm run build` - type/build production output.
- `npm run lint` - run ESLint across the project.
- `npm test -- --run` - run the complete Vitest suite once.
- `npm run test:ui` - open the Vitest UI.
- `npm run test:coverage` - run tests with coverage.
- `npm run create:component ComponentName` - scaffold a component folder.

After implementation, run the relevant tests and, for broader changes, run `npm run build` and `npm run lint`.

## Source layout

- `src/App.tsx`: application shell, navigation, routes, theme wrapper, and global toast container.
- `src/views/`: feature-level screens.
- `src/components/`: reusable UI components.
- `src/stores/`: Zustand stores.
- `src/utils/`: shared utility functions.
- `src/sass/`: global and theme styles.
- `src/test/setup.ts`: Vitest browser and Testing Library setup.
- `scripts/createComponent.js`: component scaffolding script.

## Routing

Routes are rendered using `HashRouter`:

- `/`: Copy Commands
- `/slug-generator`: Slug Generator
- `*`: Not Found

Keep routes, navigation labels, and icons consistent in `src/App.tsx`. Preserve hash routing when adding or changing routes.

## Component conventions

- Use functional components and TypeScript.
- Define props in a colocated `*.types.ts` file.
- Use styled-components for component-specific styles in `*.styles.ts`.
- Export components through each folder's `index.ts` barrel.
- Reuse existing components such as `BlankWrapper`, `Center`, `Dialog`, `CustomTooltip`, and `ManagementButton`.
- Prefer composition and focused components with a single responsibility.
- Avoid unnecessary effects and keep derived values calculated when possible.
- The standard scaffold is: `Component.tsx`, `Component.styles.ts`, `Component.types.ts`, and `index.ts`.

Use `npm run create:component ComponentName` when creating a new reusable component. Then adjust the scaffold to match project patterns and add tests.

## UI and styling conventions

- Use semantic HTML and accessible labels, roles, and keyboard interactions.
- Radix UI components and Radix Themes primitives should be integrated rather than replaced by custom equivalents.
- Use styled-components props only for theme and design decisions, not business logic.
- Use the existing global classes and variables, including `gradientFont1`, `smallerHeading`, `d-flex1`, `colorGreen1`, `colorRed1`, and `gradient1`, when appropriate.
- Respect both light and dark themes.
- Preserve the Manrope font and the application's green, cyan, gray, and red visual language.
- Do not introduce layout or styling that breaks the existing responsive behavior.

## State and persistence

- Use Zustand for application-wide state.
- Use React state and React Hook Form for screen- or form-local state.
- Use Zod for schema validation and React Hook Form for submitted forms.
- Persist browser state in local storage using clear, stable keys.

Current local storage keys include:

- `theme`: selected application theme.
- `commands`: command groups and their entries.
- `lastSlugs`: recently generated slugs.

Before changing a persisted structure, maintain backward compatibility or migrate existing data safely. Use guarded JSON parsing and validate imported or stored data before rendering it.

## Copy Commands feature

Maintain these behaviors unless a user explicitly requests a change:

- Command groups contain a unique ID, title, and list of entries.
- Entries contain `command`, optional `hint`, and `link` fields.
- Clicking a command/string copies it to the clipboard.
- Entries marked as links open in a new browser tab.
- Group titles are editable; group IDs remain stable during editing.
- Groups can be added, edited, duplicated, deleted individually or as a whole, and reordered.
- Data can be exported as JSON and imported by appending or replacing existing data.
- Import code must validate the JSON structure and report invalid files using a toast.
- Destructive operations should use confirmation dialogs.
- Successful management actions should provide non-blocking toast notifications.

## Slug Generator feature

- Generate slugs from user text with separators such as `-`, `_`, `/`, `—`, `.`, or `+`.
- Trim surrounding whitespace.
- Normalize and remove accent marks.
- Replace unsupported character runs with the selected separator.
- Remove separator characters from the beginning and end.
- Preserve the original capitalization; do not force lowercase text unless explicitly requested.
- Keep useful recent slugs and copy them with a single click.
- Disallow generation for empty or whitespace-only input.

## Utilities

- `generateSlug(text, separator)` generates URL-safe, accent-free slugs while preserving capitalization.
- `copyToClipboard(text)` writes text to `navigator.clipboard` and logs errors instead of throwing a separate UI error.
- `headerHeight` defines the shared header height.

When modifying utilities, preserve backward compatibility and add meaningful tests for accents, separators, whitespace, capitalization, empty input, and special characters.

## Forms and validation

- Use React Hook Form `Controller` when a control belongs to the shared form instance.
- Use Zod schemas for runtime and submit-time validation.
- Keep validation messages visible and associated with the relevant field.
- Disable actions that are invalid or unavailable, and preserve clear empty/loading/error states.
- Avoid mutations of arrays or objects from React state or local storage; create updated copies.

## Testing

- Use Vitest and React Testing Library under jsdom.
- Place component tests alongside components, using `*.test.tsx`.
- Prefer accessible queries: roles, labels, titles, and visible text.
- Test user-visible behavior, conditional rendering, props, interactions, and edge cases.
- Use `fireEvent` or `userEvent` for interactions.
- Mock external boundaries rather than the component under test.
- Reset mocks and persisted state between tests when state can leak.
- Avoid snapshots and implementation-detail assertions.
- For clipboard behavior, mock `navigator.clipboard`.
- For React Toastify, mock or isolate notification behavior when testing actions.
- For Zustand, reset relevant store state in `beforeEach` when required.
- For `ResizeObserver`, `matchMedia`, and pointer capture APIs needed by Radix in jsdom, use the existing setup in `src/test/setup.ts` or extend it centrally.

Run `npm test -- --run` after test or component changes.

## Code quality

- Write strict, explicit TypeScript types.
- Do not leave unused imports or variables.
- Follow existing semicolon and single-quote formatting.
- Keep JSX readable and format nested components consistently.
- Favor descriptive names over abbreviations.
- Preserve existing public component APIs unless intentionally changing them.
- Handle malformed local storage, invalid imports, and clipboard failures safely.
- Do not add comments that merely describe obvious code.

## Implementation workflow

1. Inspect the relevant view, component, store, type, utility, and tests before changing code.
2. Identify existing patterns and reusable components.
3. Implement the smallest coherent change.
4. Add or update unit tests for meaningful behavior and edge cases.
5. Run tests, linting, and a production build when relevant.
6. Summarily report modified files, behavior changes, and validation results.
