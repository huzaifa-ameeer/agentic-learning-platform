import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDb from "./src/config/db.js";
import corsOptions from "./src/config/cors.js";
import authRoutes from "./src/routes/auth.route.js"
import agentRoutes from "./src/routes/agent.route.js"
import sessionRoutes from "./src/routes/session.route.js"
import messageRoutes from "./src/routes/message.route.js"


const app = express();

// vercel terminates TLS and forwards the request, so trust the proxy
app.set("trust proxy", 1);

app.use(express.json())
app.use(cookieParser());
app.use(cors(corsOptions));

app.get("/", (req, res)=> {
    res.send("Agentic Learning API is running")
})

// kept independent of mongo so a health check never fails on a cold db
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "API is healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    })
})

// on vercel there is no long-lived boot, so each instance connects on its
// first request and reuses the cached connection for the rest of its life
app.use(async (req, res, next) => {
    try {
        await connectDb();
        next();
    } catch (error) {
        console.error("DB connection failed:", error?.message || error);

        res.status(503).json({
            success: false,
            message: "database unavailable",
        });
    }
})

app.use("/api/auth", authRoutes)
app.use("/api/agent", agentRoutes)
app.use("/api/session", sessionRoutes)
app.use("/api/message", messageRoutes)

// a thrown error must be answered here, otherwise the function is left in an
// undefined state and vercel cannot recycle it cleanly
app.use((error, req, res, next) => {
    console.error("Unhandled error:", error);

    res.status(500).json({
        success: false,
        message: "internal server error",
    });
})

// vercel imports this default export and runs it as a single function
export default app;

// a local `node index.js` still needs a real listener; vercel sets VERCEL=1
if (!process.env.VERCEL) {
    const port = process.env.PORT || 3001;

    app.listen(port, () => {
        console.log(`Server running on port: ${port}`);
    });
}
