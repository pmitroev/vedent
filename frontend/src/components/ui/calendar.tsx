import * as React from 'react';
import { DayPicker } from 'react-day-picker';

import { cn } from '../../lib/utils';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      classNames={{
        root: 'relative',
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'space-y-4',
        month_caption: 'flex justify-center pt-1 items-center h-7',
        caption_label: 'text-sm font-medium',
        nav: 'absolute top-3 inset-x-3 flex justify-between items-center h-7 z-10',
        button_previous: 'h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 flex items-center justify-center rounded',
        button_next: 'h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 flex items-center justify-center rounded',
        chevron: 'w-4 h-4 fill-current',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'text-gray-400 w-9 font-normal text-[0.8rem] text-center',
        weeks: '',
        week: 'flex w-full mt-2',
        day: 'h-9 w-9 p-0 text-center text-sm relative focus-within:relative focus-within:z-20',
        day_button: cn(
          'h-9 w-9 p-0 font-normal rounded-md flex items-center justify-center w-full h-full',
          'hover:bg-gray-800',
          'aria-selected:bg-teal-600 aria-selected:text-white aria-selected:hover:bg-teal-500',
          'aria-[current=date]:bg-gray-800 aria-[current=date]:text-gray-100',
          'disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent'
        ),
        outside: 'opacity-50',
        selected: '',
        today: '',
        disabled: '',
        hidden: 'invisible',
        ...classNames,
      }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };
