# Write Hub

Write Hub is a full-stack blogging app to create, edit, and manage posts with images.
Built with React, Node.js, Express, MongoDB and Cloudinary. It has cookie based JWT auth,
email verification, password reset and full CRUD on posts.

---

## Features

- User registration & login (JWT stored in an httpOnly cookie)
- Email verification, resend link, forgot & reset password (Nodemailer)
- Create, edit, delete posts with a cover image (Cloudinary)
- Only the author can edit or delete their own post
- Private routes for authenticated pages
- Responsive UI (Tailwind CSS & React Icons)
- Toast notifications for success/error

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, React Hot Toast, Axios
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), Joi
- **Auth:** JWT in an httpOnly cookie, bcrypt for hashing
- **File Storage:** Cloudinary (via multer memory storage)
- **Mail:** Nodemailer

---

## Project structure

```
write_hub/
├── crud-app-backend/      # express api
│   ├── src/
│   │   ├── config/        # db, cloudinary, nodemailer setup
│   │   ├── controllers/   # user + post logic
│   │   ├── middlewares/   # auth, validate, multer, error handler
│   │   ├── models/        # mongoose schemas
│   │   ├── routes/        # /api/user and /api/post
│   │   ├── utils/         # jwt, cloudinary, mail helpers
│   │   └── validators/    # joi schemas
│   ├── app.js
│   └── server.js
└── Frontend/              # react app
    └── src/
        ├── axios/         # axios instance + error helper
        ├── components/    # Navbar, PostCard, modals
        ├── context/       # AuthContext, PostContext
        ├── pages/
        ├── PrivateRoute/
        ├── routes/
        └── utils/
```

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/yourusername/write-hub.git
cd write_hub

cd crud-app-backend
npm install

cd ../Frontend
npm install
```

### 2. Environment variables

Both folders ship a `.env.example`. Copy it and fill in your own values.

```bash
cd crud-app-backend && cp .env.example .env
cd ../Frontend && cp .env.example .env
```

**Backend (`crud-app-backend/.env`)**

| Key | What it is |
| --- | --- |
| `PORT` | api port, default 5000 |
| `NODE_ENV` | `development` or `production` (production hides error stacks) |
| `CLIENT_URL` | react app url, used for CORS and for links inside emails |
| `MONGODB_URI` | mongo connection string |
| `JWT_SECRET_KEY` | any long random string |
| `NODEMAILER_*` | smtp host/port/secure/service + email and app password |
| `CLOUDINARY_*` | cloud name, api key, api secret |

> For Gmail use an **App Password**, not your normal account password.

**Frontend (`Frontend/.env`)**

| Key | What it is |
| --- | --- |
| `VITE_BASE_URL` | backend api url, e.g. `http://localhost:5000/api` |

### 3. Run it

```bash
# terminal 1
cd crud-app-backend
npm run dev

# terminal 2
cd Frontend
npm run dev
```

Backend runs on `http://localhost:5000`, frontend on `http://localhost:5173`.
Quick check that the api is alive: `GET http://localhost:5000/api/health`

---

## API routes

### User — `/api/user`

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| POST | `/register` | – | create an account, sends a verification mail |
| POST | `/login` | – | log in, sets the token cookie (verified users only) |
| GET | `/verify-email/:emailToken` | – | verify the email from the mailed link |
| POST | `/resend-email-link` | – | send a fresh verification link |
| POST | `/forgot-password` | – | mail a reset link |
| POST | `/reset-password/:resetPasswordToken` | – | set a new password |
| POST | `/logout` | ✅ | clear the cookie |
| GET | `/currentUser` | ✅ | the logged in user |
| PATCH | `/updateProfile` | ✅ | update username + contact number |
| PATCH | `/updatePassword` | ✅ | needs `currentPassword` and `password` |

### Post — `/api/post`

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET | `/get-posts` | – | all posts, newest first |
| GET | `/get-post/:id` | – | one post |
| POST | `/create-post` | ✅ | multipart form: `title`, `content`, `image` |
| PATCH | `/edit/:id` | ✅ author | update fields, image optional |
| DELETE | `/delete/:id` | ✅ author | delete the post and its cloudinary image |

Images must be an image mimetype and under 5MB.

---

## Notes

- Password rule across the whole app: min 8 characters with an uppercase, a lowercase and a number.
- Email is not editable from the profile page, changing it would need a fresh verification round.
- Error responses only include a stack trace when `NODE_ENV` is not `production`.
