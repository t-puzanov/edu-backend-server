import type { Handler, Request, Response } from "express";

import * as z from "zod";

import container from "../../../container";

import { SignUpWithEmail } from "../../../../core/useCases/SignUpWithEmail";
import { authenticationMethodSchema } from "../../../zodSchemas/authentication/authenticationMethod";
import {
    emailIdentifierSchema,
    identifierSchema,
} from "../../../zodSchemas/authentication/identifier";
import { AppConfigToken } from "../../../../core/AppConfig";

const requestBodySchema = z.object({
    authenticationMethod: authenticationMethodSchema,
    identifier: identifierSchema,
    authenticationCode: z.string(),
});

type RequestBody = z.infer<typeof requestBodySchema>;

async function signUpWithEmail(body: RequestBody, req: Request, res: Response) {
    const identifier = await emailIdentifierSchema.parse(body.identifier);

    const result = await container.get(SignUpWithEmail).execute({
        authenticationCode: body.authenticationCode,
        emailAddress: identifier.emailAddress,
    });

    if (result.ok) {
        res.cookie("session_token", result, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: container.get(AppConfigToken).sessionTokenTTL * 1000,
            path: "/"
        });

        res.status(200).json({ ok: true, result: null });
    } else {
        res.status(400).json({ ok: false, reason: result.reason });
    }
}

export const post: Handler = async (req: Request, res: Response) => {
    const body = await requestBodySchema.parseAsync(req.body);

    switch (body.authenticationMethod) {
        case "email":
            return await signUpWithEmail(body, req, res);
    }
};
