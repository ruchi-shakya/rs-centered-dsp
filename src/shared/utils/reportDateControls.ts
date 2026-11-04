type ReportDateRange = {
  start: string;
  end: string;
};

export function syncDraftReportDateState(setters: {
  setDraftReportDateFilter: (value: any) => void;
  setDraftReportStartDate: (value: string) => void;
  setDraftReportEndDate: (value: string) => void;
  setReportCalendarMonth: (value: string) => void;
}, params: {
  reportDateFilter: any;
  appliedReportDateRange: ReportDateRange;
  monthStartValue: (dateValue: string) => string;
}) {
  setters.setDraftReportDateFilter(params.reportDateFilter);
  setters.setDraftReportStartDate(params.appliedReportDateRange.start);
  setters.setDraftReportEndDate(params.appliedReportDateRange.end);
  setters.setReportCalendarMonth(params.monthStartValue(params.appliedReportDateRange.start));
}

export function selectReportDatePreset(setters: {
  setDraftReportDateFilter: (value: any) => void;
  setDraftReportStartDate: (value: string) => void;
  setDraftReportEndDate: (value: string) => void;
  setReportCalendarMonth: (value: string) => void;
}, params: {
  option: any;
  getPresetDateRange: (option: any) => ReportDateRange;
  monthStartValue: (dateValue: string) => string;
}) {
  setters.setDraftReportDateFilter(params.option);
  if (params.option !== "Custom range") {
    const range = params.getPresetDateRange(params.option);
    setters.setDraftReportStartDate(range.start);
    setters.setDraftReportEndDate(range.end);
    setters.setReportCalendarMonth(params.monthStartValue(range.start));
  }
}

export function selectReportCalendarDate(setters: {
  setDraftReportDateFilter: (value: any) => void;
  setDraftReportStartDate: (value: string) => void;
  setDraftReportEndDate: (value: string) => void;
}, params: {
  draftReportDateFilter: any;
  draftReportStartDate: string;
  draftReportEndDate: string;
  dateValue: string;
}) {
  if (params.draftReportDateFilter !== "Custom range") setters.setDraftReportDateFilter("Custom range");
  if (params.draftReportStartDate === params.draftReportEndDate) {
    if (params.dateValue < params.draftReportStartDate) setters.setDraftReportStartDate(params.dateValue);
    else setters.setDraftReportEndDate(params.dateValue);
    return;
  }
  setters.setDraftReportStartDate(params.dateValue);
  setters.setDraftReportEndDate(params.dateValue);
}

export function applyDraftReportDateRange(setters: {
  setReportDateFilter: (value: any) => void;
  setAppliedReportDateRange: (value: ReportDateRange) => void;
  setReportDatePickerOpen: (value: boolean) => void;
}, params: {
  draftReportDateFilter: any;
  draftReportStartDate: string;
  draftReportEndDate: string;
}) {
  const normalizedStart = params.draftReportStartDate <= params.draftReportEndDate ? params.draftReportStartDate : params.draftReportEndDate;
  const normalizedEnd = params.draftReportStartDate <= params.draftReportEndDate ? params.draftReportEndDate : params.draftReportStartDate;
  setters.setReportDateFilter(params.draftReportDateFilter);
  setters.setAppliedReportDateRange({ start: normalizedStart, end: normalizedEnd });
  setters.setReportDatePickerOpen(false);
}
