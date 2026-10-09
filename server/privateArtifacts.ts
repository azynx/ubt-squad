import type { RequestHandler } from "express";
/** Server bundle/maps and private editorial sources must never be public static assets,
 * including Vite's development /@fs surface and encoded traversal-shaped paths. */
export const blockPrivateArtifacts: RequestHandler = (req, res, next) => {
  let decoded: string;
  try {
    decoded = decodeURIComponent(req.path).replaceAll("\\", "/");
  } catch {
    res.sendStatus(400);
    return;
  }
  if (
    /(?:^|\/)(?:server(?:\/|\.ts(?:$|\?)|\.cjs(?:\.map)?$)|scripts\/|docs\/(?:content-factory|history\/quarantine)\/)/i.test(
      decoded,
    ) ||
    /(?:^|\/)pilot-drafts\.json$/i.test(decoded)
  ) {
    res.sendStatus(404);
    return;
  }
  next();
};
