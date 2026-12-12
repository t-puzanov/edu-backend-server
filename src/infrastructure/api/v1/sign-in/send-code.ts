import type { Handler, Request, Response } from "express";

import * as z from "zod";

import container from "../../../container";
import SendEmailWithAuthenticationCode from "../../../../core/useCases/SendEmailWithAuthenticationCode";

const emailIdentifierSchema = z.object({
    emailAddress: z.email(),
});

const requestBodySchema = z.object({
    authenticationMethod: z.enum(["email"]),
    identifier: z.union([emailIdentifierSchema]),
});

type RequestBody = z.infer<typeof requestBodySchema>;

async function sendCodeWithEmail(body: RequestBody, req: Request, res: Response) {
    const identifier = await emailIdentifierSchema.parse(body.identifier);

    const result = await container.get(SendEmailWithAuthenticationCode).execute({
        emailAddress: identifier.emailAddress,
        purpose: "signIn",
    });

    return res.status(result.ok ? 200 : 400).send(result);
}

export const post: Handler = async (req: Request, res: Response) => {
    const body = await requestBodySchema.parseAsync(req.body);

    switch (body.authenticationMethod) {
        case "email":
            return await sendCodeWithEmail(body, req, res);
    }
};
