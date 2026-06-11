const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const app = express();

app.use(cors());
app.use(express.json());

/* ---------------- MONGODB CONNECTION ---------------- */
mongoose.connect("mongodb+srv://admin:admin12345@cluster0.fo8bils.mongodb.net/busapp")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

/* ---------------- USER MODEL ---------------- */
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});

const User = mongoose.model("User", UserSchema);

/* ---------------- SEAT BOOKING MEMORY ---------------- */
let bookedSeats = {
  "TSRTC Express": [1, 2, 5],
  "Super Fast Bus": [3, 4]
};

/* ---------------- TEST ROUTE ---------------- */
app.get("/", (req, res) => {
  res.send("🚍 Bus Reservation System Backend is Working!");
});

/* ---------------- BUS DATA API ---------------- */
app.get("/buses", (req, res) => {
  res.json([
    {
      name: "TSRTC Express",
      from: "Hyderabad",
      to: "Bhadrachalam",
      time: "10:00 AM",
      type: "AC",
      price: 550
    },
    {
      name: "Super Fast Bus",
      from: "Hyderabad",
      to: "Bhadrachalam",
      time: "06:00 PM",
      type: "Non-AC",
      price: 350
    },
    {
      name: "Garuda Luxury",
      from: "Vijayawada",
      to: "Hyderabad",
      time: "09:00 AM",
      type: "AC",
      price: 900
    },
    {
      name: "Morning Express",
      from: "Vijayawada",
      to: "Visakhapatnam",
      time: "07:30 AM",
      type: "Non-AC",
      price: 500
    },
    {
      name: "Coastal Rider",
      from: "Visakhapatnam",
      to: "Chennai",
      time: "08:00 PM",
      type: "AC",
      price: 1300
    },
    {
      name: "City Link",
      from: "Hyderabad",
      to: "Bangalore",
      time: "11:00 PM",
      type: "AC",
      price: 1100
    },
    {
      name: "Night Cruiser",
      from: "Bangalore",
      to: "Chennai",
      time: "10:30 PM",
      type: "Non-AC",
      price: 650
    },
    {
      name: "Royal Express",
      from: "Chennai",
      to: "Hyderabad",
      time: "05:00 PM",
      type: "AC",
      price: 1200
    },
    {
      name: "Intercity Fast",
      from: "Warangal",
      to: "Hyderabad",
      time: "06:45 AM",
      type: "Non-AC",
      price: 300
    },
    {
      name: "Delta Bus",
      from: "Tirupati",
      to: "Vijayawada",
      time: "03:15 PM",
      type: "Non-AC",
      price: 600
    }
  ]);
});

/* ---------------- GET BOOKED SEATS ---------------- */
app.get("/bookedSeats/:busName", (req, res) => {
  let busName = req.params.busName;
  res.json(bookedSeats[busName] || []);
});

/* ---------------- BOOK SEATS ---------------- */
app.post("/book", (req, res) => {
  const { busName, seats } = req.body;

  if (!bookedSeats[busName]) {
    bookedSeats[busName] = [];
  }

  bookedSeats[busName] = [
    ...bookedSeats[busName],
    ...seats
  ];

  res.json({ message: "Booking successful" });
});

/* ---------------- REGISTER API ---------------- */
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  let existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    name,
    email,
    password: hashedPassword
  });

  await newUser.save();

  res.json({ message: "User registered successfully" });
});

/* ---------------- LOGIN API ---------------- */
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.json({ message: "Invalid password" });
  }

  res.json({ message: "Login successful" });
});

/* ---------------- START SERVER ---------------- */
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});