import type { Handler, Request, Response } from "express";

import * as z from "zod";
import { authenticationMethodSchema } from "../../../zodSchemas/authentication/authenticationMethod";
import {
    identifierSchema,
    emailIdentifierSchema,
} from "../../../zodSchemas/authentication/identifier";

import container from "../../../container";

import SendEmailWithAuthenticationCode from "../../../../core/useCases/SendEmailWithAuthenticationCode";

const requestBodySchema = z.object({
    authenticationMethod: authenticationMethodSchema,
    identifier: identifierSchema,
});

type RequestBody = z.infer<typeof requestBodySchema>;

async function sendCodeWithEmail(body: RequestBody, req: Request, res: Response) {
    const identifier = await emailIdentifierSchema.parse(body.identifier);

    const result = await container.get(SendEmailWithAuthenticationCode).execute({
        emailAddress: identifier.emailAddress,
        purpose: "signUp",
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
