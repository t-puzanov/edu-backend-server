abstract class DateUtil {
    abstract addSeconds(date: Date, seconds: number): Date;
    abstract now(): Date;
}

export { DateUtil };
