import dns from "dns";
import mongoose from "mongoose";
import { env } from "@/lib/env";

// Extend the global type to include mongoose
declare global {
  var mongoose: {
    conn: mongoose.Connection | null;
    promise: Promise<mongoose.Connection> | null;
  } | undefined;
}

// Cache the connection promise to prevent duplicate connections
let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
    if (cached && cached.conn) {
        console.log('Using existing MongoDB connection');
        return cached.conn;
    }

    if (cached && !cached.promise) {
        console.log('Creating new MongoDB connection...');
        if (env.NODE_ENV !== "production" && env.MONGODB_URI.startsWith("mongodb+srv://")) {
            // Some Windows/ISP DNS resolvers refuse SRV queries needed by mongodb+srv://.
            dns.setServers(["8.8.8.8", "1.1.1.1"]);
        }
        const opts = {
            bufferCommands: false,
        };

        cached.promise = mongoose.connect(env.MONGODB_URI, opts).then((mongooseInstance) => {
            console.log('Successfully connected to MongoDB');
            return mongooseInstance.connection;
        }).catch((error) => {
            console.error('Error connecting to MongoDB:', error);
            throw error;
        });
    }

    try {
        if (cached) {
            cached.conn = await cached.promise!;
        }
    } catch (e) {
        if (cached) {
            cached.promise = null;
        }
        console.error('Failed to establish MongoDB connection:', e);
        throw e;
    }

    console.log('MongoDB connection established');
    return cached?.conn;
}

export default connectDB;