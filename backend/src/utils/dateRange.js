const DAY_MS = 24 * 60 * 60 * 1000;

export const startOfDay = (date = new Date()) => {
  const value = new Date(date);
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
};

export const endOfDay = (date = new Date()) => {
  const value = startOfDay(date);
  value.setHours(23, 59, 59, 999);
  return value;
};

export const startOfWeek = (date = new Date()) => {
  const value = startOfDay(date);
  const day = value.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  value.setDate(value.getDate() + diff);
  return value;
};

export const endOfWeek = (date = new Date()) => {
  const value = startOfWeek(date);
  value.setDate(value.getDate() + 6);
  value.setHours(23, 59, 59, 999);
  return value;
};

export const addDays = (date, count) => {
  const value = new Date(date);
  value.setDate(value.getDate() + count);
  return value;
};

const padDatePart = (value) => `${value}`.padStart(2, '0');

export const toDateKey = (date) => {
  const value = startOfDay(date);
  return `${value.getFullYear()}-${padDatePart(value.getMonth() + 1)}-${padDatePart(value.getDate())}`;
};

export const resolveDateRange = ({ range = 'week', startDate, endDate } = {}) => {
  const now = new Date();

  if (range === 'custom' && startDate && endDate) {
    return {
      range,
      startDate: startOfDay(startDate),
      endDate: endOfDay(endDate)
    };
  }

  if (range === 'today') {
    return {
      range,
      startDate: startOfDay(now),
      endDate: endOfDay(now)
    };
  }

  if (range === 'month') {
    return {
      range,
      startDate: new Date(now.getFullYear(), now.getMonth(), 1),
      endDate: endOfDay(now)
    };
  }

  return {
    range: 'week',
    startDate: startOfWeek(now),
    endDate: endOfDay(now)
  };
};

export const resolveWeekRange = (weekStart) => {
  const startDate = weekStart ? startOfWeek(new Date(weekStart)) : startOfWeek(new Date());
  return {
    startDate,
    endDate: endOfWeek(startDate)
  };
};

export const buildDaySeries = (startDate, endDate) => {
  const days = [];
  for (let cursor = startOfDay(startDate); cursor <= endOfDay(endDate); cursor = addDays(cursor, 1)) {
    days.push({
      date: toDateKey(cursor),
      label: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
      productiveSeconds: 0,
      unproductiveSeconds: 0,
      neutralSeconds: 0,
      totalSeconds: 0
    });

    if (days.length > 370) {
      break;
    }
  }
  return days;
};

export const daysBetween = (startDate, endDate) => {
  const start = startOfDay(startDate).getTime();
  const end = startOfDay(endDate).getTime();
  return Math.max(0, Math.round((end - start) / DAY_MS));
};
