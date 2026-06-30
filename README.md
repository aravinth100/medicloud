# MediCloud — Full Stack MERN Healthcare SaaS Platform

MediCloud is a secure, responsive, and real-time medical consultation dashboard system connecting Patients and Doctors directly. Built with MongoDB, Express, React (Vite), and Node.js.

---

## Technical Stack
* **Frontend**: React.js, Vite, Tailwind CSS v3, React Router DOM v6, Framer Motion, Context API, Socket.io-client, Axios, Recharts, React Hot Toast, React Icons.
* **Backend**: Node.js, Express.js, MongoDB Atlas (Mongoose), Socket.io, JWT Authentication, bcryptjs, Multer, Helmet, Express Rate Limit, CORS.

---

## Folder Structure
```
medicloud/
├── server/
│   ├── config/          # db.js, socket.js
│   ├── controllers/     # auth, user, doctor, appointment, report, prescription, notification, chat
│   ├── middleware/      # auth, roleCheck, upload (Multer), errorHandler
│   ├── models/          # Mongoose Schemas (User, Appointment, Report, Prescription, Notification, Message)
│   ├── routes/          # Express Routers
│   ├── uploads/         # Local Disk Storage directories for uploads/
│   │   ├── profile/
│   │   ├── reports/
│   │   └── prescriptions/
│   ├── utils/           # token generators, notification helpers
│   ├── .env             # Server configurations
│   ├── package.json
│   └── server.js        # Main Entry Point
└── frontend/
    ├── src/
    │   ├── api/         # Axios Interceptor config
    │   ├── components/  # ui (Buttons, Inputs, Modals), layout (Navbar, Sidebar, ProtectedRoute)
    │   ├── context/     # Auth, Notification, Chat Context Providers
    │   ├── pages/       # auth, patient, doctor, common (Chat, Video)
    │   ├── routes/      # AppRoutes router definitions
    │   ├── index.css    # Tailwind CSS + Glassmorphism utility sheets
    │   └── main.jsx
    ├── tailwind.config.js
    └── package.json
```

---

## Configuration & Environment Setup

### 1. Backend Server Setup
Navigate to the `server/` directory and create a `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/medicloud
JWT_SECRET=medicloud_jwt_secret_key_2026_super_secure_12345
FRONTEND_URL=http://localhost:5173
```

Install dependencies and start the backend:
```bash
cd server
npm install
npm run dev
```

### 2. Frontend Client Setup
Navigate to the `frontend/` directory:
```bash
cd frontend
npm install
npm run dev
```

---

## REST API Docs Reference

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register a new patient or doctor | Public |
| **POST** | `/api/auth/login` | Authenticate email/password & get JWT | Public |
| **POST** | `/api/auth/logout` | Terminate session | Public |
| **POST** | `/api/auth/forgot-password` | Generate simulated reset link token | Public |
| **POST** | `/api/auth/reset-password` | Reset password using generated token | Public |
| **GET** | `/api/users/profile` | Retrieve profile metadata | Private |
| **PUT** | `/api/users/profile` | Update profile fields | Private |
| **POST** | `/api/users/profile-image` | Upload profile image file (Multer) | Private |
| **PUT** | `/api/users/change-password`| Update current account password | Private |
| **GET** | `/api/doctors` | Query/Search registered doctor list | Private |
| **PUT** | `/api/doctors/availability`| Update working days/hours | Doctor |
| **POST** | `/api/appointments` | Book a consultation slot | Patient |
| **GET** | `/api/appointments` | Get appointments list | Private |
| **PUT** | `/api/appointments/:id/status` | Confirm, Cancel, or Reschedule booking | Private |
| **POST** | `/api/reports` | Upload a new lab report (PDF/JPG/PNG) | Private |
| **GET** | `/api/reports` | View clinical report sheets | Private |
| **GET** | `/api/reports/:id/download` | Download physical lab report from disk | Private |
| **POST** | `/api/prescriptions` | Create a clinical prescription | Doctor |
| **GET** | `/api/prescriptions` | View past prescriptions | Private |
| **GET** | `/api/notifications` | Get unread & read alerts list | Private |
| **PUT** | `/api/notifications/read-all` | Mark all alerts as read | Private |
| **POST** | `/api/chat` | Send a direct text message | Private |
| **GET** | `/api/chat/recent` | Get active chat contact threads | Private |
| **GET** | `/api/chat/conversation/:userId`| Get conversation logs with a partner | Private |

---

## Testing & Verification Checklist
1. **Auth Flows**: Register a Doctor and a Patient. Verify they receive different sidebar views depending on their role.
2. **Availability Toggle**: Log in as a Doctor, go to Dashboard, toggle availability online/offline. Verify it displays green tags immediately.
3. **Appointment Booking**: Log in as a Patient, search for the Doctor, fill symptoms, and book a slot. Verify the Doctor receives a real-time notification via Socket.io.
4. **Prescription Builder**: Log in as a Doctor, click "Prescribe" on the confirmed booking, add rows of medicines, fill advisory notes, and click generate. Verify the patient receives a toast warning.
5. **Real-time Chat**: Log in as a Doctor/Patient and chat. Verify messages are appended instantly.
6. **File Uploads**: Go to Medical Reports, upload a small PDF/PNG. Check the folder `server/uploads/reports` to ensure the file was correctly stored. Try clicking "Download" and confirm it opens correctly.
