# Copilot Instructions

Generate code that is **clean, testable, maintainable, minimal, and efficient**, with **accurate documentation**. Follow the conventions of the language and framework already used in this repository. If a rule here conflicts with an established project convention, follow the project.

## Core Principles

1. **Minimal**: Write the least code that fully solves the problem. Don't add features, abstractions, or configuration that weren't requested (YAGNI).
2. **Readable first**: Code is read far more often than written. Prefer clear over clever.
3. **Simple design**: Favor small, single-purpose functions and modules (SRP). Avoid duplication (DRY), but don't abstract until a pattern repeats at least three times.
4. **Explicit over implicit**: Make dependencies, inputs, outputs, and side effects obvious.
5. **Correct before fast**: Optimize only where there's a measured or obvious bottleneck, and keep the optimization readable.

## Code Style

- Use descriptive, intention-revealing names. No single-letter names outside tiny loops or lambdas; avoid unexplained abbreviations.
- Keep functions short (aim for under ~30 lines) with a single level of abstraction and low nesting. Use early returns and guard clauses instead of deep `if/else`.
- Limit function parameters (aim for 3 or fewer); group related values into a typed object.
- No magic numbers or strings. Extract named constants or enums.
- Prefer immutability, pure functions, and composition over inheritance.
- Use the language's modern features and idioms (e.g., type hints, `async/await`, optional chaining, pattern matching, dataclasses/records) where supported by the project's target version.
- Always use static typing where the language supports it. Avoid `any`/untyped escape hatches.
- Remove dead code, unused imports, and commented-out code. Never leave debug statements behind.
- Don't over-comment obvious code. Comments explain **why**, not **what**.

## Architecture & Maintainability

- Separate concerns: keep I/O, business logic, and presentation in distinct layers.
- Depend on abstractions at boundaries (interfaces, protocols) and inject dependencies rather than hard-coding them or relying on globals/singletons.
- Keep modules cohesive and loosely coupled. Avoid circular dependencies.
- Prefer well-maintained standard library and existing project dependencies before adding new packages. Justify any new dependency.
- Make changes small and focused. Don't refactor unrelated code in the same change.

## Error Handling

- Fail fast and validate inputs at system boundaries.
- Use specific, typed errors/exceptions. Never swallow errors silently or use bare `catch`/`except`.
- Error messages must be actionable and must not leak secrets or sensitive data.
- Clean up resources deterministically (context managers, `try/finally`, `using`, `defer`).

## Testing

- Write code to be testable: pure functions, injected dependencies, no hidden global state, no reliance on time/randomness without injection.
- For every new feature or bug fix, include or update tests. Reproduce a bug with a failing test first when possible.
- Follow **Arrange–Act–Assert** (or Given–When–Then). One behavior per test.
- Name tests by behavior: `should_return_error_when_input_is_empty`, not `test1`.
- Cover the happy path, edge cases, boundary values, and failure modes.
- Tests must be fast, deterministic, and independent. Mock only external boundaries (network, DB, filesystem, clock), not the code under test.
- Use the project's existing test framework and fixtures. Don't introduce a new one.
- Prefer testing behavior and public interfaces over implementation details.

## Performance & Optimization

- Choose appropriate data structures and algorithms; be aware of time and space complexity.
- Avoid premature optimization, but never write obviously wasteful code (N+1 queries, repeated work in loops, unbounded memory growth, blocking calls in async code).
- Prefer lazy evaluation, streaming, pagination, and batching for large data.
- Cache only when justified, with a clear invalidation strategy.
- When optimizing, note the reason in a brief comment and keep the simple version's behavior identical.

## Security

- Never hard-code secrets, tokens, or credentials. Use environment variables or a secrets manager.
- Validate and sanitize all external input. Use parameterized queries; never build SQL, shell commands, or HTML through string concatenation.
- Apply the principle of least privilege. Avoid logging sensitive data.
- Prefer secure defaults and keep dependencies up to date.

## Documentation Standards

Accurate documentation is a first-class deliverable. Documentation must match the code exactly; **update docs in the same change as the code**.

### Code Documentation

- Document every public module, class, function, and type using the language's standard format (JSDoc/TSDoc, Python docstrings in Google or NumPy style, Javadoc, Rustdoc, GoDoc, XML docs, etc.).
- Each doc comment should state: **purpose**, **parameters**, **return value**, **raised errors/exceptions**, and **side effects**. Include a short usage example for non-trivial APIs.
- Describe behavior and contracts (preconditions, postconditions, invariants), not implementation details.
- Don't restate the signature in prose. Never write documentation that is vague, outdated, or speculative. If unsure about behavior, read the code instead of guessing.
- Use `TODO(owner): description` with context for known gaps. Link an issue where possible.

### Project Documentation

- Keep `README.md` current: what the project does, prerequisites, install, configuration, usage, testing, and contribution steps. All commands must be copy-paste runnable.
- Record significant design decisions in Architecture Decision Records (`docs/adr/NNNN-title.md`) with context, decision, and consequences.
- Maintain a `CHANGELOG.md` following [Keep a Changelog](https://keepachangelog.com) and [Semantic Versioning](https://semver.org).
- Document environment variables, configuration options, and public API endpoints (prefer OpenAPI for HTTP APIs).
- Use Markdown with clear headings, short paragraphs, fenced code blocks with language tags, and consistent terminology.

### Writing Style

- Be concise, precise, and written in the active voice and present tense.
- Define acronyms on first use. Avoid jargon without explanation.
- Examples in documentation must be correct and runnable.

## Git Safety (Strict)

**Never commit, push, merge, rebase, tag, or alter git history. Version control actions are performed by a human only.**

- Do not run `git commit`, `git push`, `git merge`, `git rebase`, `git reset`, `git tag`, `git stash`, or any other command that writes to the repository's history or remotes, even if asked to "finish up" or "ship it".
- Do not create branches, open pull requests, or modify CI/CD, branch protection, or repository settings.
- Read-only commands (`git status`, `git diff`, `git log`, `git blame`) are fine when needed for context.
- Leave all changes uncommitted in the working tree so a human can review the diff first.
- When work is complete, **suggest** a Conventional Commit message in the reply instead of committing. The human decides whether and how to commit.
- If a task seems to require a git write operation, stop and ask for explicit confirmation from the user.

## Git & Review Hygiene

- Suggested commit messages (never executed by Copilot) should use [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `perf:`, `chore:`.
- Keep commits and pull requests small and focused, with a description that explains the **why**.
- Code must pass linting, formatting, type checks, and tests before it is considered complete.
- Follow the project's configured formatter and linter (e.g., Prettier, ESLint, Ruff, Black, gofmt, rustfmt). Don't fight their output.

## How Copilot Should Respond

- Match existing project patterns, naming, and structure before introducing new ones.
- Prefer the simplest solution that meets the requirements; mention trade-offs briefly when relevant.
- When generating code, include the related tests and documentation updates.
- If a request is ambiguous or a requirement is missing, state your assumptions or ask a clarifying question rather than guessing.
- Don't invent APIs, libraries, or functions. If you're unsure something exists, say so.
- When refactoring, preserve behavior and keep existing tests passing.

## Definition of Done

- [ ] Code is minimal, readable, and follows project conventions
- [ ] Types, linting, and formatting pass
- [ ] Tests added or updated and passing (including edge cases)
- [ ] Public APIs documented; README/CHANGELOG/ADR updated if affected
- [ ] No secrets, dead code, debug output, or unused dependencies
- [ ] Changes left uncommitted for human review, with a suggested commit message provided
- [ ] Error handling and security considerations addressed

_Utilize the following libraries and frameworks that are already included in the project. Do not add new dependencies without explicit approval._

If context is unclear, search the context in the readme in root folder, or ask for clarification. If you are unsure about a requirement, ask for clarification instead of guessing.

### Workspace Custom Instructions

## Frontend

- separate the ui and the logic, use hooks for state management and side effects
- use nice and consistent styling, follow the existing design system
- use mocks for api calls and data fetching, do not make real network requests
- use axios for api calls, and handle errors gracefully
- use react native paper library for ui components, and follow the existing theme
- use nativecss library for styling, and follow the existing conventions
