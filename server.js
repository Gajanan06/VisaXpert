require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const fs = require("fs");
const path = require("path");

const connectDB = require("./config/db");

const app = express();

const PORT = process.env.PORT || 5000;

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

connectDB();



app.use(cors({
  origin: [
      "http://localhost:5173",
      "https://visa-xpert-web.vercel.app",
    ],
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.json({
    message: "VisaXpert API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/applications", applicationRoutes);


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});