// Runs MongoDB on 127.0.0.1:27017 for local development, persisted in .localdb/.
// It's a single-node replica set because Better Auth uses transactions (Atlas already is one).
// No install needed — the binary is downloaded on first run.
import { mkdirSync } from "node:fs";
import { MongoMemoryReplSet } from "mongodb-memory-server";

const dbPath = new URL("../.localdb", import.meta.url).pathname;
mkdirSync(dbPath, { recursive: true });

const replSet = await MongoMemoryReplSet.create({
  replSet: { name: "rs0", count: 1, storageEngine: "wiredTiger" },
  instanceOpts: [{ port: 27017, ip: "127.0.0.1", dbPath }],
});
console.log("MongoDB ready at mongodb://127.0.0.1:27017/unlockzo?replicaSet=rs0  (data in .localdb/)");

const stop = async () => {
  await replSet.stop({ doCleanup: false });
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
