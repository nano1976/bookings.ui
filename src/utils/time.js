/**
 * Given an string representation of a time, return the minutes amount.
 *
 * @param {string} time "09:30"
 * @returns {number} 570
 */
const getMinutes = (stringTime) => {
  const [hours, minutes] = stringTime.split(":").map(Number);
  const minutesTotal = hours * 60 + minutes;

  return minutesTotal;
};

/**
 * Get the amount of times per day
 *
 * @param {string} firstTime 10:00
 * @param {string} lastTime  13:00
 * @param {number} bookingDuration 60
 * @returns number 10:00 11:00 12:00 13:00 => 4
 */
const getTimesAmountPerDay = (firstTime, lastTime, bookingDuration) => {
  const firstTimeMinutes = getMinutes(firstTime);
  const lastTimeMinutes = getMinutes(lastTime);

  return (lastTimeMinutes - firstTimeMinutes) / bookingDuration + 1;
};

/**
 * Get the time formatted in "HH:mm" for a given number of minutes.
 *
 * @param {number} timeMinutes 630
 * @returns string "10:30"
 */
const minutesToTime = (timeMinutes) => {
  const hours = Math.floor(timeMinutes / 60);
  const minutes = timeMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}`;
};

module.exports = {
  getMinutes,
  getTimesAmountPerDay,
  minutesToTime,
};
