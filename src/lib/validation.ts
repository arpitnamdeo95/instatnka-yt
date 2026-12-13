import { z } from "zod";

/**
 * PostgreSQL-compatible 36-char hex UUID validator.
 * Unlike Zod v4's strict RFC 9562 `.uuid()`, this accepts both standard v4 UUIDs
 * and deterministic seed UUIDs (e.g. `11111111-1111-1111-1111-111111111111`).
 */
export const PG_UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export const pgUuid = () => z.string().trim().regex(PG_UUID_REGEX, "Invalid ID format");
