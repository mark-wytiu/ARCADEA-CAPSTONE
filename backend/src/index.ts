import "dotenv/config";
import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import gameRoutes from "./routes/games.ts";
import steamRoutes from "./routes/steam.ts";
const app = express();
const PORT = process.env.PORT || 5050;

// Configure CORS for production
const corsOptions = {
	origin: process.env.FRONTEND_URL || "*",
	methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
	credentials: true,
	optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
	res.status(200).json({ status: "OK" });
});

// app.use("/static-files", express.static("public"));

app.use("/games", gameRoutes);
app.use("/steam", steamRoutes);

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
	console.error(err.stack);
	res.status(500).json({ error: "Something went wrong!" });
});

// Handle 404 routes
app.use((req, res) => {
	res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
	console.log(`Server listening on port ${PORT}`);
});
