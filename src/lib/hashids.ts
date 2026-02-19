import Hashids from "hashids";
import { env } from "./env";

export function encode(prefix: string, id: number) {
  const hashids = new Hashids(
    `${prefix}${env.HASH_ID_SALT}`,
    5,
    "0123456789abcdefghijklmnopqrstuvwxyz"
  );
  return hashids.encode(id);
}

export function decode(prefix: string, hash: string) {
  const hashids = new Hashids(
    `${prefix}${env.HASH_ID_SALT}`,
    5,
    "0123456789abcdefghijklmnopqrstuvwxyz"
  );
  return hashids.decode(hash.toLowerCase());
}
