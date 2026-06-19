/**
 * Utilities for consistent date/time handling in Asia/Karachi (Pakistan) timezone.
 */

/**
 * Gets the current date and time specifically in Karachi timezone.
 * Returns a Date object.
 */
export const getKarachiNow = () => {
    // This creates a date object that represents the current time shifted to Karachi
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    const parts = formatter.formatToParts(now);
    const dateMap = {};
    parts.forEach(({ type, value }) => {
        dateMap[type] = value;
    });

    return new Date(
        `${dateMap.year}-${dateMap.month}-${dateMap.day}T${dateMap.hour}:${dateMap.minute}:${dateMap.second}`
    );
};

/**
 * Gets today's date in YYYY-MM-DD format as per Karachi time.
 */
export const getKarachiTodayISO = () => {
    const now = getKarachiNow();
    return now.toISOString().split('T')[0];
};

/**
 * Converts any date date/string to YYYY-MM-DD in Karachi timezone
 * @param {Date|string} date 
 * @returns {string} YYYY-MM-DD
 */
export const toKarachiDateISO = (date) => {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(d);
};

/**
 * Formats a date string or object to a human-readable PKT string.
 * @param {Date|string} date 
 * @param {boolean} includeTime 
 */
export const formatToPKT = (date, includeTime = false) => {
    if (!date) return 'N/A';
    const d = typeof date === 'string' ? new Date(date) : date;

    const options = {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    };

    if (includeTime) {
        options.hour = '2-digit';
        options.minute = '2-digit';
        options.hour12 = true;
    }

    return new Intl.DateTimeFormat('en-US', options).format(d);
};

/**
 * Compares a check-out or check-in date with Karachi "today".
 * Useful for filtering upcoming vs history bookings.
 */
export const isBeforeKarachiToday = (dateString) => {
    const today = getKarachiTodayISO();
    const targetDate = new Date(dateString).toISOString().split('T')[0];
    return targetDate < today;
};

/**
 * Calculates hours difference between Karachi "now" and a target date.
 */
export const getHoursFromKarachiNow = (targetDate) => {
    const now = getKarachiNow();
    const target = new Date(targetDate);
    const diffMs = target - now;
    return diffMs / (1000 * 60 * 60);
};
