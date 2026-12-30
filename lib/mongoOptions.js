import { ServerApiVersion } from "mongodb";

/**
 * Atlas / mongodb+srv: use Stable API (matches MongoClient options in Atlas samples).
 * Local mongodb://: omit serverApi (older servers may not support it).
 */
export function mongooseConnectOptions(uri) {
  if (typeof uri === "string" && uri.startsWith("mongodb+srv://")) {
    return {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    };
  }
  return {};
}
