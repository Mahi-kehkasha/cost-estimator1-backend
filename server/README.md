# Backend API - ChatGPT Caching Service

A robust Node.js/Express/MongoDB API that implements a cache-first strategy to optimize ChatGPT API calls, reduce costs, and improve response times.

## 🎯 Core Concept: Cache-First Logic

This backend acts as a smart proxy for the ChatGPT API. Whenever input data is submitted, it first checks if an identical request has been made before by:

1.  **Normalizing** the incoming JSON input (e.g., sorting keys, removing `undefined` values).
2.  **Hashing** the normalized input to create a unique identifier.
3.  **Querying MongoDB** with this hash.

-   **Cache Hit**: If a matching entry is found, the stored output is returned immediately. The ChatGPT API is **not** called.
-   **Cache Miss**: If no matching entry exists, the ChatGPT API is called. Both the input and the generated output are then stored in MongoDB for future reuse.

**Benefit**: This significantly reduces unnecessary calls to the costly ChatGPT API, making the application more efficient and economical.

## 🔧 Tech Stack

-   **Node.js**: JavaScript runtime environment.
-   **Express.js**: Fast, unopinionated, minimalist web framework for Node.js.
-   **MongoDB**: NoSQL database for flexible data storage.
-   **Mongoose**: MongoDB object data modeling (ODM) for Node.js.
-   **dotenv**: To load environment variables from a `.env` file.
-   **cors**: Express middleware to enable Cross-Origin Resource Sharing.
-   **openai**: Official Node.js library for the OpenAI API.

## 🚀 Setup Instructions

1.  **Navigate to the `server` directory**:
    ```bash
    cd server
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:  
    Create a `.env` file in the **project root** (one level up from `server/`) with the following:

    ```env
    # MongoDB Connection String (Required)
    # For local MongoDB: mongodb://localhost:27017/yourdbname
    # For MongoDB Atlas: mongodb+srv://<username>:<password>@<cluster-url>/<dbname>?retryWrites=true&w=majority
    MONGODB_URI=your_mongodb_connection_string_here

    # OpenAI API Key (Required for ChatGPT API calls)
    OPENAI_API_KEY=your_openai_secret_key_here

    # Server Port (Optional, defaults to 3000)
    PORT=3000

    # Node Environment (development/production)
    NODE_ENV=development
    ```
    **Important**: Ensure `OPENAI_API_KEY` is your **server-side** key. Do NOT expose this key in your frontend build.

4.  **Start MongoDB (if using local)**:  
    Ensure your local MongoDB instance is running.

5.  **Start the Backend Server**:
    ```bash
    npm run server
    # For development with auto-reload:
    # npm run server:dev
    ```

    Expected output:
    ```
    ✅ MongoDB Connected: <your-mongodb-host>
    📊 Database: <your-database-name>
    🚀 Server is running on port 3000
    🌐 Health check: http://localhost:3000/health
    📦 Cache API base: http://localhost:3000/api/cache
    ```

## 📌 API Endpoints

**Base URL**: `http://localhost:3000/api/cache` (or your deployed backend URL)

### 1. `POST /api/cache` – Create / Process Input (Cache-First)

Accepts input JSON, processes it using the cache-first logic, and returns the ChatGPT output.

-   **Request Method**: `POST`
-   **Request Body**: `application/json`
    ```json
    {
        "inputJson": { 
            "prompt": { 
                "id": "pmpt_...", 
                "version": "28", 
                "variables": { "key1": "value1", "key2": "value2" }
            },
            "text": {
                "format": {"type": "json_schema", "name": "estimation", "strict": true, "schema": {}}
            }
        }
    }
    ```
-   **Response (Cache Hit - HTTP 200 OK)**:
    ```json
    {
        "cached": true,
        "outputJson": { /* ChatGPT output JSON */ },
        "metadata": {
            "createdAt": "2024-01-21T12:00:00.000Z",
            "lastAccessedAt": "2024-01-21T12:30:00.000Z",
            "accessCount": 5
        }
    }
    ```
-   **Response (Cache Miss - HTTP 201 Created)**:
    ```json
    {
        "cached": false,
        "outputJson": { /* ChatGPT output JSON */ },
        "metadata": {
            "createdAt": "2024-01-21T12:35:00.000Z",
            "lastAccessedAt": "2024-01-21T12:35:00.000Z",
            "accessCount": 1
        }
    }
    ```

### 2. `PATCH /api/cache/:id` – Update a Cache Entry

Updates the `inputJson` or `outputJson` of a specific cache entry. If `inputJson` is updated, the `inputHash` is re-generated.

-   **Request Method**: `PATCH`
-   **URL Params**: `:id` (MongoDB `_id` of the cache entry)
-   **Request Body**: `application/json` (fields to update)
    ```json
    {
        "outputJson": { "newField": "newValue" },
        "notes": "Updated after review"
    }
    ```
-   **Response (HTTP 200 OK)**:
    ```json
    { /* Updated CacheEntry object */ }
    ```

### 3. `GET /api/cache/:id` – Fetch a Single Cache Entry

Retrieves a specific cache entry by its ID.

-   **Request Method**: `GET`
-   **URL Params**: `:id` (MongoDB `_id` of the cache entry)
-   **Response (HTTP 200 OK)**:
    ```json
    { /* CacheEntry object */ }
    ```

### 4. `GET /api/cache` – Fetch All Cache Entries

Retrieves all stored cache entries.

-   **Request Method**: `GET`
-   **Response (HTTP 200 OK)**:
    ```json
    [ { /* CacheEntry object 1 */ }, { /* CacheEntry object 2 */ } ]
    ```

### 5. `DELETE /api/cache/:id` – Delete a Single Cache Entry

Deletes a specific cache entry by its ID.

-   **Request Method**: `DELETE`
-   **URL Params**: `:id` (MongoDB `_id` of the cache entry)
-   **Response (HTTP 200 OK)**:
    ```json
    { "message": "Cache entry deleted successfully", "deletedEntry": { /* deleted object */ } }
    ```

### 6. `DELETE /api/cache` – Delete Multiple Cache Entries

Deletes cache entries based on a provided condition (e.g., to clear all or expired entries).

-   **Request Method**: `DELETE`
-   **Request Body**: `application/json` (condition for deletion)
    ```json
    {
        "condition": { "accessCount": { "$lt": 2 } } // Delete entries accessed less than 2 times
    }
    // To clear all cache entries:
    // { "condition": {} }
    ```
-   **Response (HTTP 200 OK)**:
    ```json
    { "message": "3 entries deleted.", "result": { "acknowledged": true, "deletedCount": 3 } }
    ```

## 📁 Project Structure

```
server/
├── config/                     # Database configurations
│   └── database.js             # MongoDB connection setup
├── controllers/                # API logic handlers
│   └── cacheController.js      # Handlers for cache API routes
├── models/                     # Mongoose schemas
│   └── CacheEntry.js           # Schema for cached ChatGPT responses
├── routes/                     # API route definitions
│   └── cacheRoutes.js          # Routes for /api/cache
├── services/                   # Business logic and external API calls
│   ├── cacheService.js         # Core caching logic, interacts with MongoDB and ChatGPT
│   └── chatgptService.js       # Handles communication with ChatGPT API
├── utils/                      # Utility functions
│   └── jsonNormalizer.js       # Normalizes and hashes JSON objects
└── index.js                    # Main Express application entry point
└── README.md                   # This documentation
```
