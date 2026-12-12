import * as z from "zod";

export const emailIdentifierSchema = z.object({
    emailAddress: z.email(),
});

export const identifierSchema = z.union([emailIdentifierSchema]);
