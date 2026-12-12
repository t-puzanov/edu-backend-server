/**
 * Порт работы со временем.
 * Абстракция нужна для детерминированного тестирования use cases
 * (в тестах подменяется фиксированной датой).
 */
abstract class DateUtil {
    /**
     * Прибавляет секунды к дате.
     *
     * @param date - исходная дата
     * @param seconds - количество секунд (может быть отрицательным)
     * @returns новая дата
     */
    abstract addSeconds(date: Date, seconds: number): Date;

    /**
     * Текущий момент времени.
     *
     * @returns текущая дата
     */
    abstract now(): Date;
}

export { DateUtil };
