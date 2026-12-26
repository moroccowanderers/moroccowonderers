import dns from "node:dns";
import { MongoClient, type Db, type MongoClientOptions } from "mongodb";
import { attachDatabasePool } from "@vercel/functions";

const initialDnsServers = dns.getServers();
const isLoopbackDns =
  initialDnsServers.length > 0 &&
  initialDnsServers.every((s) => s === "127.0.0.1" || s === "::1");

if (isLoopbackDns) {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

const publicDnsLookup: NonNullable<MongoClientOptions["lookup"]> = (
  hostname,
  opts,
  cb
) => {
  dns.resolve4(hostname, (err, addresses) => {
    if (err || !addresses || addresses.length === 0) {
      dns.lookup(hostname, opts, cb);
      return;
    }
    if (typeof opts === "object" && opts?.all) {
      cb(
        null,
        addresses.map((address) => ({ address, family: 4 }))
      );
      return;
    }
    cb(null, addresses[0], 4);
  });
};

const baseOptions: MongoClientOptions = {
  maxPoolSize: 10,
  minPoolSize: 0,
  maxIdleTimeMS: 60_000,
  serverSelectionTimeoutMS: 8_000,
};

declare global {
  var _mongoClient: MongoClient | undefined;
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env.local (and restart npm run dev) or Vercel Environment Variables."
    );
  }
  return uri;
}

function isDnsOrNetworkError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message || "";
  return /querySrv|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|ENETUNREACH|ESERVFAIL/i.test(
    msg
  );
}

async function connectWithFallback(uri: string): Promise<MongoClient> {
  const primaryOptions: MongoClientOptions = isLoopbackDns
    ? { ...baseOptions, family: 4, lookup: publicDnsLookup }
    : baseOptions;

  const client = new MongoClient(uri, primaryOptions);
  attachDatabasePool(client);

  try {
    await client.connect();
    globalThis._mongoClient = client;
    return client;
  } catch (err) {
    await client.close().catch(() => {});

    // If local/ISP DNS refused SRV or returned unreachable IP, retry once with 1.1.1.1 / 8.8.8.8
    if (!isLoopbackDns && isDnsOrNetworkError(err)) {
      dns.setServers(["1.1.1.1", "8.8.8.8"]);
      const retryClient = new MongoClient(uri, {
        ...baseOptions,
        family: 4,
        lookup: publicDnsLookup,
      });
      attachDatabasePool(retryClient);
      await retryClient.connect();
      globalThis._mongoClient = retryClient;
      return retryClient;
    }

    throw err;
  }
}

export function getMongoClient(): Promise<MongoClient> {
  if (globalThis._mongoClientPromise) {
    return globalThis._mongoClientPromise;
  }

  const uri = getMongoUri();
  const clientPromise = connectWithFallback(uri).catch((error) => {
    globalThis._mongoClient = undefined;
    globalThis._mongoClientPromise = undefined;
    throw error;
  });

  globalThis._mongoClientPromise = clientPromise;
  return clientPromise;
}

export async function getDb(dbName?: string): Promise<Db> {
  const client = await getMongoClient();
  return client.db(
    dbName ?? process.env.MONGODB_DB?.trim() ?? "morocco_wanderers"
  );
}
