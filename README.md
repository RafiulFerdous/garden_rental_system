# Garden Space Rental System

`Garden Space Rental System` is an Express + Prisma + PostgreSQL backend for an urban farming platform. It supports role-based access control, farm space rentals, produce management, produce purchasing, customer plant tracking, a community forum, a customer marketplace, and admin moderation workflows.

## Tech Stack

- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- Zod for request validation
- JWT for authentication
- `pg` + Prisma adapter for PostgreSQL connectivity

## Core Roles

### Admin

- Manages vendors and customers
- Reviews and updates vendor certifications
- Oversees platform activity through protected admin APIs
- Can manage vendor-owned resources such as produce and rental spaces

### Vendor

- Manages rental spaces
- Manages produce listings
- Tracks harvests
- Views bookings and orders related to their farm assets

### Customer

- Registers and logs in
- Books rental spaces
- Tracks plants in rented spaces
- Purchases vendor produce
- Creates and manages community forum posts
- Buys and sells seeds, tools, and produce in the marketplace

## Project Structure

```text
.
├── lib/
│   └── prisma.js
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── src/
│   ├── app.js
│   ├── config/
│   ├── constants/
│   ├── middleware/
│   ├── modules/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── community-forum/
│   │   ├── marketplace/
│   │   ├── plant-tracking/
│   │   ├── produce/
│   │   ├── produce-order/
│   │   ├── rental-booking/
│   │   ├── rental-space/
│   │   └── user/
│   ├── routes/
│   └── utils/
├── server.js
└── package.json
```

## Architecture

The codebase follows a modular structure:

- `routes`: HTTP route wiring
- `controller`: request/response orchestration
- `service`: business rules and Prisma database operations
- `validation`: Zod request schemas
- `middleware`: auth, validation, rate limiting, error handling
- `constants`: shared enums and fixed values
- `utils`: response helpers, JWT helpers, pagination helpers, async wrappers

This keeps route concerns, business rules, and validation isolated and easier to scale.

## Authentication and Authorization

Authentication uses JWT bearer tokens.

Auth endpoints:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

Registration rules:

- Public registration allows `CUSTOMER` and `VENDOR`
- `ADMIN` registration requires `ADMIN_REGISTRATION_KEY`
- Vendor registration creates a `VendorProfile`

Role protection is enforced with middleware:

- `protect`: validates JWT and loads current user
- `authorize`: restricts route access to specific roles

## Main Modules

### 1. Rental Space Management

Protected for `ADMIN` and `VENDOR`.

Features:

- CRUD for rental spaces
- Vendor ownership enforcement
- Public location-based search
- Pagination and price filtering

Key routes:

- `GET /api/v1/rental-spaces/search`
- `GET /api/v1/rental-spaces/public/:id`
- `GET /api/v1/rental-spaces`
- `POST /api/v1/rental-spaces`
- `PATCH /api/v1/rental-spaces/:id`
- `DELETE /api/v1/rental-spaces/:id`

### 2. Rental Booking System

Customer books a farm space. Admin, vendor, and customer can view bookings based on access scope.

Features:

- Customer booking creation
- Overlapping booking prevention
- Paginated booking listing
- Booking status updates

Key routes:

- `GET /api/v1/rental-bookings`
- `GET /api/v1/rental-bookings/:id`
- `POST /api/v1/rental-bookings`
- `PATCH /api/v1/rental-bookings/:id/status`

### 3. Produce Management

Protected for `ADMIN` and `VENDOR`.

Features:

- CRUD for produce
- Public search and paginated browsing
- Vendor ownership enforcement
- Harvest tracking with stock increase

Key routes:

- `GET /api/v1/produces/search`
- `GET /api/v1/produces/public/:id`
- `GET /api/v1/produces`
- `POST /api/v1/produces`
- `PATCH /api/v1/produces/:id`
- `DELETE /api/v1/produces/:id`
- `GET /api/v1/produces/:id/harvests`
- `POST /api/v1/produces/:id/harvests`

### 4. Produce Purchase Flow

Customer can purchase vendor produce.

Features:

- Customer purchase
- Quantity decrement on order
- Quantity restore on cancellation
- Buyer/vendor/admin scoped order access

Key routes:

- `GET /api/v1/produce-orders`
- `GET /api/v1/produce-orders/:id`
- `POST /api/v1/produce-orders`
- `PATCH /api/v1/produce-orders/:id/status`

### 5. Community Forum

Community space for gardening tips, urban farming techniques, and eco-friendly practices.

Rules:

- Reading is open
- Only `CUSTOMER` can create, update, and delete posts
- Customers can only modify their own posts

Features:

- Post creation and editing
- Category filter
- Search
- Pagination

Key routes:

- `GET /api/v1/community-forum`
- `GET /api/v1/community-forum/:id`
- `POST /api/v1/community-forum`
- `PATCH /api/v1/community-forum/:id`
- `DELETE /api/v1/community-forum/:id`

### 6. Plant Tracking

Customer can track plants grown inside their rented farm space.

Features:

- Plant records linked to a customer’s rental booking
- Growth stage tracking
- Health tracking
- Harvest date tracking
- Tracking history logs over time

Rules:

- Only `CUSTOMER`
- Only for the customer’s own rental booking
- Cancelled bookings cannot be used for plant tracking

Key routes:

- `GET /api/v1/plant-tracking`
- `GET /api/v1/plant-tracking/:id`
- `POST /api/v1/plant-tracking`
- `PATCH /api/v1/plant-tracking/:id`
- `DELETE /api/v1/plant-tracking/:id`
- `GET /api/v1/plant-tracking/:id/logs`
- `POST /api/v1/plant-tracking/:id/logs`

### 7. Marketplace

Customer-to-customer marketplace for seeds, tools, and produce.

Features:

- Public listing browsing
- Customer listing creation
- Customer purchase flow
- Seller inventory reduction on purchase
- Transaction record creation
- Refund record creation on cancellation

Stored transactional data:

- marketplace listing
- marketplace order
- marketplace transaction
- buyer, seller, amount, payment status, payment method, reference, timestamps

Key routes:

- `GET /api/v1/marketplace/listings`
- `GET /api/v1/marketplace/listings/:id`
- `GET /api/v1/marketplace/my-listings`
- `POST /api/v1/marketplace/listings`
- `PATCH /api/v1/marketplace/listings/:id`
- `DELETE /api/v1/marketplace/listings/:id`
- `POST /api/v1/marketplace/listings/:id/purchase`
- `GET /api/v1/marketplace/orders`
- `GET /api/v1/marketplace/orders/:id`
- `PATCH /api/v1/marketplace/orders/:id/status`

### 8. Admin Management

Admin-only management area.

Features:

- Paginated vendor/customer listing
- User status update
- Vendor certification creation and approval workflow
- Certification status synchronization to `VendorProfile`

Key routes:

- `GET /api/v1/admin/users`
- `GET /api/v1/admin/users/:id`
- `PATCH /api/v1/admin/users/:id`
- `GET /api/v1/admin/certifications`
- `GET /api/v1/admin/certifications/:id`
- `POST /api/v1/admin/vendors/:vendorId/certifications`
- `PATCH /api/v1/admin/certifications/:id`

## Database Highlights

Important domain tables include:

- `User`
- `VendorProfile`
- `Produce`
- `Harvest`
- `RentalSpace`
- `RentalBooking`
- `Plant`
- `PlantTrackingLog`
- `Order`
- `CommunityPost`
- `SustainabilityCert`
- `MarketplaceListing`
- `MarketplaceOrder`
- `MarketplaceTransaction`

Every table includes:

- `createdAt`
- `updatedAt`

## Validation Strategy

Validation is implemented with Zod.

Each module defines its own request schema in a dedicated `*.validation.js` file. These schemas validate:

- request body
- params
- query

Validation middleware normalizes parsed values before they reach controllers or services.

## Standardized API Response Control

The API uses centralized response helpers from `src/utils/api-response.js`.

Success format:

```json
{
  "success": true,
  "message": "Request successful",
  "data": {},
  "meta": null
}
```

Error format:

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}
```

Response control strategy:

- all controllers return through shared helpers
- pagination metadata is returned consistently
- validation errors are normalized
- Prisma conflicts are translated into API-friendly responses
- app-specific errors use structured `AppError`

## Performance Strategy

Short note:

- Pagination is used across list-heavy modules to avoid loading large datasets at once
- Filtering is pushed down to Prisma queries instead of filtering in memory
- Access scoping is handled in database queries where possible
- Inventory and booking updates use Prisma transactions for consistency
- A Prisma singleton and shared PostgreSQL pool prevent duplicate connections
- Public search endpoints only fetch selected fields, not full object graphs
- `select` clauses are used heavily to avoid over-fetching
- Rate limiting is enabled on sensitive auth endpoints

## Rate Limiting

Sensitive auth routes are protected with `express-rate-limit`.

Currently limited:

- registration
- login

## Seeding

Seed script:

- `prisma/seed.js`

Seed command:

```bash
npm run seed
```

or:

```bash
npx prisma db seed
```

Seeded data includes:

- 1 admin
- 10 vendors
- 10 customers
- 100 produce items
- rental spaces and sustainability certifications

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Example required variables:

```env
DATABASE_URL="postgresql://garden:Garden%401234@localhost:5432/garden_rental_system"
JWT_SECRET="super-secret-change-this"
JWT_EXPIRES_IN="7d"
ADMIN_REGISTRATION_KEY="create-admin-once-and-change-this"
PORT=3001
```

### 3. Generate Prisma client

```bash
npx prisma generate
```

### 4. Run migrations

```bash
npx prisma migrate dev
```

### 5. Seed the database

```bash
npm run seed
```

### 6. Start the server

```bash
npm start
```

Development mode:

```bash
npm run dev
```

## Current Default Server Port

The server currently defaults to:

```text
3001
```

This was chosen earlier because port `3000` was already occupied in the local environment.

## Important Notes

- Prisma migrations still need to be run against a live PostgreSQL instance
- several new schema additions were made over time, so a fresh migration is recommended
- the seed script assumes the final schema exists in the database
- admin role changes between vendor and customer are intentionally blocked because that requires data migration

## Future Improvement Ideas

- comment/reply system in community forum
- image upload support for produce, plants, and marketplace listings
- websocket or SSE support for near-real-time plant tracking updates
- audit logs for admin actions
- payment gateway integration for marketplace and produce purchases
- automated inventory analytics and reporting
