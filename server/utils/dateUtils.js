/**
 * Utilities for consistent date/time handling in Asia/Karachi (Pakistan) timezone.
 */

/**
 * Gets the current date and time specifically in Karachi timezone.
 * Returns a Date object.
 */
export const getKarachiNow = () => {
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

    // Note: This creates a "fake" local date that matches Karachi's wall clock.
    // Useful for local comparisons.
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
 * Formats a date string or object to a human-readable PKT string.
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

export default {
    getKarachiNow,
    getKarachiTodayISO,
    formatToPKT
};
