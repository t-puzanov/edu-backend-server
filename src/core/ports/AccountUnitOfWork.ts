import type { UserRepository } from "./UserRepository";
import type { UserEmailRepository } from "./UserEmailRepository";
import type { UserNicknameRepository } from "./UserNicknameRepository";

/**
 * Набор портов репозиториев, привязанных к одной транзакции БД.
 * Передаётся в колбэк {@link AccountUnitOfWork.execute}.
 */
interface AccountUnitOfWorkPorts {
    userRepository: UserRepository;
    userNicknameRepository: UserNicknameRepository;
    userEmailRepository: UserEmailRepository;
}

/**
 * Порт Unit of Work (паттерн из Domain-Driven Design).
 *
 * Гарантивает, что все операции внутри `operation` выполняются в одной
 * транзакции и атомарно: либо все записи закоммичены, либо ни одной.
 * Ядро не знает, как именно реализована транзакция (Drizzle/PG — детали инфраструктуры).
 */
abstract class AccountUnitOfWork {
    /**
     * Выполняет операцию в рамках одной транзакции.
     *
     * @typeParam T - тип возвращаемого значения операции
     * @param operation - колбэк, получающий транзакционные порты
     * @returns результат операции; при исключении транзакция откатывается
     */
    abstract execute<T>(operation: (ports: AccountUnitOfWorkPorts) => Promise<T>): Promise<T>;
}

export { AccountUnitOfWork };

export type { AccountUnitOfWorkPorts };
