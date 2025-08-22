# User Management REST API

A RESTful API built with Node.js, Express, and MongoDB for managing user data. This API provides endpoints for creating, reading, updating, and deleting user information.

## Features

- CRUD operations for user management
- MongoDB integration
- Input validation
- Error handling
- Health check endpoint

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm (Node Package Manager)

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd nodexp
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
DATABASE_URL=mongodb://localhost:27017/demo
```

## Running the Application

1. Start MongoDB locally:
```bash
mongod
```

2. Start the server:
```bash
# Development mode with auto-reload
npm run devStart

# Or regular mode
node server.js
```

The server will start on port 8080. You should see:
- "Connecting to MongoDB..." 
- "Connected to MongoDB"
- "Server is running at http://localhost:8080"

## API Endpoints

### Health Check
- `GET /ping`
  - Response: "pong"
  - Use this to verify the server is running

### Users

#### Get All Users
- `GET /users`
- Returns an array of all users
- Supports filtering and sorting via query parameters:
  - `minAge`: Minimum age filter (e.g., ?minAge=21)
  - `maxAge`: Maximum age filter (e.g., ?maxAge=65)
  - `sortBy`: Sort by field (name, email, age, createdAt)
  - `order`: Sort order (asc, desc)
  - `limit`: Maximum number of results

Examples:
```bash
# Get users over 21
GET /users?minAge=21

# Get users between 20-30, sorted by age
GET /users?minAge=20&maxAge=30&sortBy=age&order=desc

# Get top 5 oldest users
GET /users?sortBy=age&order=desc&limit=5
```

#### Get Single User
- `GET /users/:id`
- Returns a single user by ID

#### Create User(s)
- `POST /users`
- Creates one or multiple users
- Supports both single user and bulk creation

1. Single User Creation:
```json
{
  "name": "string",
  "email": "string",
  "age": "number"
}
```

2. Multiple Users Creation:
```json
[
  {
    "name": "string",
    "email": "string",
    "age": "number"
  },
  {
    "name": "string",
    "email": "string",
    "age": "number"
  }
]
```

Notes:
- For bulk creation, send an array of user objects
- Each user must have all required fields
- Email addresses must be unique
- Returns created user(s) with assigned IDs

#### Update User
- `PATCH /users/:id`
- Updates an existing user
- Optional fields in request body:
  ```json
  {
    "name": "string",
    "email": "string",
    "age": "number"
  }
  ```

#### Delete User
- `DELETE /users/:id`
- Deletes a user by ID

## Example Usage

### Creating Users
1. Create a Single User:
```bash
curl -X POST http://localhost:8080/users \
-H "Content-Type: application/json" \
-d '{"name": "John Doe", "email": "john@example.com", "age": 30}'
```

2. Create Multiple Users:
```bash
curl -X POST http://localhost:8080/users \
-H "Content-Type: application/json" \
-d '[
  {"name": "John Doe", "email": "john@example.com", "age": 30},
  {"name": "Jane Doe", "email": "jane@example.com", "age": 28}
]'
```

### Getting All Users
```bash
curl http://localhost:8080/users
```

### Getting a Specific User
```bash
curl http://localhost:8080/users/:id
```

### Updating a User
```bash
curl -X PATCH http://localhost:8080/users/:id \
-H "Content-Type: application/json" \
-d '{"name": "John Updated"}'
```

### Deleting a User
```bash
curl -X DELETE http://localhost:8080/users/:id
```

## Error Handling

The API returns appropriate HTTP status codes:
- 200: Success
- 201: Resource created
- 400: Bad request (validation errors)
  ```json
  {
    "message": "Invalid query parameters",
    "errors": [
      "minAge must be a number",
      "maxAge must be greater than minAge"
    ]
  }
  ```
- 404: Resource not found
- 500: Server error

## Dependencies

- express: Web framework for Node.js
- mongoose: MongoDB object modeling tool
- dotenv: Environment variable management
- nodemon: Development auto-reload tool

## Development

To run the application in development mode with auto-reload:
```bash
npm run devStart
```

## Environment Variables

Create a `.env` file with the following variables:
```
DATABASE_URL=mongodb://localhost:27017/demo
```

### About the Database URL

The DATABASE_URL follows this format: `mongodb://hostname:port/database_name`

- `hostname`: localhost (or 127.0.0.1) for local development
- `port`: 27017 (default MongoDB port)
- `database_name`: 'demo' in the example above. This should be changed to match your desired database name. MongoDB will create this database automatically if it doesn't exist.

For example, if you want to name your database "myapp", your DATABASE_URL would be:
```DATABASE_URL=mongodb://localhost:27017/myapp
```
Note: Do not include collection names in the DATABASE_URL. Collections (like 'users' in this API) are handled at the application level.

## Testing with REST Client Extension

The project includes a `route.rest` file that works with the [REST Client VS Code extension](https://open-vsx.org/extension/humao/rest-client). This provides a convenient way to test API endpoints directly from your editor:

1. Install the "REST Client" extension
2. Open `route.rest`
3. Click "Send Request" above any request definition
4. View response in the split panel

Example from route.rest:
```http
### Get users between 20-30, sorted by age
GET http://localhost:8080/users?minAge=20&maxAge=30&sortBy=age&order=desc

### Create a new user
POST http://localhost:8080/users
Content-Type: application/json

{
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30
}
```
