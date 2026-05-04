# CodeAlpha Event Registration System

A full-stack web application for managing and registering for events. Built with Node.js, Express, and MongoDB.

## Features

- **User Authentication**: Sign up and login for event registration
- **Admin Panel**: Create, edit, and delete events (admin-only)
- **Event Registration**: Users can register for upcoming events
- **Event Management**: View all events sorted by date
- **Completed Events**: Events with past dates are marked as "Completed"
- **Edit Event Modal**: Admin can edit events with a user-friendly modal interface
- **Enter Key Support**: Login and signup forms support Enter key submission
- **Registration History**: Users can view their registered events
- **Admin Controls**: View all user registrations and remove them if needed
- **Responsive Design**: Banner-style event cards with left border accent

## Tech Stack

- **Backend**: Node.js, Express 5.x
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: Vanilla JavaScript (SPA), HTML5, CSS3
- **Authentication**: Bearer token-based (Note: uses static tokens - not production-ready)

## Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (or local MongoDB instance)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone https://github.com/Ajlanalif/CodeAlpha_EventRegistration.git
cd CodeAlpha_EventRegistration
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
ADMIN_USER=admin
ADMIN_PASS=1234
ADMIN_TOKEN=event_admin_token_12345
```

4. Start the server:
```bash
npm start
```

5. Open your browser and navigate to:
```
http://localhost:5000
```

## Usage

### For Users
1. Navigate to the login page
2. Create a new account or login with existing credentials
3. View available events on the home page
4. Register for upcoming events
5. View your registrations on your dashboard

### For Admins
1. Click "Admin Login" in the top-right corner
2. Enter admin credentials
3. Create new events using the admin panel
4. Edit or delete existing events
5. View all user registrations

## Project Structure

```
CodeAlpha_EventRegistration/
├── public/
│   └── index.html          # Single-page application
├── models/
│   ├── Event.js            # Event schema
│   ├── User.js             # User schema
│   └── Registration.js     # Registration schema
├── server.js               # Express server and API routes
├── .env                    # Environment variables
├── .gitignore              # Git ignore rules
├── package.json            # Project dependencies
└── README.md               # This file
```

## API Endpoints

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event (admin only)
- `PUT /api/events/:id` - Update event (admin only)
- `DELETE /api/events/:id` - Delete event (admin only)

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/admin/login` - Admin login

### Registrations
- `POST /api/register` - Register user for event
- `GET /api/my-registrations` - Get user's registrations
- `GET /api/registrations` - Get all registrations (admin only)
- `DELETE /api/register/:id` - Cancel user registration
- `DELETE /api/admin/register/:id` - Remove registration (admin only)

## Features Explanation

### Event Sorting
Events are automatically sorted by date in ascending order (earliest first), making it easy to see upcoming events first.

### Completed Events Badge
Events with dates in the past are automatically marked with a "Completed" badge and registration is disabled for those events.

### Modal-Based Event Editing
Admins can edit events using a modal dialog instead of prompts, providing a better user experience.

### Keyboard Navigation
All login and signup forms support the Enter key for quick form submission.

## Security Notes

⚠️ **Current Implementation is NOT Production-Ready**

This application uses:
- Static token-based authentication (no JWT)
- Plaintext password storage (no bcrypt hashing)
- Basic CORS configuration

For production use, implement:
- JWT (JSON Web Tokens) for secure authentication
- bcrypt for password hashing
- Rate limiting
- Input validation and sanitization
- HTTPS/SSL encryption
- Database backups

## Future Enhancements

- [ ] Password hashing with bcrypt
- [ ] JWT-based authentication
- [ ] Email notifications for registrations
- [ ] Event categories/filtering
- [ ] Search functionality
- [ ] Pagination for event lists
- [ ] User profile management
- [ ] Event capacity limits
- [ ] CSV export for registrations
- [ ] Calendar view for events

## License

ISC

## Author

CodeAlpha
