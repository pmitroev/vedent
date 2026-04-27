/**
 * Schedule configuration for the dental clinic (frontend mirror).
 * 
 * Working days: Monday–Friday
 * - Monday & Friday: 08:00 – 13:00 (last slot start), workday ends 13:30
 * - Tuesday, Wednesday, Thursday: 13:30 – 18:30 (last slot start), workday ends 19:00
 * - Weekends: closed
 */

export interface DaySchedule {
  isWorkingDay: boolean;
  startTime: string | null;
  lastSlotStart: string | null;
  workdayEndTime: string | null;
}

/**
 * Returns the schedule for a given weekday (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
 */
export function getScheduleForWeekday(weekday: number): DaySchedule {
  // Monday = 1, Friday = 5
  if (weekday === 1 || weekday === 5) {
    return {
      isWorkingDay: true,
      startTime: '08:00',
      lastSlotStart: '13:00',
      workdayEndTime: '13:30',
    };
  }
  // Tuesday = 2, Wednesday = 3, Thursday = 4
  if (weekday >= 2 && weekday <= 4) {
    return {
      isWorkingDay: true,
      startTime: '13:30',
      lastSlotStart: '18:30',
      workdayEndTime: '19:00',
    };
  }
  // Weekend (Saturday = 6, Sunday = 0)
  return {
    isWorkingDay: false,
    startTime: null,
    lastSlotStart: null,
    workdayEndTime: null,
  };
}

/**
 * Returns the schedule for a specific Date object.
 */
export function getScheduleForDate(date: Date): DaySchedule {
  return getScheduleForWeekday(date.getDay());
}

/**
 * Given the current date/time, returns the target date for the admin Home summary.
 * - If today is a working day and current time < workdayEndTime -> today
 * - Otherwise -> next working day
 */
export function getAdminHomeTargetDate(now: Date): Date {
  const schedule = getScheduleForDate(now);

  if (schedule.isWorkingDay && schedule.workdayEndTime) {
    const [endHour, endMin] = schedule.workdayEndTime.split(':').map(Number);
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();

    // If current time is before workday end, show today
    if (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
      return now;
    }
  }

  // Otherwise, find the next working day
  return getNextWorkingDay(now);
}

/**
 * Returns the next working day after the given date.
 */
export function getNextWorkingDay(date: Date): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + 1);

  // Keep advancing until we hit a working day
  while (!getScheduleForDate(next).isWorkingDay) {
    next.setDate(next.getDate() + 1);
  }

  return next;
}

/**
 * Formats a Date to YYYY-MM-DD string.
 */
export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks if two dates are the same calendar day.
 */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
