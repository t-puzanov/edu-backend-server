import { Container } from "@needle-di/core";

import { AppConfigToken } from "../core/AppConfig";
import { appConfig } from "../config";

import { db, dbToken } from "./db";

import { authenticationCodeStorageKeyvToken } from "./adapters/AuthenticationCodeStorageImpl";
import Keyv from "keyv";

import { AccountUnitOfWork } from "../core/ports/AccountUnitOfWork";
import { AccountUnitOfWorkImpl } from "./adapters/AccountUnitOfWorkImpl";

import { AuthenticationCodeEmailSender } from "../core/ports/AuthenticationCodeEmailSender";
import { AuthenticationCodeEmailSenderImpl } from "./adapters/AuthenticationCodeEmailSenderImpl";

import { AuthenticationCodeGenerator } from "../core/ports/AuthenticationCodeGenerator";
import { AuthenticationCodeGeneratorImpl } from "./adapters/AuthenticationCodeGeneratorImpl";

import { AuthenticationCodeStorage } from "../core/ports/AuthenticationCodeStorage";
import { AuthenticationCodeStorageImpl } from "./adapters/AuthenticationCodeStorageImpl";

import { NicknameGenerator } from "../core/ports/NicknameGenerator";
import { NicknameGeneratorImpl } from "./adapters/NicknameGenerator";

import { UserRepository } from "../core/ports/UserRepository";
import UserRepositoryImpl from "./adapters/UserRepositoryImpl";

import { UserEmailRepository } from "../core/ports/UserEmailRepository";
import UserEmailRepositoryImpl from "./adapters/UserEmailRepositoryImpl";

import { UserNicknameRepository } from "../core/ports/UserNicknameRepository";
import { UserNicknameRepositoryImpl } from "./adapters/UserNicknameRepositoryImpl";

import { SessionRepository } from "../core/ports/SessionRepository";
import { SessionRepositoryImpl } from "./adapters/SessionRepositoryImpl";
import { DateUtil } from "../core/ports/DateUtil";
import { DateUtilImpl } from "./adapters/DateUtilImpl";

const container = new Container();

container.bind({
    provide: AppConfigToken,
    useValue: appConfig,
});

container.bind({
    provide: dbToken,
    useValue: db,
});

container.bind({
    provide: authenticationCodeStorageKeyvToken,
    useValue: new Keyv(),
});

container.bind({
    provide: AuthenticationCodeEmailSender,
    useExisting: AuthenticationCodeEmailSenderImpl,
});

container.bind({
    provide: AuthenticationCodeGenerator,
    useExisting: AuthenticationCodeGeneratorImpl,
});

container.bind({ provide: DateUtil, useExisting: DateUtilImpl });

container.bind({ provide: AuthenticationCodeStorage, useExisting: AuthenticationCodeStorageImpl });

container.bind({ provide: NicknameGenerator, useExisting: NicknameGeneratorImpl });

container.bind({ provide: UserRepository, useExisting: UserRepositoryImpl });

container.bind({ provide: UserEmailRepository, useExisting: UserEmailRepositoryImpl });

container.bind({ provide: UserNicknameRepository, useExisting: UserNicknameRepositoryImpl });

container.bind({ provide: SessionRepository, useExisting: SessionRepositoryImpl });

container.bind({ provide: AccountUnitOfWork, useExisting: AccountUnitOfWorkImpl });

export default container;
