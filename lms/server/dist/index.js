import dotenv from "dotenv";
import express from "express";
import session from "express-session";
import chatProxy from "./chatProxy.js";
// Load environment variables from parent directory's .env.local
dotenv.config({ path: "../.env.local" });
const app = express();
// Security middleware
app.use(express.json({ limit: '10mb' }));
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    }
    else {
        next();
    }
});
// Session configuration with secure settings
app.use(session({
    secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));
app.use("/api/chat", chatProxy);
const PORT = process.env.PORT || 4100;
app.listen(PORT, () => console.log(`Chat proxy on :${PORT}`));
//# sourceMappingURL=index.js.map