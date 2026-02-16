# Contributing to Student Attendance Management System

Thank you for considering contributing! Here's how you can help.

## Getting Started

1. **Fork** the repository
2. **Clone** your fork:
   ```bash
   git clone <your-fork-url>
   cd attendance-system
   ```
3. **Install** dependencies:
   ```bash
   npm install
   ```
4. **Set up** environment:
   ```bash
   cp .env.example .env
   # Edit .env with your local config
   ```
5. **Start** the dev server:
   ```bash
   npm run dev
   ```

## Development Guidelines

### Code Style

- Use **ES2020+** features (optional chaining, nullish coalescing, etc.)
- Follow existing patterns in the codebase
- Use `asyncHandler` for all route handlers
- Throw `ApiError` instances instead of generic errors

### Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add QR code rotation endpoint
fix: correct geofence radius calculation
docs: update API reference for reports
refactor: extract attendance validation rules
```

### Project Structure

- `src/controllers/` — Business logic
- `src/middleware/` — Express middleware
- `src/models/` — Mongoose schemas
- `src/routes/` — Route definitions
- `src/validators/` — Request validation
- `src/utils/` — Shared utilities
- `src/constants/` — Application constants
- `src/config/` — Configuration files

### Adding a New Endpoint

1. Add the **validator** in `src/validators/`
2. Add the **controller** logic in `src/controllers/`
3. Add the **route** in `src/routes/`
4. Update `README.md` API reference

## Reporting Issues

Open an issue with:
- Steps to reproduce
- Expected vs actual behavior
- Node.js version and OS

## License

By contributing, you agree that your contributions will be licensed under the ISC License.
