import type { LucideIcon } from "lucide-react";

export type ReportTypeKey = "spendTime" | "creative" | "platform" | "exchange";

export type ReportTabKey =
  | "spendMonth"
  | "spendDate"
  | "spendPlatform"
  | "spendMedium"
  | "spendOs"
  | "spendExchange"
  | "performanceDate"
  | "creative"
  | "creativeType"
  | "creativeDimension"
  | "creativeCategory"
  | "creativeVideo"
  | "creativeAudio";

export type ReportTypeCard = {
  title: string;
  description: string;
  tab: ReportTabKey;
  badge: string;
  icon: LucideIcon;
};

export type ReportTypeSection = {
  title: string;
  icon: string;
  cards: ReportTypeCard[];
};
