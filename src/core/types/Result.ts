type Result<R, E> = { ok: true; result: R } | { ok: false; reason: E };

export type { Result };
