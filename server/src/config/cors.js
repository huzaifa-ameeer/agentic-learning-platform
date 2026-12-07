const DEFAULT_ORIGINS =
  "http://localhost:3000,http://localhost:3001,http://localhost:5173";

// a browser never sends a trailing slash in the Origin header, so a configured
// "https://app.vercel.app/" would silently match nothing. trim both ends here so
// a stray slash in the dashboard cannot break cors again.
const normalizeOrigin = (value) => value.trim().replace(/\/+$/, "");

const allowedOrigins = (process.env.CORS_ORIGINS || DEFAULT_ORIGINS)
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

export const corsOptions = {
  origin: (origin, callback) => {
    // no origin at all: curl, server-to-server, same-origin navigations
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }

    // without this the reject is silent and the browser only reports
    // "Failed to fetch", which is near-impossible to debug from the client
    console.warn(
      `CORS | blocked origin: ${origin} | allowed: ${allowedOrigins.join(", ")}`,
    );

    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
};

export default corsOptions;
