require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const Event = require("./models/Event");
const Registration = require("./models/Registration");
const User = require("./models/User");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// DB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Middleware to check admin authentication
const requireAdmin = (req, res, next) => {
    const token = req.headers.authorization;
    
    if (!token || token !== `Bearer ${process.env.ADMIN_TOKEN}`) {
        return res.status(403).json({ error: "Unauthorized" });
    }
    
    next();
};

// Middleware to check user authentication
const requireUser = (req, res, next) => {
    const token = req.headers.authorization;
    
    if (!token || !token.startsWith("Bearer ")) {
        return res.status(403).json({ error: "Unauthorized" });
    }

    try {
        const userId = token.replace("Bearer ", "");
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(403).json({ error: "Invalid token" });
        }
        req.userId = userId;
        next();
    } catch (err) {
        res.status(403).json({ error: "Invalid token" });
    }
};

/* =========================
   ADMIN AUTHENTICATION
========================= */

// Admin login
app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;

    if (
        username === process.env.ADMIN_USER &&
        password === process.env.ADMIN_PASS
    ) {
        return res.json({ 
            success: true, 
            token: process.env.ADMIN_TOKEN 
        });
    }

    res.status(401).json({ success: false, error: "Invalid credentials" });
});

/* =========================
   USER AUTHENTICATION
========================= */

// User signup
app.post("/api/auth/signup", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: "All fields required" });
        }

        // Check if user exists
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            return res.status(400).json({ error: "Username or email already exists" });
        }

        // Create new user
        const user = new User({ username, email, password });
        await user.save();

        res.json({ 
            success: true, 
            message: "User created successfully",
            userId: user._id
        });
    } catch (err) {
        res.status(500).json({ error: "Signup failed" });
    }
});

// User login
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password required" });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Check password (in production use bcrypt)
        if (user.password !== password) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        res.json({ 
            success: true, 
            token: user._id.toString(),
            username: user.username
        });
    } catch (err) {
        res.status(500).json({ error: "Login failed" });
    }
});

/* =========================
   EVENTS
========================= */

// Get all events
app.get("/api/events", async (req, res) => {
    try {
        const events = await Event.find().sort({ createdAt: -1 });
        res.json(events);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch events" });
    }
});

// Create event (Admin only)
app.post("/api/events", requireAdmin, async (req, res) => {
    try {
        const event = new Event(req.body);
        await event.save();
        res.json(event);
    } catch (err) {
        res.status(500).json({ error: "Failed to create event" });
    }
});

// Update event (Admin only)
app.put("/api/events/:id", requireAdmin, async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }
        res.json(event);
    } catch (err) {
        res.status(500).json({ error: "Failed to update event" });
    }
});

// Delete event (Admin only)
app.delete("/api/events/:id", requireAdmin, async (req, res) => {
    try {
        await Event.findByIdAndDelete(req.params.id);
        res.json({ message: "Event deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete event" });
    }
});

/* =========================
   REGISTRATION
========================= */

// Register for event (User must be logged in)
app.post("/api/register", requireUser, async (req, res) => {
    try {
        const { eventId } = req.body;
        const userId = req.userId;

        if (!eventId) {
            return res.status(400).json({ error: "Event ID required" });
        }

        // Check if user already registered for this event
        const existingReg = await Registration.findOne({ userId, eventId });
        if (existingReg) {
            return res.status(400).json({ error: "Already registered for this event" });
        }

        const reg = new Registration({ userId, eventId });
        await reg.save();

        res.json({ message: "Registered successfully" });
    } catch (err) {
        res.status(500).json({ error: "Registration failed" });
    }
});

// Get all registrations (Admin only)
app.get("/api/registrations", requireAdmin, async (req, res) => {
    try {
        const regs = await Registration.find()
            .populate("userId", "username email")
            .populate("eventId");
        res.json(regs);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch registrations" });
    }
});

// Get user's registrations (User must be logged in)
app.get("/api/my-registrations", requireUser, async (req, res) => {
    try {
        const regs = await Registration.find({ userId: req.userId })
            .populate("eventId");
        res.json(regs);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch registrations" });
    }
});

// Delete any registration (Admin only)
app.delete("/api/admin/register/:id", requireAdmin, async (req, res) => {
    try {
        const reg = await Registration.findById(req.params.id);

        if (!reg) {
            return res.status(404).json({ error: "Registration not found" });
        }

        await Registration.findByIdAndDelete(req.params.id);
        res.json({ message: "Registration removed successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to remove registration" });
    }
});

// Cancel registration
app.delete("/api/register/:id", requireUser, async (req, res) => {
    try {
        const reg = await Registration.findById(req.params.id);
        
        if (!reg) {
            return res.status(404).json({ error: "Registration not found" });
        }

        // Check if user owns this registration
        if (reg.userId.toString() !== req.userId) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        await Registration.findByIdAndDelete(req.params.id);
        res.json({ message: "Registration cancelled successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to cancel registration" });
    }
});

// Serve the single-page app for non-API routes like / and /login
app.get(/^\/(?!api(?:\/|$)).*/, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
