import * as z from "zod";

export const authenticationMethodSchema = z.enum(["email"]);
