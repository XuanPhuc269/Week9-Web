# User Management API

A simple RESTful API for managing users with CRUD operations using Node.js, Express, and MongoDB Atlas.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure MongoDB Atlas:**
   - Open `.env` file
   - Replace the `MONGODB_URI` with your MongoDB Atlas connection string (already configured)

3. **Run the server:**
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get a specific user by ID |
| POST | `/api/users` | Create a new user |
| PUT | `/api/users/:id` | Update a user by ID |
| DELETE | `/api/users/:id` | Delete a user by ID |

## Testing with Postman

### 1. CREATE a New User (POST)
- **URL:** `http://localhost:3000/api/users`
- **Method:** POST
- **Body (JSON):**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "age": 25,
    "phone": "1234567890",
    "address": "123 Main St, City"
  }
  ```
- **Expected Response:**
  ```json
  {
    "success": true,
    "message": "User created successfully",
    "data": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "age": 25,
      "phone": "1234567890",
      "address": "123 Main St, City",
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
  ```

### 2. GET All Users (READ)
- **URL:** `http://localhost:3000/api/users`
- **Method:** GET
- **Expected Response:**
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "...",
        "name": "John Doe",
        "email": "john@example.com",
        ...
      }
    ]
  }
  ```

### 3. GET Single User by ID (READ)
- **URL:** `http://localhost:3000/api/users/{user_id}`
- **Method:** GET
- **Example:** `http://localhost:3000/api/users/674586f0a1b2c3d4e5f67890`

### 4. UPDATE a User (PUT)
- **URL:** `http://localhost:3000/api/users/{user_id}`
- **Method:** PUT
- **Body (JSON):**
  ```json
  {
    "name": "John Smith",
    "email": "johnsmith@example.com",
    "age": 26,
    "phone": "9876543210",
    "address": "456 Oak Ave, Town"
  }
  ```

### 5. DELETE a User (DELETE)
- **URL:** `http://localhost:3000/api/users/{user_id}`
- **Method:** DELETE
- **Expected Response:**
  ```json
  {
    "success": true,
    "message": "User deleted successfully",
    "data": { ... }
  }
  ```

## Error Handling

The API handles various errors:

1. **Validation Errors** (400):
   - Missing required fields
   - Invalid email format
   - Age out of range
   - Name length issues

2. **Duplicate Email** (400):
   ```json
   {
     "success": false,
     "message": "Email already exists"
   }
   ```

3. **User Not Found** (404):
   ```json
   {
     "success": false,
     "message": "User not found"
   }
   ```

4. **Invalid ID Format** (400):
   ```json
   {
     "success": false,
     "message": "Invalid user ID format"
   }
   ```

5. **Server Error** (500):
   ```json
   {
     "success": false,
     "message": "Server error",
     "error": "..."
   }
   ```

## User Schema

```javascript
{
  name: String (required, 2-50 characters),
  email: String (required, unique, valid email format),
  age: Number (0-150),
  phone: String,
  address: String,
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

## Postman Collection Setup

1. Open Postman
2. Create a new Collection called "User Management API"
3. Add requests for each endpoint:
   - Create User (POST)
   - Get All Users (GET)
   - Get User by ID (GET)
   - Update User (PUT)
   - Delete User (DELETE)
4. Set the base URL variable: `http://localhost:3000`

## Tips for Testing

1. **Test CREATE first** to add users to the database
2. **Copy the `_id`** from the response to use in GET, PUT, and DELETE requests
3. **Test validation** by sending incomplete or invalid data
4. **Test duplicate email** by creating two users with the same email
5. **Test NOT FOUND** by using a non-existent ID

## Technologies Used

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB Atlas** - Cloud database
- **Mongoose** - MongoDB ODM
- **dotenv** - Environment variables
