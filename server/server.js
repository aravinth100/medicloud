import express from "express";
import http from "http";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Debug (remove these after testing)
console.log("=================================");
console.log("Mongo URI Loaded:", !!process.env.MONGODB_URI);
console.log("JWT Secret Loaded:", !!process.env.JWT_SECRET);
console.log("Frontend URL:", process.env.FRONTEND_URL);
console.log("=================================");

// Database
import connectDB from "./config/db.js";

// Socket
import { setupSocket } from "./config/socket.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

// Middleware
import { errorHandler } from "./middleware/errorHandler.js";

// Connect Database
connectDB();

const app = express();
const server = http.createServer(app);

// Socket.io
const io = setupSocket(server);
app.set("socketio", io);

// Helmet
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// CORS
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (!allowedOrigins.includes(origin)) {
        return callback(new Error("CORS not allowed"), false);
      }

      callback(null, true);
    },
    credentials: true,
  })
);

// Rate Limit
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
  })
);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Folder
const uploadsPath = path.join(process.cwd(), "uploads");
app.use("/uploads", express.static(uploadsPath));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/chat", chatRoutes);

// Root Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to MediCloud API",
  });
});

// Error Handler
app.use(errorHandler);

// Server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV || "development"} mode`
  );
  console.log(`🌐 http://localhost:${PORT}`);
});