import { pbkdf2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const deriveKey = promisify(pbkdf2);
const SALT_LENGTH = 16;
const KEY_LENGTH = 64;
const CURRENT_ITERATIONS = 600_000;
const LEGACY_ITERATIONS = 1_000;
const HASH_ALGORITHM = "sha512";
const HASH_VERSION = "pbkdf2-sha512";

type ParsedHash = {
  salt: string;
  hash: Buffer;
  iterations: number;
  needsRehash: boolean;
};

export type PasswordVerification = {
  isValid: boolean;
  needsRehash: boolean;
};

const parseHash = (storedPassword: string): ParsedHash | null => {
  const currentParts = storedPassword.split("$");

  if (
    currentParts.length === 4 &&
    currentParts[0] === HASH_VERSION &&
    currentParts[1] === String(CURRENT_ITERATIONS)
  ) {
    const [, , salt, hash] = currentParts;
    if (
      !salt ||
      !hash ||
      !new RegExp(`^[\\da-f]{${SALT_LENGTH * 2}}$`, "i").test(salt) ||
      !new RegExp(`^[\\da-f]{${KEY_LENGTH * 2}}$`, "i").test(hash)
    ) {
      return null;
    }

    return {
      salt,
      hash: Buffer.from(hash, "hex"),
      iterations: CURRENT_ITERATIONS,
      needsRehash: false,
    };
  }

  const legacyParts = storedPassword.split(":");
  if (legacyParts.length !== 2) return null;

  const [salt, hash] = legacyParts;
  if (
    !salt ||
    !hash ||
    !new RegExp(`^[\\da-f]{${SALT_LENGTH * 2}}$`, "i").test(salt) ||
    !new RegExp(`^[\\da-f]{${KEY_LENGTH * 2}}$`, "i").test(hash)
  ) {
    return null;
  }

  return {
    salt,
    hash: Buffer.from(hash, "hex"),
    iterations: LEGACY_ITERATIONS,
    needsRehash: true,
  };
};

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_LENGTH).toString("hex");
  const hash = await deriveKey(
    password,
    salt,
    CURRENT_ITERATIONS,
    KEY_LENGTH,
    HASH_ALGORITHM,
  );

  return `${HASH_VERSION}$${CURRENT_ITERATIONS}$${salt}$${hash.toString("hex")}`;
};

export const verifyPassword = async (
  password: string,
  storedPassword: string,
): Promise<PasswordVerification> => {
  const parsedHash = parseHash(storedPassword);
  if (!parsedHash) return { isValid: false, needsRehash: false };

  const candidateHash = await deriveKey(
    password,
    parsedHash.salt,
    parsedHash.iterations,
    parsedHash.hash.length,
    HASH_ALGORITHM,
  );
  const isValid =
    candidateHash.length === parsedHash.hash.length &&
    timingSafeEqual(candidateHash, parsedHash.hash);

  return {
    isValid,
    needsRehash: isValid && parsedHash.needsRehash,
  };
};
