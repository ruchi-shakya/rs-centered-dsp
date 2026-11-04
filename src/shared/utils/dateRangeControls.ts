type DateRange = {
  start: string;
  end: string;
};

export function syncDraftDateRange(setters: {
  setDraftFilter: (value: any) => void;
  setDraftStartDate: (value: string) => void;
  setDraftEndDate: (value: string) => void;
  setCalendarMonth: (value: string) => void;
}, params: {
  appliedFilter: any;
  appliedDateRange: DateRange;
  monthStartValue: (dateValue: string) => string;
}) {
  setters.setDraftFilter(params.appliedFilter);
  setters.setDraftStartDate(params.appliedDateRange.start);
  setters.setDraftEndDate(params.appliedDateRange.end);
  setters.setCalendarMonth(params.monthStartValue(params.appliedDateRange.start));
}

export function selectDateRangePreset(setters: {
  setDraftFilter: (value: any) => void;
  setDraftStartDate: (value: string) => void;
  setDraftEndDate: (value: string) => void;
  setCalendarMonth: (value: string) => void;
}, params: {
  option: any;
  getPresetDateRange: (option: any) => DateRange;
  monthStartValue: (dateValue: string) => string;
}) {
  setters.setDraftFilter(params.option);
  if (params.option !== "Custom range") {
    const range = params.getPresetDateRange(params.option);
    setters.setDraftStartDate(range.start);
    setters.setDraftEndDate(range.end);
    setters.setCalendarMonth(params.monthStartValue(range.start));
  }
}

export function selectCalendarDateRange(setters: {
  setDraftFilter: (value: any) => void;
  setDraftStartDate: (value: string) => void;
  setDraftEndDate: (value: string) => void;
}, params: {
  draftFilter: any;
  draftStartDate: string;
  draftEndDate: string;
  dateValue: string;
}) {
  if (params.draftFilter !== "Custom range") setters.setDraftFilter("Custom range");

  if (params.draftStartDate === params.draftEndDate) {
    if (params.dateValue < params.draftStartDate) setters.setDraftStartDate(params.dateValue);
    else setters.setDraftEndDate(params.dateValue);
    return;
  }

  setters.setDraftStartDate(params.dateValue);
  setters.setDraftEndDate(params.dateValue);
}

export function applyDraftDateRange(setters: {
  setAppliedFilter: (value: any) => void;
  setAppliedDateRange: (value: DateRange) => void;
  setDatePickerOpen: (value: boolean) => void;
}, params: {
  draftFilter: any;
  draftStartDate: string;
  draftEndDate: string;
}) {
  const normalizedStart = params.draftStartDate <= params.draftEndDate ? params.draftStartDate : params.draftEndDate;
  const normalizedEnd = params.draftStartDate <= params.draftEndDate ? params.draftEndDate : params.draftStartDate;
  setters.setAppliedFilter(params.draftFilter);
  setters.setAppliedDateRange({ start: normalizedStart, end: normalizedEnd });
  setters.setDatePickerOpen(false);
}
