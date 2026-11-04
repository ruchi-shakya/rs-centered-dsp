"use client"

export default function ReportingPhase1Page() {
  const baseUrl = ((import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/").replace(/\/$/, "");
  const reportingPageSrc = `${baseUrl}/reporting-phase1/index.html`;
  return (
    <div className="w-full overflow-hidden bg-white">
      <iframe
        title="Reporting Phase 1"
        src={reportingPageSrc}
        className="block w-full border-0 bg-white"
        style={{ height: "calc(100vh - 92px)", minHeight: "1200px" }}
      />
    </div>
  );
}
