export function debounce<Func extends (...args: any[]) => void>(
  func: Func,
  wait: number,
): (...args: Parameters<Func>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<Func>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export const getEndMinTime = (endDate: Date | null, startDate: Date | null) => {
  if (!endDate || !startDate) return new Date(new Date().setHours(0, 0, 0, 0));
  const isSameDay =
    endDate.getFullYear() === startDate.getFullYear() &&
    endDate.getMonth() === startDate.getMonth() &&
    endDate.getDate() === startDate.getDate();

  if (!isSameDay) {
    return new Date(new Date().setHours(0, 0, 0, 0));
  }

  return new Date(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate(),
    startDate.getHours(),
    startDate.getMinutes(),
    0,
    0,
  );
};

export const getStartMaxTime = (
  startDate: Date | null,
  endDate: Date | null,
) => {
  if (!startDate || !endDate)
    return new Date(new Date().setHours(23, 45, 0, 0));

  const isSameDay =
    startDate.getFullYear() === endDate.getFullYear() &&
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getDate() === endDate.getDate();

  if (!isSameDay) {
    return new Date(new Date().setHours(23, 45, 0, 0));
  }

  return new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
    endDate.getHours(),
    endDate.getMinutes(),
    0,
    0,
  );
};

export const getStartMaxDate = (eventEnd: Date, vremeDo: Date | null): Date => {
  if (vremeDo && vremeDo < eventEnd) {
    return vremeDo;
  }
  return eventEnd;
};

export const getStartMinTime = (
  selectedDate: Date | null,
  eventStart: Date,
): Date => {
  if (!selectedDate) return new Date(0, 0, 0, 0, 0); // 00:00

  const isSameDay =
    selectedDate.getFullYear() === eventStart.getFullYear() &&
    selectedDate.getMonth() === eventStart.getMonth() &&
    selectedDate.getDate() === eventStart.getDate();

  return isSameDay ? eventStart : new Date(0, 0, 0, 0, 0);
};

export const getEndMinDate = (eventStart: Date, vremeOd: Date | null): Date => {
  if (vremeOd && vremeOd > eventStart) {
    return vremeOd;
  }
  return eventStart;
};

export const getEndMaxTime = (
  selectedDate: Date | null,
  eventEnd: Date,
): Date => {
  if (!selectedDate) return new Date(0, 0, 0, 23, 45); // default

  const isSameDay =
    selectedDate.getFullYear() === eventEnd.getFullYear() &&
    selectedDate.getMonth() === eventEnd.getMonth() &&
    selectedDate.getDate() === eventEnd.getDate();

  return isSameDay ? eventEnd : new Date(0, 0, 0, 23, 45);
};
