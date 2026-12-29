# Changelog

## 1.2.0 — 2026-12-29

### Added
- `GET /health` endpoint returning `{ status: 'ok', service: 'get-it-done-server' }`.
- `GET /services` now supports an exact `area` filter (case-insensitive) and a `maxPrice` filter, reflected in `totalCount` and pagination.
- `GET /bookings/:email` now supports a `?status=` filter; an invalid status returns 400.

### Fixed
- `GET /services/:id` now returns 400 for an invalid id and 404 when the service does not exist, instead of 500 / `null`.

## 1.1.0 — 2026-11-28

### Added
- `GET /services` now supports `search` (case-insensitive keyword match on title, description and area) and `sort` (`newest`, `price-low`, `price-high`) query parameters. Filtered results are reflected in `totalCount` and pagination.
- `PATCH /bookings/:id` endpoint to update a booking's status (`pending`, `accepted`, `in-progress`, `completed`, `cancelled`). Returns 400 for an invalid status and 404 when the booking does not exist.
- New bookings created with `POST /bookings` now default to status `pending` when no status is provided.

## 1.0.0 — 2024-12-20
- Initial release: services, bookings, users, messages and subscribers endpoints with MongoDB.
