import type { FactoryUnit } from "./types";
import { contentDigest, hubUnit, validateUnit } from "./validation";
/** Defense in depth: status alone is not publication provenance. Private metadata never leaves this provider. */
export function publishedUnits(
  all: readonly FactoryUnit[],
  subjectId: string,
  language: "kk" | "ru",
  at: string,
) {
  return all
    .filter(
      (u) =>
        u.status === "published" &&
        u.subjectId === subjectId &&
        u.language === language,
    )
    .filter((u) => {
      const publish = [...u.reviewMetadata]
          .reverse()
          .find((r) => r.operation === "publish"),
        approve = [...u.reviewMetadata]
          .reverse()
          .find((r) => r.operation === "approve");
      return (
        publish &&
        approve &&
        publish.actorKind === "founder" &&
        approve.actorKind === "founder" &&
        publish.contentDigest === contentDigest(u) &&
        approve.contentDigest === contentDigest(u) &&
        validateUnit(u, [], at).errors.length === 0
      );
    })
    .map(hubUnit);
}
