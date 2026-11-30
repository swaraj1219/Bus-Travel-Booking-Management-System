# Bus Travel Booking Management System

A Maven / Spring Boot application for the Bus Travel Booking Management System, using Java 17, Spring Data JPA, MySQL, HTML5, Bootstrap 5 and Vanilla JavaScript.

## Project requirements implemented

Based on the Bus Travel Booking Management System section (Project 8) in the supplied mini-project specification:
- Booking fields: Booking ID, Passenger Name, Bus Number, Source, Destination, Travel Date, Seat Number and Ticket Fare.
- CRUD: list, get by ID, create, update and delete/cancel.
- Reports: route (source + dest), travel date and passenger name.
- Validation: source and destination must differ; seat number 1–50; travel date today or future; prevent duplicate seat for the same bus and date.
- Frontend served by Spring Boot from `src/main/resources/static/`.

## Before running

1. Make sure MySQL Server is running.
2. Make sure database `bus_booking_db` exists. If not, run this once in MySQL Workbench:
   `CREATE DATABASE bus_booking_db;`
3. Open `src/main/resources/application.properties`.
4. Set `spring.datasource.password` to your own existing local MySQL password, or configure the `DB_PASSWORD` environment variable. Never share your password.
5. Keep the database username as `root` if that is the account you use.

Hibernate is configured with `ddl-auto=update`, so the `bus_bookings` table is created/updated automatically when the application starts.

## Import into Eclipse

1. Extract `bus-travel-booking.zip` to a normal folder (do not try to import while it is still zipped).
2. Open Eclipse.
3. Select **File > Import... > Maven > Existing Maven Projects**.
4. Browse to the extracted `bus-travel-booking` folder.
5. Ensure the `pom.xml` project is selected and click **Finish**.
6. Wait for Maven dependencies to download. Internet access may be needed the first time.
7. Open `src/main/resources/application.properties` and add your local MySQL password.
8. Right-click `BusTravelBookingApplication.java` > **Run As > Java Application**.
9. Open `http://localhost:8080/`.

## REST API

Base URL: `/api/v1/bus-bookings`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/bus-bookings` | List all bookings |
| GET | `/api/v1/bus-bookings/{id}` | Get one booking |
| POST | `/api/v1/bus-bookings` | Create booking (201 Created) |
| PUT | `/api/v1/bus-bookings/{id}` | Update booking |
| DELETE | `/api/v1/bus-bookings/{id}` | Cancel/delete booking (204 No Content) |
| GET | `/api/v1/bus-bookings/reports/route?source=...&dest=...` | Route report |
| GET | `/api/v1/bus-bookings/reports/date?travelDate=YYYY-MM-DD` | Travel-date report |
| GET | `/api/v1/bus-bookings/reports/passenger?passengerName=...` | Passenger report |

## Example create request

```json
{
  "passengerName": "Asha Patil",
  "busNumber": "KA-19-1234",
  "source": "Mangaluru",
  "destination": "Bengaluru",
  "travelDate": "2026-12-15",
  "seatNumber": 12,
  "ticketFare": 650.00
}
```

## Important notes

- The ZIP contains source code and configuration, not your private MySQL password or a copy of your local database.
- The application uses your existing database name `bus_booking_db`.
- Bootstrap is loaded from its public CDN, so the browser needs internet access to load Bootstrap styling.
- This is a starter implementation aligned to the supplied project specification. After import, run it and test the form/API; if your Eclipse/Maven setup reports a dependency or version error, share the error screenshot and we will fix it step by step.
