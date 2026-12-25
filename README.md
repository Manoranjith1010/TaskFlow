# TaskFlow

A full-stack project management application built with MongoDB, Express.js, React, Node.js, Tailwind CSS, JWT, and bcrypt.

## Features

- User registration and login
- JWT-protected REST API routes
- Board creation and management
- Task creation, assignment-ready fields, status updates, and deletion
- Responsive Kanban-style interface
- Centralized API validation and error handling

## Local setup

1. Install dependencies:
   ```bash
   npm install
   npm run install:all
   ```
2. Copy `server/.env.example` to `server/.env` and configure MongoDB and JWT values.
3. Start MongoDB locally or provide an Atlas connection string.
4. Run the app:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173`.
