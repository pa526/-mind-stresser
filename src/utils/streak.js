/**
 * Pure streak calculation helpers — extracted for testability.
 */

/**
 * @param {string|null} lastDate - YYYY-MM-DD
 * @param {string} todayStr - YYYY-MM-DD
 * @returns {boolean}
 */
export function isYesterday(lastDate, todayStr) {
  if (!lastDate) return false;
  const today = new Date(todayStr);
  const last = new Date(lastDate);
  today.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);
  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));
  return diffDays === 1;
}

/**
 * @param {number} currentCount
 * @param {string|null} lastDate
 * @param {string} todayStr
 * @returns {number}
 */
export function calculateStreak(currentCount, lastDate, todayStr) {
  if (lastDate === todayStr) {
    return currentCount === 0 ? 1 : currentCount;
  }
  if (isYesterday(lastDate, todayStr) || lastDate === null) {
    return currentCount + 1;
  }
  return 1;
}
