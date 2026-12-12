/**
 * Результат выполнения операции в стиле "discriminated union".
 *
 * Используется вместо исключений для **ожидаемых** бизнес-исходов
 * (неверный код, занятый email и т.п.). Непредвидённые/системные ошибки
 * пробрасываются через `throw` и обрабатываются централизованным
 * error-handler'ом.
 *
 * @typeParam R - тип успешного результата
 * @typeParam E - тип причины отказа (доменная ошибка)
 *
 * @example
 * ```ts
 * const result: Result<string, SignUpError> = { ok: true, result: token };
 * if (result.ok) { ... } else { console.log(result.error.code); }
 * ```
 */
type Result<R, E> = { ok: true; result: R } | { ok: false; error: E };

/**
 * Тип-хелпер: извлекает тип успеха из {@link Result}.
 *
 * @typeParam T - тип Result
 */
type OkType<T> = T extends Result<infer R, unknown> ? R : never;

/**
 * Тип-хелпер: извлекает тип ошибки из {@link Result}.
 *
 * @typeParam T - тип Result
 */
type ErrorType<T> = T extends Result<unknown, infer E> ? E : never;

export type { Result, OkType, ErrorType };
