# API Documentation
This API provides user authentication and profile management using JWT tokens. Below are the main endpoints and their usage.
---
## Authentication Endpoints

### 1. Login
POST `/login/`
Authenticate user and receive JWT tokens.

**Request Body:**

```json
{
  "username": "string",
  "password": "string"
}
```

**Response (200 OK):**

```json
{
  "refresh": "string",
  "access": "string",
  "user": {
    "id": 1,
    "username": "string",
    "email": "string"
  },
  "message": "Login successful"
}
```

**Errors:**
	- 401 Unauthorized — Invalid credentials.

### 2. Logout
POST `/logout/`
Blacklist the provided refresh token to log the user out.

**Request Headers:**

Authorization: Bearer <access_token>
Content-Type: application/json

**Request Body:**

```json
{
  "refresh_token": "string"
}
```

**Response (200 OK):**

```json
{
  "message": "Logout successful"
}
```

**Errors:**
	- 400 Bad Request — Missing or invalid refresh token.

### 3. Token Refresh
POST `/token/refresh/`
Generate new access and refresh tokens using the refresh token.

*Request Body:*

```json
{
  "refresh": "string"
}
```

*Response (200 OK):*

```json
{
  "access": "string",
  "refresh": "string"
}
```

## User Endpoints

### 4. User Profile (Home)
GET `/home/`
Retrieve the authenticated user's profile details.

*Request Headers:*

Authorization: Bearer <access_token>

*Response (200 OK):*

```json
{
  "name": "string",
  "email": "string",
  "position": "string",
  "alumni": true,
  ...
}
```

*Errors:*
	- 401 Unauthorized — Missing or invalid token.

### 5. Change Password
POST `/change-password/`
Change the logged-in user's password.

*Request Headers:*

Authorization: Bearer <access_token>
Content-Type: application/json

*Request Body:*

```json
{
  "old_password": "string",
  "new_password": "string",
  "refresh_token": "string"
```

*Response (200 OK):*

```json
{
  "message": "Password changed successfully"
}
```

*Errors:*
	- 400 Bad Request — Old password incorrect or invalid token.

### Notes

	- All endpoints requiring authentication expect the JWT access token to be passed in the Authorization header as: Authorization: Bearer <access_token>
	- Tokens expire based on your JWT settings; use the /token/refresh/ endpoint to get new tokens.
	- For logout, the refresh token must be provided to blacklist it and effectively invalidate the session.
