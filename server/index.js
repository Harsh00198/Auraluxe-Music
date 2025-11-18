const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const jwt = require("jsonwebtoken")
const path = require("path")
require("dotenv").config({ path: path.join(__dirname, ".env") })

const authRoutes = require("./routes/auth")
const musicRoutes = require("./routes/music")
const playlistRoutes = require("./routes/playlists")
const userRoutes = require("./routes/users")
const adminRoutes = require("./routes/admin")

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter(Boolean)

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, Postman) or from localhost
    if (!origin || origin.startsWith("http://localhost:3000") || origin.startsWith("http://127.0.0.1:3000")) {
      return callback(null, true)
    }
    // Also allow from env FRONTEND_URL if set
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) {
      return callback(null, true)
    }
    return callback(new Error("Not allowed by CORS"))
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204,
}

app.use(cors());
app.options("*", cors());

app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))

// Security headers
app.use((req, res, next) => {
  res.header("X-Content-Type-Options", "nosniff")
  res.header("X-Frame-Options", "DENY")
  res.header("X-XSS-Protection", "1; mode=block")
  next()
})

// Validate critical environment variables early
if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET is not set. Please add it to server/.env")
  process.exit(1)
}
if (!process.env.MONGODB_URI) {
  console.error("❌ MONGODB_URI is not set. Please add it to server/.env")
  process.exit(1)
}

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/auraluxe")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err))

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/music", musicRoutes)
app.use("/api/playlists", playlistRoutes)
app.use("/api/users", userRoutes)
app.use("/api/admin", adminRoutes)

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    error: "Something went wrong!",
    message: process.env.NODE_ENV === "development" ? err.message : "Internal server error",
  })
})

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" })
})

app.listen(PORT, () => {
  console.log(`🚀 Auraluxe Server running on port ${PORT}`)
})

module.exports = app
