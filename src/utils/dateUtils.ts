/**
 * Date utility functions for Korea Standard Time (KST - Asia/Seoul)
 */

/**
 * Returns today's Date object adjusted to KST
 */
export function getTodayKST(): Date {
  const now = new Date();
  const seoulTime = now.toLocaleString("en-US", { timeZone: "Asia/Seoul" });
  return new Date(seoulTime);
}

/**
 * Formats a Date object into "M월 d일 d요일" (e.g. "5월 15일 금요일")
 */
export function formatKoreanDate(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const days = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  const dayOfWeek = days[date.getDay()];
  return `${month}월 ${day}일 ${dayOfWeek}`;
}

/**
 * Formats a Date object into "YYYYMMDD"
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

/**
 * Returns an array of Date objects for Monday through Friday of the week containing the reference date
 */
export function getWeekDates(referenceDate: Date): Date[] {
  const current = new Date(referenceDate);
  const day = current.getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday
  
  // Calculate difference to Monday
  const mondayOffset = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(current);
  monday.setDate(current.getDate() + mondayOffset);
  
  const weekDates: Date[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    weekDates.push(d);
  }
  return weekDates;
}

/**
 * Checks if a Date object is Saturday or Sunday
 */
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

/**
 * Calculates Month and Week of Month for a given date
 * Standard school notation
 */
export function getWeekOfMonth(date: Date): string {
  const current = new Date(date);
  const year = current.getFullYear();
  const month = current.getMonth() + 1;
  
  // Get first day of the month
  const firstDayOfMonth = new Date(year, current.getMonth(), 1);
  const firstDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sun, 1 is Mon...
  
  const dateDay = current.getDate();
  // Standard Korean web week index formula:
  // (Day of month + Offset of first day - 1) / 7
  const week = Math.ceil((dateDay + firstDayOfWeek - 1) / 7);
  
  return `${month}월 ${week}주차`;
}

/**
 * Determines the default selected date.
 * If today is a weekday (Mon-Fri), return today.
 * If today is Saturday or Sunday, return the nearest next Monday or previous Friday.
 * Saturday -> previous Friday (-1 day).
 * Sunday -> next Monday (+1 day).
 */
export function getDefaultSelectedDate(today: Date): Date {
  const day = today.getDay();
  if (day >= 1 && day <= 5) {
    return today;
  }
  const result = new Date(today);
  if (day === 6) {
    // Saturday -> previous Friday
    result.setDate(today.getDate() - 1);
  } else if (day === 0) {
    // Sunday -> next Monday
    result.setDate(today.getDate() + 1);
  }
  return result;
}

/**
 * Returns Korean short day string ("월", "화", "수", "목", "금") from Date object
 */
export function getKoreanDayOfWeek(date: Date): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return days[date.getDay()];
}
