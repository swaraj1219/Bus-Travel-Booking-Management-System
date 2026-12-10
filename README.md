
# Bus Travel Booking Management System

## 1. Project Overview

The Bus Travel Booking Management System is a web-based application developed using Java and Spring Boot. It helps users manage bus bookings and travel-related information through an organized booking platform.

The system provides features for searching buses, selecting seats, managing bookings, viewing payments, comparing fares, and accessing booking reports.

## 2. Key Features

- Bus Search
- Bus Booking Management
- Seat Selection
- Booking Details Management
- Payment Management
- Dashboard
- Fare Comparison
- Coupons and Offers
- Booking Reports
- All Bookings View

## 3. Technologies Used

### Backend
- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Maven

### Database
- MySQL

### Tools
- Eclipse IDE
- Visual Studio Code
- Git and GitHub
- Postman
- MySQL Workbench

## 4. Project Structure

```text

BusTravelBookingSystem/
│
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/example/busbooking/
│   │   │       │
│   │   │       ├── controller/
│   │   │       │   ├── AuthController.java
│   │   │       │   ├── BusController.java
│   │   │       │   ├── BookingController.java
│   │   │       │   ├── SeatController.java
│   │   │       │   └── CouponController.java
│   │   │       │
│   │   │       ├── dto/
│   │   │       │   ├── LoginRequest.java
│   │   │       │   ├── RegisterRequest.java
│   │   │       │   ├── BookingRequest.java
│   │   │       │   └── BookingResponse.java
│   │   │       │
│   │   │       ├── entity/
│   │   │       │   ├── User.java
│   │   │       │   ├── Bus.java
│   │   │       │   ├── Seat.java
│   │   │       │   ├── Booking.java
│   │   │       │   └── Coupon.java
│   │   │       │
│   │   │       ├── repository/
│   │   │       │   ├── UserRepository.java
│   │   │       │   ├── BusRepository.java
│   │   │       │   ├── SeatRepository.java
│   │   │       │   ├── BookingRepository.java
│   │   │       │   └── CouponRepository.java
│   │   │       │
│   │   │       ├── service/
│   │   │       │   ├── AuthService.java
│   │   │       │   ├── AuthServiceImpl.java
│   │   │       │   ├── BusService.java
│   │   │       │   ├── BusServiceImpl.java
│   │   │       │   ├── BookingService.java
│   │   │       │   ├── BookingServiceImpl.java
│   │   │       │   └── SeatService.java
│   │   │       │
│   │   │       └── BusBookingApplication.java
│   │   │
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/
│   │       │   │   └── style.css
│   │       │   │
│   │       │   ├── js/
│   │       │   │   └── app.js
│   │       │   │
│   │       │   └── index.html
│   │       │
│   │       └── application.properties
│   │
│   └── test/
│
├── database/
│   └── bus_booking_db.sql
│
├── screenshots/
│
├── pom.xml
├── mvnw
├── mvnw.cmd
├── .gitignore
└── README.md

```

## 5. Database Setup

1. Install MySQL Server.
2. Open MySQL Workbench.
3. Create a database:

```sql
CREATE DATABASE bus_booking_db;
```

4. Configure the database connection in application.properties.
5. Set your database username and password.
6. Keep database passwords in environment variables instead of uploading sensitive credentials.

## 6. How to Run the Project

1. Install Java 17.
2. Install Eclipse IDE.
3. Clone the GitHub repository.
4. Open the `bus-travel-booking` folder as a Maven project.
5. Configure the MySQL database.
6. Configure the database credentials.
7. Update Maven dependencies.
8. Run the Spring Boot application.
9. Open the application in your browser.

## 7. Core Modules

- Bus Search Module
- Booking Management Module
- Seat Selection Module
- Payment Module
- Fare Comparison Module
- Coupons and Offers Module
- Dashboard and Reports Module

## 8. Screenshots

Home page:


<img width="1916" height="927" alt="ss1" src="https://github.com/user-attachments/assets/9c84140a-0008-4832-a855-7ffc735cf71f" />


<img width="1897" height="912" alt="ss2" src="https://github.com/user-attachments/assets/9763a766-1ff8-4240-a087-1a6f81b2f197" />


<img width="1890" height="916" alt="ss3" src="https://github.com/user-attachments/assets/ae6763e8-5ed3-451a-8f42-35569ff2ac9e" />



<img width="1872" height="897" alt="ss4" src="https://github.com/user-attachments/assets/7576f593-aefd-4285-b82d-625727f0c4f2" />



<img width="1902" height="907" alt="ss5" src="https://github.com/user-attachments/assets/6d5b4ed9-3fb3-438d-a589-53a016a38f17" />


## 9. Live Demo

[Click here to visit the Bus Travel Booking Management System](https://bus-booking-system-tztr.onrender.com/)

## 10. Author Details

**Name:** Swaraj Kangralkar

**USN:** 4AL25CS405.
