# Changelog

## 1.1.0 — 2026-11-28

### Added
- `GET /services` now supports `search` (case-insensitive keyword match on title, description and area) and `sort` (`newest`, `price-low`, `price-high`) query parameters. Filtered results are reflected in `totalCount` and pagination.
- `PATCH /bookings/:id` endpoint to update a booking's status (`pending`, `accepted`, `in-progress`, `completed`, `cancelled`). Returns 400 for an invalid status and 404 when the booking does not exist.
- New bookings created with `POST /bookings` now default to status `pending` when no status is provided.

## 1.0.0 — 2024-12-20
- Initial release: services, bookings, users, messages and subscribers endpoints with MongoDB.
