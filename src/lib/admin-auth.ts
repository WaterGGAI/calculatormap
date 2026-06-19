import { timingSafeEqual } from "node:crypto";

const MAX_CREDENTIAL_LENGTH = 1024;

function toLatin1Buffer(value: string) {
  // Buffer.from("string", "latin1") is the inverse of btoa(...) for ASCII-safe
  // content. We deliberately cap length to avoid DoS and to keep the length
  // surface small before timingSafeEqual runs.
  return Buffer.from(value.slice(0, MAX_CREDENTIAL_LENGTH), "latin1");
}

export function decodeBasicAuthHeader(authorization: string | null | undefined) {
  if (!authorization || !authorization.startsWith("Basic ")) {
    return null;
  }

  const encoded = authorization.slice(6).trim();

  if (encoded.length === 0 || encoded.length > MAX_CREDENTIAL_LENGTH) {
    return null;
  }

  try {
    const decoded = Buffer.from(encoded, "base64").toString("latin1");
    const separatorIndex = decoded.indexOf(":");

    if (separatorIndex === -1) {
      return null;
    }

    return {
      username: decoded.slice(0, separatorIndex),
      password: decoded.slice(separatorIndex + 1)
    };
  } catch {
    return null;
  }
}

function constantTimeFalse() {
  // Burn a fixed amount of time and return false. Used whenever we already
  // know the answer is "no" but want to avoid giving the caller a free timing
  // signal that they tripped the early-exit path.
  const filler = Buffer.alloc(64, 7);
  const filler2 = Buffer.alloc(64, 7);
  timingSafeEqual(filler, filler2);
  return false;
}

/**
 * Constant-time comparison of an HTTP Basic credential header against the
 * configured ADMIN_USERNAME / ADMIN_PASSWORD pair. Returns false on any
 * structural problem (missing env, malformed header, length mismatch) so
 * timing differences only ever reveal "we declined".
 */
export async function timingSafeEqualStrings(authorization: string | null | undefined) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    return constantTimeFalse();
  }

  const credentials = decodeBasicAuthHeader(authorization);

  if (!credentials) {
    return constantTimeFalse();
  }

  const expected = toLatin1Buffer(`${username}:${password}`);
  const provided = toLatin1Buffer(`${credentials.username}:${credentials.password}`);

  if (expected.length !== provided.length) {
    return constantTimeFalse();
  }

  return timingSafeEqual(expected, provided);
}

export async function requireAdminAuth(authorization: string | null | undefined) {
  return timingSafeEqualStrings(authorization);
}
