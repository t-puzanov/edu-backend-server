interface UseCase<TRequest, TResponse> {
    execute(request: TRequest): Promise<TResponse>;
}

export type { UseCase };
