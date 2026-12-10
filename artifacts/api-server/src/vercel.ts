// Vercel serverless entry: Vercel calls the default export with (req, res).
// An Express app is itself a (req, res) handler, so we just re-export it.
import app from "./app";

export default app;
