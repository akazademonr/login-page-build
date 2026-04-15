require('dotenv').config();
const express = require("express");
const { createClient } = require('@supabase/supabase-js');
const cors = require("cors");

const app = express();

// Supabase Configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey) {
    supabase = createClient(supabaseUrl, supabaseKey);
}

// Middleware
app.use(cors());
app.use(express.json());

// --- API ROUTES ---

// SIGNUP ROUTE
app.post("/api/signup", async (req, res) => {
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
app.post("/api/login", async (req, res) => {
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

// Export the app (REQUIRED for Vercel serverless)
module.exports = app;
