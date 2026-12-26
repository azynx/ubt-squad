import type { RequestHandler } from "express";
/** Register after API handlers and before both Vite and the production SPA. */
export const apiNotFound: RequestHandler = (_req, res) => {
  console.warn({ operation: "routeApi", status: 404, code: "api/not-found" });
  res.status(404).set("Cache-Control", "no-store").json({
    error: "API endpoint not found.",
    code: "api/not-found",
  });
};
