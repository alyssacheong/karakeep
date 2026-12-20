interface RelativeDate {
  direction: "newer" | "older";
  amount: number;
  unit: "day" | "week" | "month" | "year";
}

const parseRelativeDate = (date: string): RelativeDate => {
  const match = /^([<>])(\d+)([dwmy])$/.exec(date);
  if (!match) {
    throw new Error(`Invalid relative date format: ${date}`);
  }
  const direction = match[1] === "<" ? "newer" : "older";
  const amount = parseInt(match[2], 10);
  const unit = {
    d: "day",
    w: "week",
    m: "month",
    y: "year",
  }[match[3]] as "day" | "week" | "month" | "year";
  return { direction, amount, unit };
};

const toAbsoluteDate = (relativeDate: RelativeDate): Date => {
  const date = new Date();
  switch (relativeDate.unit) {
    case "day":
      date.setDate(date.getDate() - relativeDate.amount);
      break;
    case "week":
      date.setDate(date.getDate() - relativeDate.amount * 7);
      break;
    case "month":
      date.setMonth(date.getMonth() - relativeDate.amount);
      break;
    case "year":
      date.setFullYear(date.getFullYear() - relativeDate.amount);
      break;
  }
  return date;
};

export function startOfDayInTimeZone(dateStr: string, timeZone: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  let guess = Date.UTC(year, month - 1, day);
  const target = guess;
  for (let i = 0; i < 2; i++) {
    const parts: Record<string, string> = {};
    for (const p of fmt.formatToParts(new Date(guess))) parts[p.type] = p.value;
    const wall = Date.UTC(
      +parts.year,
      +parts.month - 1,
      +parts.day,
      +parts.hour,
      +parts.minute,
    );
    guess += target - wall;
  }
  return new Date(guess);
}

export { parseRelativeDate, toAbsoluteDate };
