# ARCADEA - Game Library App

ARCADEA is a game library app designed for passionate gamers who crave variety and organization.

## Getting Started

### Prerequisites

-   Node.js (v22.18 or newer)
-   npm
-   Git

### Installation and Setup

1. Clone this repository:

```
git clone https://github.com/mark-wytiu/ARCADEA-CAPSTONE.git
cd ARCADEA-CAPSTONE
```

2. Install dependencies for the root, backend and frontend:

```
npm run install:all
```

3. Create the env files:

```
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### Running the Application

```
npm run dev
```

-   The frontend will be available at: http://localhost:3001
-   The backend API will be available at: http://localhost:5050

### Type Checking

```
npm run typecheck --prefix backend
npm run typecheck --prefix frontend
```

### Deployment

When deploying the frontend to Vercel, set the project's Root Directory to `frontend/`.

## Features

-   Browse and search for games
-   View game details
-   Add new games to the library
-   Modern, responsive user interface

## Tech Stack

-   TypeScript
-   React.js
-   Material UI
-   Express.js
-   JSON file storage
-   Axios

## Project Structure

-   `/frontend/src/components`: React components
-   `/frontend/src/pages`: Page components
-   `/frontend/src/services`: API service layer
-   `/frontend/src/assets`: Static assets (images, styles)
-   `/backend/Routes`: Express routes
-   `/backend/Data`: JSON data files

## Contact

Mark Wytiu - [GitHub](https://github.com/mark-wytiu)
