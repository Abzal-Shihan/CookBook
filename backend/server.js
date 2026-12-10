const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const recipeRoutes = require("./routes/recipeRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// const allowedOrigins = [
//     "http://localhost:5173",
//     "http://localhost:5174",
//     process.env.CLIENT_URL
// ].filter(Boolean);

// app.use(cors({
//     origin: allowedOrigins,
//     credentials: true
// }));

app.use(cors({
  origin: "*", 
}));

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads"), {
  setHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
  }
}));

app.use("/api/auth", authRoutes);
app.use("/api/recipe", recipeRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.send("CookBook API Running");
});

const PORT = process.env.PORT || 5000;


async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    process.exitCode = 1;
  }
}

startServer();