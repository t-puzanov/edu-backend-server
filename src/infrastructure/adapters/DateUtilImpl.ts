import { injectable } from "@needle-di/core";
import { addSeconds } from "date-fns";

import { DateUtil } from "../../core/ports/DateUtil";

@injectable()
class DateUtilImpl extends DateUtil {
    override now(): Date {
        return new Date();
    }

    override addSeconds(date: Date, seconds: number): Date {
        return addSeconds(date, seconds);
    }
}

export { DateUtilImpl };
