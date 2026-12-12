import * as z from "zod";

/**
 * Поддерживаемые способы аутентификации.
 * При добавлении нового канала (например, phone) — расширить enum
 * и соответствующие identifier-схемы.
 */
export const authenticationMethodSchema = z.enum(["email"]);
