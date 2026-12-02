# Student Assignment & Deadline Management System

## Project Information

Student Name: Yogitha Chava  
Course: CSCI 5801 - Software Engineering  
Project Type: Individual Project  
Category: Interactive Transaction-Based Application

## Project Overview

The Student Assignment and Deadline Management System helps students organize their assignments, manage deadlines, track academic progress, and plan their study time.

The initial project focused on assignment management and deadline tracking. Based on the feedback received during the project presentation, the Smart Study Planner was introduced in Assignment 3 to make the system more functional than a regular dashboard.

## Main Features

### 1. Student Registration and Login
- Register using an email address and password.
- Log in to access the student account.
- Reject duplicate registrations and incorrect passwords.

### 2. Course Management
- Add and view courses.
- Organize assignments under their respective courses.
- Maintain separate course records for each student.

### 3. Assignment Management
- Create assignments with titles and due dates.
- Set High, Medium, or Low priority.
- Enter estimated study hours.
- Mark assignments as completed.
- Delete assignments.
- Maintain assignment reminder records.

### 4. Student Dashboard
- Display total assignments.
- Display pending and completed assignments.
- Identify overdue assignments.
- Calculate completion percentage.
- Update progress after assignment completion or deletion.

### 5. Smart Study Planner

The Smart Study Planner helps students decide when to work on their assignments rather than only displaying deadlines.

The planner considers assignment deadlines, priority, estimated study hours, completed study hours, and student availability.

It performs the following operations:

- Accepts daily study availability from 0 to 12 hours.
- Calculates the remaining study hours for each assignment.
- Prioritizes assignments based on deadlines and priority.
- Generates study sessions within a 14-day planning period.
- Identifies assignments that cannot be completed within the available time.
- Reports the number of additional study hours required.
- Excludes completed assignments from future planning.
- Records completed study sessions through the backend API.
- Prevents duplicate recording of completed study hours.

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- REST API
- Node.js Test Runner
- Supertest
- Visual Studio Code
- GitHub

## System Architecture

The application follows a layered client-server architecture.

The frontend provides the student interface. The backend handles API requests, input validation, business logic, assignment management, and study plan generation. The current implementation uses an in-memory data store.

## Project Development Stages

1. Assignment 1 - Project selection, requirements, and project planning.
2. Assignment 2 - Project presentation and proposed functionality.
3. Assignment 3 - System design and introduction of the Smart Study Planner.
4. Assignment 4 - Implementation, unit testing, and component testing.
5. Final Project - Frontend integration, additional testing, and application demonstration.

## Installation and Execution

Requirements:
- Node.js
- npm
- A web browser

Open the project folder in Visual Studio Code.

Install the required dependencies:

    npm install

Start the application:

    npm start

For Windows PowerShell, if npm execution is restricted:

    npm.cmd install
    npm.cmd start

Open the following address in a web browser:

    http://localhost:3000

## Testing

The project includes unit tests, component tests, and manual application testing.

Run all automated tests:

    npm test

Alternatively, on Windows:

    npm.cmd test

Final local automated test results:

- Total tests: 31
- Passed: 31
- Failed: 0
- Skipped: 0
- Pass rate: 100%

Testing covers student registration, login, course management, assignment creation, input validation, assignment completion, deletion, dashboard calculations, study plan generation, insufficient study hours, and completed study session tracking.

Manual testing was also performed using the browser interface and PowerShell API requests.

## Current Limitations and Future Improvements

- Persistent database storage.
- Stronger session-based authentication.
- Email and notification delivery.
- Calendar integration.
- Improved visual presentation of generated study sessions.
- Study session completion directly through the browser interface.

## Conclusion

The final application combines assignment management, deadline tracking, progress monitoring, and automatic study planning. The Smart Study Planner extends the project beyond a basic dashboard by helping students allocate their available study time and identify assignments that are at risk of missing their deadlines.
