import {
  AppWindow,
  CalendarRange,
  Film,
  Folder,
  Gauge,
  Globe,
  LayoutGrid,
  Mic2,
  Monitor,
  Network,
  Ruler,
  Settings2,
  Trophy,
  Wifi,
} from "lucide-react";
import type { ReportTabKey, ReportTypeSection } from "./reports.types";

export const reportTypeSections: ReportTypeSection[] = [
  {
    title: "Time Performance",
    icon: "⏱",
    cards: [
      { title: "Performance by Date", description: "Day-by-day spend, impressions, CTR and delivery trend.", tab: "performanceDate", badge: "TIME", icon: CalendarRange },
      { title: "Spend by Month", description: "Monthly spend trends with MoM comparison.", tab: "spendMonth", badge: "TIME", icon: CalendarRange },
      { title: "Full Performance Report", description: "All core metrics in one report view.", tab: "spendDate", badge: "FULL", icon: Gauge },
    ],
  },
  {
    title: "Delivery Breakdown",
    icon: "📡",
    cards: [
      { title: "Spend by Platform", description: "Desktop vs Mobile vs CTV delivery and spend.", tab: "spendPlatform", badge: "DELIVERY", icon: Monitor },
      { title: "Spend by Medium", description: "Web vs App split with performance comparison.", tab: "spendMedium", badge: "DELIVERY", icon: Network },
      { title: "Spend by OS", description: "Android, iOS, Windows, macOS performance breakdown.", tab: "spendOs", badge: "DELIVERY", icon: Settings2 },
    ],
  },
  {
    title: "Supply & Inventory",
    icon: "🌐",
    cards: [
      { title: "Spend by Exchange", description: "SSP/exchange win-rate and spend comparison.", tab: "spendExchange", badge: "SUPPLY", icon: Wifi },
      { title: "Spend by Geo", description: "Country-level spend, impressions, CTR and win rate.", tab: "spendDate", badge: "GEO", icon: Globe },
      { title: "Spend by Site", description: "Top domains ranked by spend, CTR and eCPM.", tab: "spendPlatform", badge: "INV", icon: LayoutGrid },
      { title: "Spend by App", description: "Top app inventory by spend, win rate and eCPM.", tab: "spendMedium", badge: "INV", icon: AppWindow },
    ],
  },
  {
    title: "Creative Intelligence",
    icon: "🎨",
    cards: [
      { title: "Top Creatives", description: "Best performing creatives by spend, CTR and conversions.", tab: "creative", badge: "ASSET", icon: Trophy },
      { title: "Spend by Dimension", description: "Creative dimension-wise performance comparison.", tab: "creativeDimension", badge: "ASSET", icon: Ruler },
      { title: "Spend by Category", description: "IAB category spend and performance breakdown.", tab: "creativeCategory", badge: "CATEGORY", icon: Folder },
      { title: "Spend by Video", description: "Video format metrics and completion trends.", tab: "creativeVideo", badge: "FORMAT", icon: Film },
      { title: "Spend by Audio", description: "Audio performance including listen-through trends.", tab: "creativeAudio", badge: "FORMAT", icon: Mic2 },
    ],
  },
];

export const unifiedReportTabs: Array<{ key: ReportTabKey; label: string }> = [
  { key: "spendMonth", label: "Spend by Month" },
  { key: "spendDate", label: "Spend by Date" },
  { key: "spendPlatform", label: "Spend by Platform" },
  { key: "spendMedium", label: "Spend by Medium" },
  { key: "spendOs", label: "Spend by OS" },
  { key: "spendExchange", label: "Spend by Exchange" },
  { key: "performanceDate", label: "Performance by Date" },
  { key: "creative", label: "Spend by Creative" },
  { key: "creativeDimension", label: "Spend by Dimension" },
  { key: "creativeCategory", label: "Spend by Category" },
  { key: "creativeVideo", label: "Spend by Video" },
  { key: "creativeAudio", label: "Spend by Audio" },
];
