/**
 * Базовый контракт use case (команды/запроса) в терминах Clean Architecture.
 *
 * Каждый сценарий бизнес-логики — отдельный класс, реализующий этот
 * интерфейс. Это даёт: единый способ вызова, простоту тестирования и
 * возможность оркестрации/логгирования на уровне DI-контейнера.
 *
 * @typeParam TRequest - входные данные сценария
 * @typeParam TResponse - результат (обычно {@link Result})
 */
interface UseCase<TRequest, TResponse> {
    /**
     * Выполняет сценарий.
     *
     * @param request - входные данные
     * @returns результат выполнения; ожидаемые бизнес-ошибки возвращаются
     * через `Result`, непредвиденные — выбрасываются
     */
    execute(request: TRequest): Promise<TResponse>;
}

export type { UseCase };
