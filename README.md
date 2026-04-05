# Redis Inventory Manager
Advanced Database Systems Assignment

A complete inventory management system built with Node.js, Express, and Redis. This application demonstrates using Redis as a primary NoSQL key-value database for full CRUD operations.

## Features

✅ **Full CRUD Operations**
- Create new products
- View all products
- View single product details
- Update existing products
- Delete products

✅ **Technical Features**
- Redis key-value storage with proper key naming conventions
- RESTful API endpoints
- Responsive web interface
- Real-time Redis connection status
- Input validation and error handling
- Timestamps for created/updated records

## Project Structure

```
.
├── server.js              # Express server with API endpoints
├── package.json           # Dependencies
├── .env.template          # Environment variables template
├── public/
│   ├── index.html         # Frontend UI
│   ├── style.css          # Application styling
│   └── app.js             # Frontend logic
└── README.md
```

## Redis Database Design

Each product is stored as a JSON string with the following key structure:
```
student-app:item:<productId>
```

Example stored product:
```json
{
  "id": "prd-101",
  "name": "Wireless Mouse",
  "description": "Bluetooth mouse for office use",
  "value": 25,
  "createdAt": "2026-03-28T15:00:00.000Z"
}
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Check Redis connection status |
| POST | `/items` | Create new product |
| GET | `/items` | Get all products |
| GET | `/items/:id` | Get single product by ID |
| PUT | `/items/:id` | Update existing product |
| DELETE | `/items/:id` | Delete product |

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.template .env
```
Edit `.env` file with your Redis connection details. Default values work for local Redis installation.

### 3. Start Redis Server
Ensure your Redis server is running locally on port 6379 (default port)

### 4. Start Application
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

### 5. Access Application
Open your browser and go to:
```
http://localhost:3000
```

## Usage

1. Enter Product ID, Name, Description and Value
2. Click "Add Product" to save to Redis
3. Products will appear in the inventory grid
4. Use Edit button to modify existing products
5. Use Delete button to remove products
6. Connection status indicator shows live Redis connectivity

## Assignment Requirements Met

- ✅ Redis as primary data store
- ✅ All CRUD operations implemented
- ✅ Proper key structure `student-app:item:<productId>`
- ✅ Complete REST API endpoints
- ✅ User-friendly browser interface
- ✅ Health check endpoint
- ✅ Error handling for all operations
- ✅ Product timestamps
- ✅ Persistent storage

## Technologies Used

- Node.js
- Express.js
- Redis (node-redis client v4)
- HTML5 / CSS3 / Vanilla JavaScript
- CORS enabled
- dotenv for environment configuration