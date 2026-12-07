import mongoose from "mongoose";

let connectionPromise = null;

// every serverless instance keeps its own connection, so connect once and reuse
// it. a failed attempt is not cached, otherwise one bad cold start would poison
// every later request on that instance.
const connectDb = () => {
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGO_URI, {
        // fail fast instead of hanging the invocation for 30s on a bad atlas
        // connection; a serverless request cannot wait that long
        serverSelectionTimeoutMS: 8000,
      })
      .then(() => {
        console.log("DB connection succeed");
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
};

export default connectDb;
