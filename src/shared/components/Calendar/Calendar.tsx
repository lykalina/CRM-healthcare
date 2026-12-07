import IconButton from '../IconButton/IconButton';
import { getMonthMatrix, WEEKDAYS, MONTH_NAMES, toDateKey } from './useCalendarViewModel';

interface CalendarProps {
    year: number;
    month: number;
    selectedDate: Date;
    datesWithNotes: Set<string>;
    onSelectDate: (date: Date) => void;
    onPrevMonth: () => void;
    onNextMonth: () => void;
}

export default function Calendar({
                                     year,
                                     month,
                                     selectedDate,
                                     datesWithNotes,
                                     onSelectDate,
                                     onPrevMonth,
                                     onNextMonth,
                                 }: CalendarProps) {
    const weeks = getMonthMatrix(year, month);
    const selectedKey = toDateKey(selectedDate);
    const todayKey = toDateKey(new Date());

    const createDayHandler = (date: Date) => () => onSelectDate(date);

    return (
        <div className="bg-bg-card rounded-[10px] p-[16px] lg:p-[20px] w-full">
            <div className="flex items-center justify-between mb-[16px]">
                <IconButton
                    onClick={onPrevMonth}
                    ariaLabel="Previous month"
                    className="px-[10px] py-[6px] rounded text-text-primary hover:bg-bg-primary"
                >
                    ←
                </IconButton>
                <h2 className="text-[18px] lg:text-[22px] font-bold text-text-primary">
                    {MONTH_NAMES[month]} {year}
                </h2>
                <IconButton
                    onClick={onNextMonth}
                    ariaLabel="Next month"
                    className="px-[10px] py-[6px] rounded text-text-primary hover:bg-bg-primary"
                >
                    →
                </IconButton>
            </div>

            <div className="grid grid-cols-7 gap-[4px] mb-[8px]">
                {WEEKDAYS.map((d) => (
                    <div key={d} className="text-center text-[12px] lg:text-[13px] text-text-secondary font-semibold py-[4px]">
                        {d}
                    </div>
                ))}
            </div>

            <div className="flex flex-col gap-[4px]">
                {weeks.map((week, wi) => (
                    <div key={wi} className="grid grid-cols-7 gap-[4px]">
                        {week.map((date, di) => {
                            if (!date) {
                                return <div key={`empty-${wi}-${di}`} className="aspect-square" />;
                            }
                            const key = toDateKey(date);
                            const isSelected = key === selectedKey;
                            const isToday = key === todayKey;
                            const hasNotes = datesWithNotes?.has(key);

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={createDayHandler(date)}
                                    className={`relative aspect-square rounded-[6px] text-[13px] lg:text-[14px] cursor-pointer transition-colors flex flex-col items-center justify-center ${
                                        isSelected
                                            ? 'bg-bg-secondary text-bg-card font-semibold'
                                            : isToday
                                                ? 'bg-bg-primary text-font-accent font-semibold'
                                                : 'text-text-primary hover:bg-bg-primary'
                                    }`}
                                >
                                    {date.getDate()}
                                    {hasNotes && (
                                        <span
                                            aria-label="Has notes"
                                            className={`absolute top-[4px] left-1/2 -translate-x-1/2 w-[6px] h-[6px] rounded-full ${
                                                isSelected ? 'bg-bg-card' : 'bg-bg-secondary'
                                            }`}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}