# 🍽️ CookBook

A full-stack recipe management web application that allows users to discover, explore, create, and manage delicious recipes. CookBook provides an interactive platform for food lovers to share their cooking ideas, save their favourite recipes, and explore different dishes with detailed ingredients and cooking instructions.

Built using the MERN stack, CookBook focuses on a user-friendly interface, responsive design, secure authentication, and practical recipe management features.

## Live Demo

Explore the deployed application:

🔗 **[CookBook – Live Website](https://cookbook-coral-five.vercel.app/)**

Frontend hosted on Vercel | Backend hosted on Render | Database hosted on MongoDB Atlas

## Features

### User
- Register and log in securely.
- Browse and explore available recipes.
- View detailed recipe information.
- Add new recipes with ingredients and cooking instructions.
- Edit and manage personal recipes.
- Save recipes to favourites.
- Write reviews and provide ratings.
- Manage personal dashboard and recipes.

### Admin
- Access a dedicated admin dashboard.
- Manage recipes and platform content.
- Monitor recipe activities.
- Manage administrative operations.

### Recipe Management
- Create and publish recipes.
- View complete recipe details.
- Update existing recipes.
- Upload recipe images.
- Organize and explore recipes.
- Review and rate recipes.

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Multer

### Database
- MongoDB Atlas

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 📱 Responsiveness
- Responsive user interface.
- Mobile-friendly layouts.
- Optimized navigation for different screen sizes.
- Adaptable recipe cards and dashboard layouts.

## Authentication & Security
- JWT-based authentication.
- Secure user login and registration.
- Password hashing.
- Protected routes for authenticated users.
- Role-based admin access.
- Token-based API authorization.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Abzal-Shihan/CookBook.git
```

### 2. Navigate to the project

```bash
cd CookBook
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm start
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

The application will be available at the local Vite development URL.

## Deployment

CookBook is deployed using separate frontend and backend hosting services.

- **Frontend:** Deployed on Vercel.
- **Backend:** Deployed on Render.
- **Database:** Hosted on MongoDB Atlas.

For production deployment, configure the following environment variables:

### Frontend (Vercel)

```env
VITE_API_URL=https://your-backend-url.onrender.com/api
```

### Backend (Render)

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Make sure to configure the appropriate CORS settings to allow requests from your deployed frontend.

## 📂 Project Structure

```text
CookBook/
│
├── backend/
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── recipe.js
│   │   └── user.js
│   │
│   ├── public/
│   │   └── uploads/
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   └── recipeRoutes.js
│   │
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── context/
    │   ├── data/
    │   ├── hooks/
    │   ├── pages/
    │   ├── routes/
    │   ├── services/
    │   ├── App.css
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    │
    ├── package.json
    ├── vite.config.js
    └── vercel.json
```

## Future Improvements
- Advanced recipe search and filtering.
- Recipe categories and sorting.
- Pagination for recipe listings.
- Meal planning functionality.
- Recipe sharing and social features.
- Enhanced user profile management.
- Improved analytics and admin dashboard.

## Author

**Abzal Shihan**

GitHub: [Abzal-Shihan](https://github.com/Abzal-Shihan)

## 📌 Conclusion

CookBook is a full-stack web application designed to make discovering, creating, and managing recipes simple and enjoyable. It combines modern frontend technologies with a scalable backend and cloud database to provide a practical recipe-sharing and management experience.
