require('dotenv').config();
const express = require("express");
const { createClient } = require('@supabase/supabase-js');
const cors = require("cors");
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'users.json');

// Initialize local storage fallback
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

// Supabase Configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;
let useLocalDB = false;

if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log("✅ Supabase Engine Initialized!");
} else {
    console.warn("⚠️ Supabase credentials missing/default. Falling back to local JSON mode.");
    useLocalDB = true;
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
        engine: useLocalDB ? "Local JSON (Development)" : "Supabase (Production)"
    });
});

// SIGNUP ROUTE
app.post("/signup", async (req, res) => {
    const { email, password } = req.body;

    if (useLocalDB) {
        // Fallback Logic
        const users = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        if (users.find(u => u.email === email)) return res.status(400).json({ message: "User exists locally" });
        users.push({ email, password }); // In a real fallback we'd hash this, but this is for instant testing
        fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
        return res.status(201).json({ message: "User registered locally! (Connect Supabase for production)" });
    }

    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            console.error("Supabase Signup Error:", error.message);
            return res.status(error.status || 400).json({ message: error.message });
        }
        
        res.status(201).json({ 
            message: "Sign up successful! Please check your email for verification.",
            user: data.user 
        });
    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ message: "Internal server error" });
    }
});

// LOGIN ROUTE
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (useLocalDB) {
        // Fallback Logic
        const users = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) return res.status(400).json({ message: "Invalid local credentials" });
        return res.status(200).json({ token: "local-dev-token", message: "Logged in locally!" });
    }

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            console.error("Supabase Login Error:", error.message);
            return res.status(error.status || 401).json({ message: error.message });
        }

        res.status(200).json({ 
            token: data.session.access_token, 
            message: "Login successful!" 
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: "Internal server error" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 AUTH SERVER READY: http://localhost:${PORT}`);
    console.log(`💡 Current Engine: ${useLocalDB ? 'Local JSON' : 'Supabase Production'}`);
});

// Export the app for Vercel
module.exports = app;
