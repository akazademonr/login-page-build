require('dotenv').config();
const express = require("express");
const { createClient } = require('@supabase/supabase-js');
const cors = require("cors");
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Supabase Configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log("✅ Supabase Engine Initialized!");
} else {
    console.warn("⚠️ Supabase credentials missing/default. Server will return errors for auth routes.");
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve frontend files

// --- ROUTES ---

// Serve the frontend on the root
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API Status Route
app.get("/api/status", (req, res) => {
    res.send({
        status: "Running",
        environment: process.env.VERCEL ? "Serverless (Vercel)" : "Node.js (Local)"
    });
});

// SIGNUP ROUTE
app.post("/signup", async (req, res) => {
    const { email, password } = req.body;
    if (!supabase) return res.status(500).json({ message: "Database not configured" });

    try {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) {
            console.error("Supabase Signup Error:", error.message);
            return res.status(error.status || 400).json({ message: error.message });
        }
        res.status(201).json({ message: "Sign up successful! Please check your email for verification.", user: data.user });
    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ message: "Internal server error" });
    }
});

// LOGIN ROUTE
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    if (!supabase) return res.status(500).json({ message: "Database not configured" });

    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            console.error("Supabase Login Error:", error.message);
            return res.status(error.status || 401).json({ message: error.message });
        }
        res.status(200).json({ token: data.session.access_token, message: "Login successful!" });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Internal server error" });
    }
});

// Only listen on a port if NOT running on Vercel
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`🚀 AUTH SERVER READY: http://localhost:${PORT}`);
    });
}

// Export the app (REQUIRED for Vercel)
module.exports = app;
