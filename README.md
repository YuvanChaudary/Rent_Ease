# Rent Ease Unified Mentor

Rent Ease Unified Mentor is a real estate rental platform built using React, Vite, Express, and MongoDB.

## Features
- React frontend with Tailwind CSS for styling
- Express backend for API endpoints
- MongoDB for database storage
- JWT authentication
- Image uploading with Multer
- Gemini API integration

## Running the Project

### Option 1: Development Mode (Recommended)
This mode starts the development server, which enables "Hot Module Replacement" (your changes will reflect immediately without restarting).

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser and go to:
   `http://localhost:3000`

### Option 2: Production Mode
This mode compiles the application and runs it exactly as it would on a live server.

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the project:
   ```bash
   npm run build
   ```

3. Start the production server:
   ```bash
   set NODE_ENV=production && npm start
   ```

4. Open your browser and go to:
   `http://localhost:3000`

## Environment Variables
Create a `.env` file based on the `.env.example` file and provide the required keys (like `GEMINI_API_KEY`, MongoDB URI, JWT Secret, etc.).
