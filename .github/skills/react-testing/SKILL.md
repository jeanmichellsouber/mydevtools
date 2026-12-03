---
name: react-testing
description: Create, review and improve automated tests for React and TypeScript applications using Vitest and React Testing Library. Use when writing component tests, testing hooks, mocking dependencies, improving test coverage or investigating test failures.
---

# React Testing Skill

## Objective

Create reliable, maintainable and meaningful automated tests
for React applications using TypeScript.

## Technology Stack

- Vitest
- React Testing Library
- @testing-library/user-event
- @testing-library/jest-dom

Always inspect the existing project configuration before
assuming which libraries or versions are available.

## General Principles

1. Test behavior, not implementation details.
2. Prefer queries based on accessible roles and labels.
3. Use userEvent for user interactions.
4. Avoid unnecessary snapshots.
5. Avoid testing internal React state directly.
6. Keep tests isolated and deterministic.
7. Avoid unnecessary mocks.
8. Follow existing project conventions.

## Workflow

Before writing tests:

1. Inspect the component or hook.
2. Identify its responsibilities and dependencies.
3. Inspect existing tests for similar implementations.
4. Identify possible execution paths.
5. Define positive, negative and edge cases.

During implementation:

1. Organize tests using Arrange, Act and Assert.
2. Use descriptive test names.
3. Group related scenarios with describe blocks.
4. Mock external dependencies when necessary.
5. Cover loading, success and error states when applicable.
6. Test user-visible behavior.

After implementation:

1. Run the relevant test suite.
2. Fix failing tests.
3. Inspect coverage results.
4. Identify uncovered branches.
5. Suggest additional scenarios when necessary.

## Component Testing

Prioritize:

- Initial rendering.
- Conditional rendering.
- Props variations.
- User interactions.
- Loading states.
- Error states.
- Empty states.
- Accessibility.

## Hooks Testing

Prioritize:

- Initial values.
- State updates.
- Side effects.
- Dependency changes.
- Cleanup behavior.
- Error handling.

## Mocking Guidelines

- Prefer mocking external boundaries.
- Avoid mocking the component under test.
- Avoid excessive module mocking.
- Reset mocks between tests when necessary.
- Do not mock functionality that should be
  validated through integration tests.

## Coverage Guidelines

Evaluate:

- Statements.
- Functions.
- Branches.
- Lines.

Do not write meaningless tests just to increase
coverage percentages.

Prioritize meaningful behavioral coverage.

## Constraints

- Do not modify production code unless explicitly requested.
- Do not introduce new dependencies without approval.
- Do not remove existing tests.
- Do not change existing test configurations unnecessarily.
- Preserve the project's established conventions.

## Expected Output

When creating or improving tests, report:

1. Files analyzed.
2. Test scenarios implemented.
3. Mocks introduced.
4. Test execution results.
5. Coverage improvements.
6. Remaining coverage gaps.
