import { Types } from "mongoose";

type SerializedMongoose<T> = T extends Types.ObjectId
  ? string
  : T extends Date
  ? string
  : T extends Array<infer U>
  ? SerializedMongoose<U>[]
  : T extends object
  ? { [K in keyof T]: SerializedMongoose<T[K]> }
  : T;

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

export const serializeMongoose = <T>(doc: T): SerializedMongoose<T> => {
  const seen = new WeakMap<object, unknown>();

  const visit = (value: unknown): unknown => {
    if (value instanceof Types.ObjectId) {
      return value.toString();
    }

    if (value instanceof Date) {
      return value.toISOString();
    }

    if (Array.isArray(value)) {
      return value.map((item) => visit(item));
    }

    if (isPlainObject(value)) {
      if (seen.has(value)) {
        return seen.get(value);
      }

      const result: Record<string, unknown> = {};
      seen.set(value, result);

      for (const [key, nestedValue] of Object.entries(value)) {
        result[key] = visit(nestedValue);
      }

      return result;
    }

    return value;
  };

  return visit(doc) as SerializedMongoose<T>;
};

export const omitId = <T extends object>(obj: T) => {
  const { id, ...rest } = obj as T & { id?: unknown };
  return rest;
};
