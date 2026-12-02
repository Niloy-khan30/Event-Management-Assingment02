# Event Management API

A REST API for user authentication, event management, and ticket bookings. It is built with Node.js, TypeScript, Express, and PostgreSQL.

## Features

- Register and log in as an attendee or organizer.
- Create, list, view, update, and delete events.
- Book tickets and view or cancel your bookings.
- Store event and booking data in PostgreSQL.

## Requirements

- Node.js and npm
- A PostgreSQL database

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```dotenv
   PORT=5000
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
   ACCESS_TOKEN_SECRET=replace-with-a-long-random-secret
   REFRESH_TOKEN_SECRET=replace-with-another-long-random-secret
   ```

   Use your own PostgreSQL connection string and keep `.env` out of source control.

3. Start the development server:

   ```bash
   npm run dev
   ```

   The API is available at `http://localhost:5000` when `PORT=5000`. On startup, the application attempts to create the `users`, `events`, and `bookings` tables if they do not already exist.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP port. The example uses `5000`. |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by `pg`. |
| `ACCESS_TOKEN_SECRET` | Yes | Secret used to sign and verify access tokens. |
| `REFRESH_TOKEN_SECRET` | Yes | Secret used to sign refresh tokens. |

Use distinct, unpredictable values for both token secrets. The current login endpoint returns the access token; although a refresh token is generated, the endpoint does not currently return it or set it in a cookie.

## API

### Live deployment

- API directory: [https://eventhive-api-two.vercel.app/](https://eventhive-api-two.vercel.app/)
- API base path: `https://eventhive-api-two.vercel.app/api/v1`

### Interview video

[interview video link](https://drive.google.com/file/d/1KKMI_B9WRKCAj3ADh1zq-a1VMjQENQSj/view?usp=sharing)

### Base URL and request format

The API base path is:

```text
http://localhost:5000/api/v1
```

Send JSON request bodies with `Content-Type: application/json`.

Protected endpoints require an access token in the `Authorization` header:

```http
Authorization: <access-token>
```

The current middleware passes the header value directly to JWT verification, so send the raw token without a `Bearer ` prefix.

Most responses use this shape:

```json
{
  "success": true,
  "message": "Description",
  "data": {}
}
```

### API directory

`GET /`

Returns `200 OK` with a directory message and author name.

### Endpoint summary

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | API directory message |
| `POST` | `/api/v1/auth/signup` | Public | Register a user |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive an access token |
| `POST` | `/api/v1/events` | Organizer | Create an event |
| `GET` | `/api/v1/events` | Public | List events |
| `GET` | `/api/v1/events/:id` | Public | Get an event |
| `PUT` | `/api/v1/events/:id` | Organizer | Update an event |
| `DELETE` | `/api/v1/events/:id` | Organizer | Delete an event |
| `POST` | `/api/v1/bookings` | Organizer or attendee | Book event tickets |
| `GET` | `/api/v1/bookings` | Organizer or attendee | List the signed-in user's bookings |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Organizer or attendee | Cancel a booking |

## Authentication

### Register

`POST /api/v1/auth/signup`

Request:

```json
{
  "name": "Alex Example",
  "email": "alex@example.com",
  "password": "choose-a-strong-password",
  "role": "attendee"
}
```

`role` is optional; the database defaults it to `attendee`. Use `organizer` to create an organizer account.

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Alex Example",
    "email": "alex@example.com",
    "role": "attendee"
  }
}
```

### Log in

`POST /api/v1/auth/login`

Request:

```json
{
  "email": "alex@example.com",
  "password": "choose-a-strong-password"
}
```

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<access-token>",
    "user": {
      "id": 1,
      "name": "Alex Example",
      "email": "alex@example.com",
      "role": "attendee"
    }
  }
}
```

The access token expires after one hour.

## Events

### Create an event

`POST /api/v1/events` — organizer only.

Request:

```json
{
  "title": "TypeScript Workshop",
  "description": "A practical TypeScript workshop.",
  "category": "technology",
  "date": "2027-06-15T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 40,
  "price": 25.00
}
```

All fields are required. `total_seats` must be greater than zero and `price` cannot be negative.

Success response: `201 Created`, with the created event in `data`.

### List events

`GET /api/v1/events`

Returns `200 OK` with an array of event records in `data`.

### Get one event

`GET /api/v1/events/:id`

Returns `200 OK` with the event and organizer details in `data`.

### Update an event

`PUT /api/v1/events/:id` — organizer only.

Send one or more event fields in the JSON body. An empty body returns `400 Bad Request`.

Success response: `200 OK`, with the updated event in `data`.

### Delete an event

`DELETE /api/v1/events/:id` — organizer only.

- `200 OK` with `"data": null` when deleted.
- `400 Bad Request` if the event has confirmed bookings.
- `404 Not Found` if no event with that ID exists.

## Bookings

### Book tickets

`POST /api/v1/bookings` — organizer or attendee.

Request:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Success response: `201 Created`, with the booking record in `data`. The booking total is calculated from the event price and ticket count.

Expected errors include:

- `400 Bad Request` for a past event or insufficient seats.
- `403 Forbidden` if an organizer tries to book their own event.
- `404 Not Found` if the event does not exist.

### List my bookings

`GET /api/v1/bookings` — organizer or attendee.

Returns `200 OK` with the signed-in user's bookings. Each result includes booking details and an `event` object containing its ID, title, date, and location.

### Cancel a booking

`PATCH /api/v1/bookings/:id/cancel` — organizer or attendee.

Cancels the signed-in user's booking and restores the booked seats to the event.

Success response: `200 OK`, with the updated booking in `data`.

Expected errors include `403 Forbidden` if the booking belongs to another user or is already cancelled, `404 Not Found` if the booking does not exist, and `400 Bad Request` if the event has already passed.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run the API with `tsx` watch mode. |

The `npm test` script is currently a placeholder and does not run a test suite.