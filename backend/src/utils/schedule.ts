/**
 * Schedule configuration for the dental clinic.
 * 
 * Working days: Monday–Friday
 * - Monday & Friday: 08:00 – 13:00 (last slot start)
 * - Tuesday, Wednesday, Thursday: 13:30 – 18:30 (last slot start)
 * - Weekends: closed
 * 
 * Slot interval: 30 minutes
 */

export interface DaySchedule {
  isWorkingDay: boolean;
  startTime: string | null;      // HH:MM
  lastSlotStart: string | null;  // HH:MM (last appointment start time)
  workdayEndTime: string | null; // HH:MM (lastSlotStart + 30 min)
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
 * Generates all 30-minute slot start times from startTime to lastSlotStart (inclusive).
 * Returns empty array if not a working day.
 */
export function generateSlots(schedule: DaySchedule): string[] {
  if (!schedule.isWorkingDay || !schedule.startTime || !schedule.lastSlotStart) {
    return [];
  }

  const slots: string[] = [];
  const [startHour, startMin] = schedule.startTime.split(':').map(Number);
  const [endHour, endMin] = schedule.lastSlotStart.split(':').map(Number);

  let hour = startHour;
  let minute = startMin;

  while (hour < endHour || (hour === endHour && minute <= endMin)) {
    slots.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
    minute += 30;
    if (minute >= 60) {
      minute -= 60;
      hour += 1;
    }
  }

  return slots;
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
