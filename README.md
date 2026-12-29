# GetItDone

## Description
***GetItDone** is a simple and efficient service-sharing web application designed to connect users with various services. The platform allows users to post, update, and delete their services, interact with other users by asking questions, view detailed information about available services, and book services that meet their needs. Additionally, users can keep track of the status of 
their booked services and stay updated with real-time changes.


## Features
- **Post Services**: Users can add their services for others to browse.
- **Update and Delete**: Users can manage their services by updating details or removing them.
- **Comment and Ask Questions**: Engage with service providers by asking questions and leaving comments.
- **View and Book Services**: Browse through available services and book the one that fits your needs.
- **Track Service Status**: Keep track of the progress or status of booked services.
- **Search and Sort Services**: Find services by keyword (title, description or area) and sort by newest first or by price.
- **Booking Status Updates**: Move a booking through pending, accepted, in-progress, completed or cancelled.
- **Service Categories**: Starting with Home Maintenance, including plumbing, electrical work, and handyman services.

## Category
### Home Maintenance Services
Initially focused on home maintenance, GetItDone offers services such as:
- **Plumbing**: Get expert plumbers for home installations and repairs.
- **Electrical Work**: Professional electricians to handle wiring, lighting, and other electrical tasks.
- **Handyman Services**: General handyman services for repairs, installations, and home improvement.

## Installation
To run **GetItDone** locally, follow these steps:

1. Clone the repository:
   ```bash
   git clone https://github.com/kaziMuntasirRahman/get-it-done-server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with `DB_USER`, `DB_PASS` and `PORT`.
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### Services
- `GET /health` — Health check, returns `{ status: 'ok', service: 'get-it-done-server' }`.
- `GET /services` — List services. Supports pagination (`limit`, `page`), keyword search (`search`, matches title, description and area, case-insensitive), exact area filter (`area`), maximum price filter (`maxPrice`) and sorting (`sort=newest` (default), `price-low`, `price-high`).
  - Example: `GET /services?search=plumbing&sort=price-low&limit=10&page=1`
- `GET /services/:id` — Get a single service. Returns 400 for an invalid id and 404 when the service does not exist.
- `POST /services` — Add a service.
- `PATCH /services?id=&email=` — Update a service (provider only).
- `DELETE /services?id=&email=` — Delete a service (provider only).
- `GET /user/services?email=` — List all services posted by a user.

### Bookings
- `POST /bookings` — Book a service. New bookings start with status `pending`.
- `GET /bookings/:email` — List bookings made by a user. Supports `?status=` filter (`pending`, `accepted`, `in-progress`, `completed`, `cancelled`); an invalid status returns 400.
- `GET /bookings/provider/:email` — List bookings received by a provider.
- `PATCH /bookings/:id` — Update a booking status. Body: `{ "status": "pending" | "accepted" | "in-progress" | "completed" | "cancelled" }`.
- `DELETE /bookings/:id?id=&email=` — Delete a booking.

### Users, Messages and Subscribers
- `POST /user`, `GET /users/:email`, `PATCH /users` — Create, read and update user profiles.
- `POST /messages`, `GET /messages` — Contact messages.
- `POST /subscribers`, `GET /subscribers` — Newsletter subscribers.
