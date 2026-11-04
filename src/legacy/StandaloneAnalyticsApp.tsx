// Preserved legacy standalone analytics shell from the pre-modular app structure.
// The active application entry now lives in src/app/App.tsx.
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Bell,
  CalendarRange,
  ChevronDown,
  CircleHelp,
  LayoutGrid,
  Megaphone,
  FileStack,
  Clapperboard,
  ListFilter,
  Users,
  LineChart,
  Wallet,
  ShieldCheck,
  Search,
  Menu,
  X,
  Building2,
  Radio,
  CircleDollarSign,
  MousePointerClick,
  TrendingUp,
  Activity,
  BadgeCheck,
  ArrowUpRight,
  ArrowDownRight,
  PanelsTopLeft,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Status = "Active" | "Paused" | "Draft";
type AlertTone = "warning" | "success" | "danger" | "info";

type DayPoint = {
  day: string;
  impressions: number;
  spend: number;
};

type ExchangePoint = {
  name: string;
  spend: number;
  fillRate: number;
};

type BundlePoint = {
  name: string;
  impressions: number;
  ecpm: number;
};

type GeoPoint = {
  country: string;
  flag: string;
  impressions: number;
};

type Campaign = {
  id: string;
  name: string;
  status: Status;
  channel: string;
  impressions: number;
  spend: number;
  conversions: number;
  ctr: number;
  pacing: number;
};

type CampaignDatePresetKey =
  | "today"
  | "yesterday"
  | "last7"
  | "last7today"
  | "lastWeek"
  | "last30"
  | "thisMonth"
  | "lastMonth"
  | "last2Months"
  | "last3Months";

type CampaignColumnKey =
  | "campaign"
  | "advertiser"
  | "budget"
  | "spend"
  | "pacing"
  | "ctr"
  | "winRate"
  | "analytics"
  | "actions"
  | "impressions"
  | "conversions"
  | "channel";

type Advertiser = {
  id: string;
  name: string;
  initials: string;
  status: Status;
  bidRequests: number;
  bidResponses: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  budget: number;
  trends: DayPoint[];
  exchanges: ExchangePoint[];
  bundles: BundlePoint[];
  geos: GeoPoint[];
  campaigns: Campaign[];
};

type Alert = {
  id: string;
  advertiserId: string;
  tone: AlertTone;
  title: string;
  body: string;
  time: string;
};

type Toast = {
  id: number;
  message: string;
};

const advertisers: Advertiser[] = [
  {
    id: "adv-001",
    name: "Northstar Retail",
    initials: "NR",
    status: "Active",
    bidRequests: 11800000,
    bidResponses: 8420000,
    impressions: 6410000,
    clicks: 133200,
    conversions: 4910,
    spend: 188420,
    budget: 215000,
    trends: [
      { day: "May 1", impressions: 760000, spend: 21700 },
      { day: "May 2", impressions: 810000, spend: 22340 },
      { day: "May 3", impressions: 835000, spend: 23120 },
      { day: "May 4", impressions: 872000, spend: 24880 },
      { day: "May 5", impressions: 845000, spend: 24330 },
      { day: "May 6", impressions: 900000, spend: 26190 },
      { day: "May 7", impressions: 887000, spend: 25860 },
    ],
    exchanges: [
      { name: "Google AdX", spend: 51400, fillRate: 95.2 },
      { name: "Magnite", spend: 37620, fillRate: 92.4 },
      { name: "Index Exchange", spend: 31840, fillRate: 90.8 },
      { name: "OpenX", spend: 27420, fillRate: 89.2 },
      { name: "PubMatic", spend: 23120, fillRate: 93.4 },
      { name: "Xandr", spend: 17020, fillRate: 88.5 },
    ],
    bundles: [
      { name: "dealhub.news", impressions: 1260000, ecpm: 3.42 },
      { name: "stylecart.app", impressions: 1070000, ecpm: 3.16 },
      { name: "smartliving.tv", impressions: 980000, ecpm: 3.68 },
      { name: "urbanbasket.io", impressions: 862000, ecpm: 3.31 },
      { name: "momentsnow.co", impressions: 746000, ecpm: 3.27 },
      { name: "gameflash.gg", impressions: 690000, ecpm: 2.94 },
      { name: "zoomfit.app", impressions: 431000, ecpm: 4.12 },
      { name: "dailygrocer.net", impressions: 371000, ecpm: 3.08 },
    ],
    geos: [
      { country: "United States", flag: "🇺🇸", impressions: 2010000 },
      { country: "Canada", flag: "🇨🇦", impressions: 920000 },
      { country: "United Kingdom", flag: "🇬🇧", impressions: 804000 },
      { country: "Germany", flag: "🇩🇪", impressions: 632000 },
      { country: "Australia", flag: "🇦🇺", impressions: 598000 },
      { country: "France", flag: "🇫🇷", impressions: 511000 },
      { country: "Japan", flag: "🇯🇵", impressions: 474000 },
      { country: "Singapore", flag: "🇸🇬", impressions: 461000 },
    ],
    campaigns: [
      { id: "NSR-2104", name: "Spring Category Push", status: "Active", channel: "CTV", impressions: 1420000, spend: 44120, conversions: 1092, ctr: 2.31, pacing: 82 },
      { id: "NSR-2105", name: "Retargeting Burst", status: "Active", channel: "Display", impressions: 980000, spend: 32840, conversions: 1204, ctr: 2.74, pacing: 96 },
      { id: "NSR-2106", name: "App Install Scale", status: "Paused", channel: "Mobile", impressions: 760000, spend: 24810, conversions: 821, ctr: 2.18, pacing: 101 },
      { id: "NSR-2107", name: "Weekend Shoppers", status: "Draft", channel: "Native", impressions: 420000, spend: 13120, conversions: 287, ctr: 1.88, pacing: 61 },
    ],
  },
  {
    id: "adv-002",
    name: "Nimbus Mobility",
    initials: "NM",
    status: "Active",
    bidRequests: 9300000,
    bidResponses: 7010000,
    impressions: 5230000,
    clicks: 117900,
    conversions: 3820,
    spend: 164300,
    budget: 182000,
    trends: [
      { day: "May 1", impressions: 630000, spend: 18920 },
      { day: "May 2", impressions: 670000, spend: 20100 },
      { day: "May 3", impressions: 689000, spend: 21280 },
      { day: "May 4", impressions: 706000, spend: 22640 },
      { day: "May 5", impressions: 752000, spend: 23870 },
      { day: "May 6", impressions: 842000, spend: 27010 },
      { day: "May 7", impressions: 941000, spend: 30480 },
    ],
    exchanges: [
      { name: "Google AdX", spend: 42820, fillRate: 94.1 },
      { name: "OpenX", spend: 29830, fillRate: 91.8 },
      { name: "Index Exchange", spend: 26520, fillRate: 89.9 },
      { name: "Yahoo DSP", spend: 24100, fillRate: 93.2 },
      { name: "Magnite", spend: 22490, fillRate: 90.5 },
      { name: "PubMatic", spend: 18540, fillRate: 89.4 },
    ],
    bundles: [
      { name: "ridegrid.app", impressions: 1120000, ecpm: 3.78 },
      { name: "mobilitydaily.io", impressions: 950000, ecpm: 3.44 },
      { name: "streetpulse.tv", impressions: 788000, ecpm: 3.25 },
      { name: "autofocus.co", impressions: 721000, ecpm: 3.53 },
      { name: "mapgo.app", impressions: 640000, ecpm: 3.92 },
      { name: "chargehub.net", impressions: 508000, ecpm: 2.98 },
      { name: "futurewheels.gg", impressions: 332000, ecpm: 4.04 },
      { name: "carglance.news", impressions: 171000, ecpm: 3.11 },
    ],
    geos: [
      { country: "United States", flag: "🇺🇸", impressions: 1760000 },
      { country: "Mexico", flag: "🇲🇽", impressions: 770000 },
      { country: "Brazil", flag: "🇧🇷", impressions: 650000 },
      { country: "Spain", flag: "🇪🇸", impressions: 581000 },
      { country: "Italy", flag: "🇮🇹", impressions: 509000 },
      { country: "United Kingdom", flag: "🇬🇧", impressions: 402000 },
      { country: "India", flag: "🇮🇳", impressions: 318000 },
      { country: "UAE", flag: "🇦🇪", impressions: 240000 },
    ],
    campaigns: [
      { id: "NMB-3310", name: "Urban Launch Grid", status: "Active", channel: "Video", impressions: 1310000, spend: 39910, conversions: 907, ctr: 2.52, pacing: 89 },
      { id: "NMB-3311", name: "Install Velocity", status: "Active", channel: "Mobile", impressions: 1180000, spend: 38040, conversions: 1102, ctr: 2.78, pacing: 97 },
      { id: "NMB-3312", name: "Commute Moments", status: "Paused", channel: "DOOH", impressions: 870000, spend: 26020, conversions: 551, ctr: 1.94, pacing: 103 },
      { id: "NMB-3313", name: "Fleet Decision Makers", status: "Draft", channel: "Native", impressions: 540000, spend: 15900, conversions: 288, ctr: 1.73, pacing: 66 },
    ],
  },
  {
    id: "adv-003",
    name: "Helio Stream",
    initials: "HS",
    status: "Paused",
    bidRequests: 8400000,
    bidResponses: 6050000,
    impressions: 4720000,
    clicks: 94700,
    conversions: 2980,
    spend: 139680,
    budget: 170000,
    trends: [
      { day: "May 1", impressions: 740000, spend: 21480 },
      { day: "May 2", impressions: 696000, spend: 20390 },
      { day: "May 3", impressions: 671000, spend: 19820 },
      { day: "May 4", impressions: 648000, spend: 18410 },
      { day: "May 5", impressions: 672000, spend: 19060 },
      { day: "May 6", impressions: 665000, spend: 19870 },
      { day: "May 7", impressions: 628000, spend: 20650 },
    ],
    exchanges: [
      { name: "The Trade Desk", spend: 35200, fillRate: 91.7 },
      { name: "Google AdX", spend: 28190, fillRate: 88.6 },
      { name: "Magnite", spend: 23810, fillRate: 87.4 },
      { name: "OpenX", spend: 20120, fillRate: 90.3 },
      { name: "Xandr", spend: 17490, fillRate: 86.2 },
      { name: "PubMatic", spend: 14870, fillRate: 88.1 },
    ],
    bundles: [
      { name: "streamverse.tv", impressions: 1040000, ecpm: 4.18 },
      { name: "bingeradar.app", impressions: 830000, ecpm: 3.89 },
      { name: "reelculture.co", impressions: 759000, ecpm: 3.42 },
      { name: "watchwave.net", impressions: 612000, ecpm: 3.25 },
      { name: "screenbits.gg", impressions: 544000, ecpm: 3.07 },
      { name: "cinebyte.io", impressions: 420000, ecpm: 3.91 },
      { name: "primepulse.news", impressions: 311000, ecpm: 3.64 },
      { name: "tvloop.xyz", impressions: 204000, ecpm: 4.36 },
    ],
    geos: [
      { country: "United States", flag: "🇺🇸", impressions: 1540000 },
      { country: "India", flag: "🇮🇳", impressions: 862000 },
      { country: "Indonesia", flag: "🇮🇩", impressions: 584000 },
      { country: "Philippines", flag: "🇵🇭", impressions: 448000 },
      { country: "Thailand", flag: "🇹🇭", impressions: 386000 },
      { country: "Malaysia", flag: "🇲🇾", impressions: 332000 },
      { country: "Vietnam", flag: "🇻🇳", impressions: 309000 },
      { country: "Australia", flag: "🇦🇺", impressions: 259000 },
    ],
    campaigns: [
      { id: "HLS-1202", name: "Premium Screen Takeover", status: "Paused", channel: "CTV", impressions: 1080000, spend: 36480, conversions: 632, ctr: 2.02, pacing: 100 },
      { id: "HLS-1203", name: "Weekend Episode Burst", status: "Active", channel: "Video", impressions: 930000, spend: 28740, conversions: 709, ctr: 2.27, pacing: 83 },
      { id: "HLS-1204", name: "Subscription Winback", status: "Draft", channel: "Display", impressions: 640000, spend: 19410, conversions: 541, ctr: 1.92, pacing: 72 },
      { id: "HLS-1205", name: "Genre Expansion", status: "Active", channel: "Mobile", impressions: 530000, spend: 16890, conversions: 326, ctr: 1.88, pacing: 91 },
    ],
  },
  {
    id: "adv-004",
    name: "Atlas Finance",
    initials: "AF",
    status: "Active",
    bidRequests: 12600000,
    bidResponses: 9580000,
    impressions: 7010000,
    clicks: 153400,
    conversions: 6210,
    spend: 222510,
    budget: 240000,
    trends: [
      { day: "May 1", impressions: 910000, spend: 27310 },
      { day: "May 2", impressions: 945000, spend: 28890 },
      { day: "May 3", impressions: 983000, spend: 29620 },
      { day: "May 4", impressions: 1011000, spend: 31410 },
      { day: "May 5", impressions: 1082000, spend: 32980 },
      { day: "May 6", impressions: 1032000, spend: 32140 },
      { day: "May 7", impressions: 1047000, spend: 30160 },
    ],
    exchanges: [
      { name: "Google AdX", spend: 62400, fillRate: 96.1 },
      { name: "Index Exchange", spend: 40420, fillRate: 93.5 },
      { name: "Yahoo DSP", spend: 35010, fillRate: 94.7 },
      { name: "The Trade Desk", spend: 31890, fillRate: 92.8 },
      { name: "OpenX", spend: 28620, fillRate: 91.6 },
      { name: "Magnite", spend: 24170, fillRate: 90.4 },
    ],
    bundles: [
      { name: "wealthwire.news", impressions: 1440000, ecpm: 4.56 },
      { name: "investpilot.app", impressions: 1130000, ecpm: 4.21 },
      { name: "moneypulse.co", impressions: 970000, ecpm: 4.33 },
      { name: "creditlane.io", impressions: 891000, ecpm: 4.08 },
      { name: "tickerroom.tv", impressions: 672000, ecpm: 4.64 },
      { name: "advisorgrid.net", impressions: 558000, ecpm: 3.82 },
      { name: "loanvision.app", impressions: 455000, ecpm: 4.18 },
      { name: "smartcash.gg", impressions: 327000, ecpm: 3.95 },
    ],
    geos: [
      { country: "United States", flag: "🇺🇸", impressions: 2420000 },
      { country: "United Kingdom", flag: "🇬🇧", impressions: 930000 },
      { country: "Canada", flag: "🇨🇦", impressions: 880000 },
      { country: "Germany", flag: "🇩🇪", impressions: 620000 },
      { country: "Netherlands", flag: "🇳🇱", impressions: 497000 },
      { country: "Singapore", flag: "🇸🇬", impressions: 463000 },
      { country: "Australia", flag: "🇦🇺", impressions: 422000 },
      { country: "Switzerland", flag: "🇨🇭", impressions: 318000 },
    ],
    campaigns: [
      { id: "ATF-7701", name: "Affluent Portfolio Reach", status: "Active", channel: "Display", impressions: 1720000, spend: 55200, conversions: 1428, ctr: 2.94, pacing: 84 },
      { id: "ATF-7702", name: "High Intent Leads", status: "Active", channel: "Native", impressions: 1390000, spend: 44790, conversions: 1711, ctr: 2.71, pacing: 98 },
      { id: "ATF-7703", name: "Mortgage Calculator Boost", status: "Paused", channel: "Search Sync", impressions: 1020000, spend: 33640, conversions: 1320, ctr: 2.35, pacing: 100 },
      { id: "ATF-7704", name: "Premium Wealth CTV", status: "Draft", channel: "CTV", impressions: 720000, spend: 22540, conversions: 609, ctr: 1.86, pacing: 73 },
    ],
  },
  {
    id: "adv-005",
    name: "Bloom Health",
    initials: "BH",
    status: "Draft",
    bidRequests: 7100000,
    bidResponses: 4920000,
    impressions: 3780000,
    clicks: 72100,
    conversions: 2950,
    spend: 112240,
    budget: 140000,
    trends: [
      { day: "May 1", impressions: 480000, spend: 14190 },
      { day: "May 2", impressions: 501000, spend: 14920 },
      { day: "May 3", impressions: 520000, spend: 15410 },
      { day: "May 4", impressions: 549000, spend: 16280 },
      { day: "May 5", impressions: 561000, spend: 16790 },
      { day: "May 6", impressions: 578000, spend: 17130 },
      { day: "May 7", impressions: 591000, spend: 17520 },
    ],
    exchanges: [
      { name: "Google AdX", spend: 28730, fillRate: 92.9 },
      { name: "PubMatic", spend: 22410, fillRate: 88.4 },
      { name: "OpenX", spend: 19120, fillRate: 89.3 },
      { name: "Yahoo DSP", spend: 16380, fillRate: 90.2 },
      { name: "Index Exchange", spend: 14920, fillRate: 87.5 },
      { name: "Magnite", spend: 10680, fillRate: 86.7 },
    ],
    bundles: [
      { name: "wellnest.app", impressions: 910000, ecpm: 3.12 },
      { name: "fitdaily.co", impressions: 720000, ecpm: 2.98 },
      { name: "mindfulroom.tv", impressions: 611000, ecpm: 3.21 },
      { name: "careguide.news", impressions: 532000, ecpm: 3.34 },
      { name: "herbaltrack.io", impressions: 414000, ecpm: 2.87 },
      { name: "calmcode.gg", impressions: 270000, ecpm: 3.29 },
      { name: "healthwise.net", impressions: 198000, ecpm: 3.08 },
      { name: "vitalpulse.app", impressions: 125000, ecpm: 3.11 },
    ],
    geos: [
      { country: "United States", flag: "🇺🇸", impressions: 1230000 },
      { country: "Canada", flag: "🇨🇦", impressions: 540000 },
      { country: "Australia", flag: "🇦🇺", impressions: 389000 },
      { country: "India", flag: "🇮🇳", impressions: 355000 },
      { country: "Brazil", flag: "🇧🇷", impressions: 328000 },
      { country: "Mexico", flag: "🇲🇽", impressions: 281000 },
      { country: "South Africa", flag: "🇿🇦", impressions: 203000 },
      { country: "UAE", flag: "🇦🇪", impressions: 171000 },
    ],
    campaigns: [
      { id: "BLH-8202", name: "Healthy Habit Reach", status: "Draft", channel: "Video", impressions: 840000, spend: 23620, conversions: 712, ctr: 1.97, pacing: 77 },
      { id: "BLH-8203", name: "Supplement D2C", status: "Active", channel: "Display", impressions: 780000, spend: 21820, conversions: 804, ctr: 2.23, pacing: 86 },
      { id: "BLH-8204", name: "Meditation Renewal", status: "Paused", channel: "Audio", impressions: 520000, spend: 14910, conversions: 433, ctr: 1.74, pacing: 100 },
      { id: "BLH-8205", name: "Care App Installs", status: "Active", channel: "Mobile", impressions: 410000, spend: 12480, conversions: 367, ctr: 1.82, pacing: 81 },
    ],
  },
  {
    id: "adv-006",
    name: "Orbit Travel",
    initials: "OT",
    status: "Active",
    bidRequests: 9900000,
    bidResponses: 7610000,
    impressions: 5480000,
    clicks: 110400,
    conversions: 3510,
    spend: 171850,
    budget: 195000,
    trends: [
      { day: "May 1", impressions: 690000, spend: 19890 },
      { day: "May 2", impressions: 711000, spend: 20620 },
      { day: "May 3", impressions: 765000, spend: 21930 },
      { day: "May 4", impressions: 781000, spend: 23040 },
      { day: "May 5", impressions: 819000, spend: 24690 },
      { day: "May 6", impressions: 851000, spend: 25810 },
      { day: "May 7", impressions: 863000, spend: 25870 },
    ],
    exchanges: [
      { name: "Google AdX", spend: 43980, fillRate: 93.6 },
      { name: "The Trade Desk", spend: 32710, fillRate: 92.4 },
      { name: "OpenX", spend: 28640, fillRate: 90.1 },
      { name: "Yahoo DSP", spend: 25490, fillRate: 91.3 },
      { name: "Xandr", spend: 21820, fillRate: 88.8 },
      { name: "Magnite", spend: 19210, fillRate: 89.5 },
    ],
    bundles: [
      { name: "tripline.app", impressions: 1180000, ecpm: 3.71 },
      { name: "flygrid.news", impressions: 970000, ecpm: 3.48 },
      { name: "sunstay.tv", impressions: 842000, ecpm: 3.84 },
      { name: "wanderloop.co", impressions: 730000, ecpm: 3.63 },
      { name: "routewise.io", impressions: 602000, ecpm: 3.57 },
      { name: "backpacker.gg", impressions: 481000, ecpm: 3.35 },
      { name: "seaview.net", impressions: 398000, ecpm: 3.76 },
      { name: "citytrail.app", impressions: 277000, ecpm: 3.29 },
    ],
    geos: [
      { country: "United States", flag: "🇺🇸", impressions: 1730000 },
      { country: "United Kingdom", flag: "🇬🇧", impressions: 681000 },
      { country: "Spain", flag: "🇪🇸", impressions: 640000 },
      { country: "Italy", flag: "🇮🇹", impressions: 536000 },
      { country: "France", flag: "🇫🇷", impressions: 471000 },
      { country: "Japan", flag: "🇯🇵", impressions: 437000 },
      { country: "Thailand", flag: "🇹🇭", impressions: 376000 },
      { country: "UAE", flag: "🇦🇪", impressions: 289000 },
    ],
    campaigns: [
      { id: "ORB-9910", name: "Summer Escape Demand", status: "Active", channel: "Display", impressions: 1510000, spend: 46210, conversions: 981, ctr: 2.34, pacing: 88 },
      { id: "ORB-9911", name: "Premium Retreats", status: "Active", channel: "Video", impressions: 1270000, spend: 39240, conversions: 876, ctr: 2.49, pacing: 94 },
      { id: "ORB-9912", name: "Last Minute Getaways", status: "Paused", channel: "Mobile", impressions: 830000, spend: 24820, conversions: 634, ctr: 1.98, pacing: 102 },
      { id: "ORB-9913", name: "Loyalty Re-engage", status: "Draft", channel: "Native", impressions: 580000, spend: 16980, conversions: 301, ctr: 1.72, pacing: 68 },
    ],
  },
];

const alerts: Alert[] = [
  {
    id: "alt-1",
    advertiserId: "adv-002",
    tone: "warning",
    title: "Low Fill Rate Alert",
    body: "GameZone.com experiencing 15% drop in fill rate",
    time: "2 hours ago",
  },
  {
    id: "alt-2",
    advertiserId: "adv-004",
    tone: "success",
    title: "New Partner Integrated",
    body: "Yahoo DSP successfully connected and serving ads",
    time: "4 hours ago",
  },
  {
    id: "alt-3",
    advertiserId: "adv-001",
    tone: "danger",
    title: "Revenue Threshold Breach",
    body: "Daily revenue target missed by 8.2%",
    time: "6 hours ago",
  },
  {
    id: "alt-4",
    advertiserId: "adv-006",
    tone: "info",
    title: "Inventory Update",
    body: "New ad units deployed across 12 properties",
    time: "1 day ago",
  },
];

const navSections = [
  {
    label: "Workspace",
    items: [
      { id: "dashboard", label: "Dashboard", icon: PanelsTopLeft },
      { id: "advertisers", label: "Advertisers", icon: Building2 },
      { id: "insertion-orders", label: "Insertion Orders", icon: FileStack },
      { id: "campaigns", label: "Campaigns", icon: Megaphone },
      { id: "creatives", label: "Creatives", icon: Clapperboard },
      { id: "lists", label: "Lists", icon: ListFilter },
      { id: "audiences", label: "Audiences", icon: Users },
      { id: "reports", label: "Reports", icon: LineChart },
      { id: "accounting", label: "Accounting", icon: Wallet },
      { id: "users-rbac", label: "Users & RBAC", icon: ShieldCheck },
    ],
  },
];

const formatCompact = (value: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

const formatWhole = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const formatMoneyShort = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

const toneStyles: Record<AlertTone, string> = {
  warning: "border-warning/15 bg-warning/10 text-amber-900",
  success: "border-success/15 bg-success/10 text-emerald-900",
  danger: "border-danger/15 bg-danger/10 text-rose-900",
  info: "border-brand/15 bg-brand/10 text-sky-900",
};

const statusPillStyles: Record<Status, string> = {
  Active: "bg-success/10 text-success",
  Paused: "bg-warning/15 text-warning",
  Draft: "bg-draft/10 text-draft",
};

const campaignDatePresets: { key: CampaignDatePresetKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "last7", label: "Last 7 Days" },
  { key: "last7today", label: "Last 7 Days & Today" },
  { key: "lastWeek", label: "Last Week" },
  { key: "last30", label: "Last 30 Days" },
  { key: "thisMonth", label: "This Month" },
  { key: "lastMonth", label: "Last Month" },
  { key: "last2Months", label: "Last 2 months" },
  { key: "last3Months", label: "Last 3 months" },
];

const campaignColumnOptions: { key: CampaignColumnKey; label: string }[] = [
  { key: "campaign", label: "Campaign" },
  { key: "advertiser", label: "Advertiser" },
  { key: "budget", label: "Budget" },
  { key: "spend", label: "Spend" },
  { key: "pacing", label: "Pacing" },
  { key: "ctr", label: "CTR" },
  { key: "winRate", label: "Win Rate" },
  { key: "analytics", label: "Analytics" },
  { key: "actions", label: "Actions" },
  { key: "impressions", label: "Impressions" },
  { key: "conversions", label: "Conversions" },
  { key: "channel", label: "Channel" },
];

const defaultCampaignColumns: CampaignColumnKey[] = [
  "campaign",
  "budget",
  "spend",
  "pacing",
  "ctr",
  "winRate",
  "analytics",
  "actions",
];

function sumBy<T>(items: T[], selector: (item: T) => number) {
  return items.reduce((acc, item) => acc + selector(item), 0);
}

function aggregateDaySeries(items: Advertiser[]) {
  const days = items[0]?.trends.map((point) => point.day) ?? [];
  return days.map((day, index) => ({
    day,
    impressions: sumBy(items, (advertiser) => advertiser.trends[index]?.impressions ?? 0),
    spend: sumBy(items, (advertiser) => advertiser.trends[index]?.spend ?? 0),
  }));
}

function aggregateByName<T extends { name: string }>(
  items: Advertiser[],
  accessor: (advertiser: Advertiser) => T[],
  getValue: (item: T) => number,
) {
  const bucket = new Map<string, number>();

  items.forEach((advertiser) => {
    accessor(advertiser).forEach((item) => {
      bucket.set(item.name, (bucket.get(item.name) ?? 0) + getValue(item));
    });
  });

  return [...bucket.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function aggregateBundles(items: Advertiser[]) {
  const bundles = new Map<string, { impressions: number; spend: number }>();

  items.forEach((advertiser) => {
    advertiser.bundles.forEach((bundle) => {
      const spend = (bundle.impressions / 1000) * bundle.ecpm;
      const current = bundles.get(bundle.name) ?? { impressions: 0, spend: 0 };
      bundles.set(bundle.name, {
        impressions: current.impressions + bundle.impressions,
        spend: current.spend + spend,
      });
    });
  });

  return [...bundles.entries()]
    .map(([name, value]) => ({
      name,
      impressions: value.impressions,
      ecpm: value.spend / (value.impressions / 1000),
    }))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 8);
}

function aggregateGeos(items: Advertiser[]) {
  const geos = new Map<string, { flag: string; impressions: number }>();

  items.forEach((advertiser) => {
    advertiser.geos.forEach((geo) => {
      const current = geos.get(geo.country) ?? { flag: geo.flag, impressions: 0 };
      geos.set(geo.country, {
        flag: geo.flag,
        impressions: current.impressions + geo.impressions,
      });
    });
  });

  return [...geos.entries()]
    .map(([country, value]) => ({
      country,
      flag: value.flag,
      impressions: value.impressions,
    }))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 8);
}

function getPacingTone(pacing: number) {
  if (pacing >= 100) return "bg-danger";
  if (pacing >= 85) return "bg-warning";
  return "bg-success";
}

function useViewport() {
  const [width, setWidth] = useState<number>(() => window.innerWidth);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return width;
}

function App() {
  const width = useViewport();
  const isTablet = width <= 1024;
  const isMobile = width <= 768;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [selectedAdvertiserId, setSelectedAdvertiserId] = useState("all");
  const [campaignSearch, setCampaignSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");
  const [selectedCampaignDatePreset, setSelectedCampaignDatePreset] = useState<CampaignDatePresetKey>("last7today");
  const [selectedCampaignColumns, setSelectedCampaignColumns] = useState<CampaignColumnKey[]>(defaultCampaignColumns);
  const [campaignDateMenuOpen, setCampaignDateMenuOpen] = useState(false);
  const [campaignMetricsMenuOpen, setCampaignMetricsMenuOpen] = useState(false);
  const [toastQueue, setToastQueue] = useState<Toast[]>([]);
  const [contentFading, setContentFading] = useState(false);

  useEffect(() => {
    if (!isMobile) {
      setSidebarOpen(false);
    }
  }, [isMobile]);

  const addToast = (message: string) => {
    const id = Date.now();
    setToastQueue((current) => [...current, { id, message }]);
    window.setTimeout(() => {
      setToastQueue((current) => current.filter((toast) => toast.id !== id));
    }, 2800);
  };

  const scopedAdvertisers = useMemo(
    () =>
      selectedAdvertiserId === "all"
        ? advertisers
        : advertisers.filter((advertiser) => advertiser.id === selectedAdvertiserId),
    [selectedAdvertiserId],
  );
  const selectedAdvertiser = useMemo(
    () => advertisers.find((advertiser) => advertiser.id === selectedAdvertiserId) ?? null,
    [selectedAdvertiserId],
  );

  const dashboardMetrics = useMemo(() => {
    const bidRequests = sumBy(scopedAdvertisers, (advertiser) => advertiser.bidRequests);
    const bidResponses = sumBy(scopedAdvertisers, (advertiser) => advertiser.bidResponses);
    const impressions = sumBy(scopedAdvertisers, (advertiser) => advertiser.impressions);
    const clicks = sumBy(scopedAdvertisers, (advertiser) => advertiser.clicks);
    const conversions = sumBy(scopedAdvertisers, (advertiser) => advertiser.conversions);
    const spend = sumBy(scopedAdvertisers, (advertiser) => advertiser.spend);

    return {
      bidRequests,
      bidResponses,
      impressions,
      clicks,
      conversions,
      winRate: bidResponses ? (impressions / bidResponses) * 100 : 0,
      ctr: impressions ? (clicks / impressions) * 100 : 0,
      cvr: clicks ? (conversions / clicks) * 100 : 0,
      ecpm: impressions ? (spend / impressions) * 1000 : 0,
      totalSpend: spend,
    };
  }, [scopedAdvertisers]);

  const chartData = useMemo(() => aggregateDaySeries(scopedAdvertisers), [scopedAdvertisers]);
  const exchangeData = useMemo(() => {
    const spendByExchange = aggregateByName(
      scopedAdvertisers,
      (advertiser) => advertiser.exchanges,
      (item) => item.spend,
    ).slice(0, 6);

    return spendByExchange.map((item) => ({
      name: item.name,
      spend: item.value,
    }));
  }, [scopedAdvertisers]);
  const bundleData = useMemo(() => aggregateBundles(scopedAdvertisers), [scopedAdvertisers]);
  const geoData = useMemo(() => aggregateGeos(scopedAdvertisers), [scopedAdvertisers]);
  const advertiserPerformance = useMemo(
    () =>
      scopedAdvertisers.map((advertiser) => ({
        ...advertiser,
        pacing: (advertiser.spend / advertiser.budget) * 100,
        ctr: (advertiser.clicks / advertiser.impressions) * 100,
      })),
    [scopedAdvertisers],
  );
  const campaigns = useMemo(
    () =>
      scopedAdvertisers
        .flatMap((advertiser) =>
          advertiser.campaigns.map((campaign) => ({
            ...campaign,
            advertiserName: advertiser.name,
            budget: Math.round(campaign.spend / Math.max(campaign.pacing / 100, 0.55)),
            winRate: Math.min(42, Math.max(18, campaign.ctr * 10.5 + campaign.pacing / 9)),
          })),
        )
        .filter((campaign) => {
          const matchesStatus = statusFilter === "All" || campaign.status === statusFilter;
          const query = campaignSearch.toLowerCase();
          const matchesQuery =
            !query ||
            campaign.id.toLowerCase().includes(query) ||
            campaign.name.toLowerCase().includes(query);
          return matchesStatus && matchesQuery;
        })
        .sort((a, b) => b.spend - a.spend),
    [campaignSearch, scopedAdvertisers, statusFilter],
  );
  const selectedCampaignDateLabel =
    campaignDatePresets.find((preset) => preset.key === selectedCampaignDatePreset)?.label ?? "Last 7 Days & Today";
  const scopedAlerts = useMemo(
    () =>
      selectedAdvertiserId === "all"
        ? alerts
        : alerts.filter((alert) => alert.advertiserId === selectedAdvertiserId),
    [selectedAdvertiserId],
  );

  const toggleCampaignColumn = (columnKey: CampaignColumnKey) => {
    setSelectedCampaignColumns((current) => {
      if (current.includes(columnKey)) {
        if (current.length === 1) {
          return current;
        }
        return current.filter((key) => key !== columnKey);
      }

      return campaignColumnOptions
        .map((column) => column.key)
        .filter((key) => key === columnKey || current.includes(key));
    });
  };

  const kpiCards = [
    {
      label: "Bid Requests",
      value: formatCompact(dashboardMetrics.bidRequests),
      icon: Radio,
      delta: "+7.8%",
      accent: "text-brand",
    },
    {
      label: "Bid Response",
      value: formatCompact(dashboardMetrics.bidResponses),
      icon: Activity,
      delta: "+6.1%",
      accent: "text-success",
    },
    {
      label: "Impressions",
      value: formatCompact(dashboardMetrics.impressions),
      icon: LayoutGrid,
      delta: "+5.4%",
      accent: "text-brand",
    },
    {
      label: "Clicks",
      value: formatCompact(dashboardMetrics.clicks),
      icon: MousePointerClick,
      delta: "+3.9%",
      accent: "text-success",
    },
    {
      label: "Conversions",
      value: formatCompact(dashboardMetrics.conversions),
      icon: BadgeCheck,
      delta: "+4.2%",
      accent: "text-success",
    },
    {
      label: "WinRate",
      value: `${dashboardMetrics.winRate.toFixed(1)}%`,
      icon: TrendingUp,
      delta: "+1.6%",
      accent: "text-brand",
    },
    {
      label: "CTR",
      value: `${dashboardMetrics.ctr.toFixed(2)}%`,
      icon: ArrowUpRight,
      delta: "+0.5%",
      accent: "text-success",
    },
    {
      label: "CVR",
      value: `${dashboardMetrics.cvr.toFixed(2)}%`,
      icon: ArrowDownRight,
      delta: "-0.3%",
      accent: "text-warning",
    },
    {
      label: "eCPM",
      value: `$${dashboardMetrics.ecpm.toFixed(2)}`,
      icon: CircleDollarSign,
      delta: "+2.1%",
      accent: "text-brand",
    },
    {
      label: "Total Spends",
      value: formatMoneyShort(dashboardMetrics.totalSpend),
      icon: Wallet,
      delta: "+8.8%",
      accent: "text-success",
    },
  ];

  return (
    <div className="min-h-screen bg-page text-slate-900">
      <div className="flex min-h-screen overflow-x-hidden">
        {isMobile && sidebarOpen ? (
          <button
            aria-label="Close sidebar overlay"
            className="fixed inset-0 z-30 bg-slate-950/40"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}

        <aside
          className={[
            "z-40 flex shrink-0 flex-col border-r border-white/5 bg-sidebar text-white transition-all duration-300",
            isMobile
              ? sidebarOpen
                ? "fixed inset-y-0 left-0 w-60 translate-x-0"
                : "fixed inset-y-0 left-0 w-60 -translate-x-full"
              : isTablet
                ? "w-16"
                : "w-60",
          ].join(" ")}
        >
          <div className="flex h-20 items-center gap-3 px-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-draft font-semibold tracking-wide">
              DS
            </div>
            {!isTablet || isMobile ? (
              <div className="min-w-0">
                <div className="truncate text-base font-semibold">Apptomizer DSP</div>
                <div className="text-xs text-white/55">Advertising supply network</div>
              </div>
            ) : null}
            {isMobile ? (
              <button
                className="ml-auto rounded-full p-2 text-white/80 hover:bg-white/10"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="scrollbar-hidden flex-1 overflow-y-auto px-3 pb-5">
            {navSections.map((section) => (
              <div key={section.label} className="mb-6">
                {!isTablet || isMobile ? (
                  <div className="mb-3 px-2 text-[11px] font-medium uppercase tracking-[0.12em] text-white/35">
                    {section.label}
                  </div>
                ) : null}
                <div className="space-y-1.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.id === activeNav;

                    return (
                      <button
                        key={item.id}
                        className={[
                          "group flex h-10 w-full items-center rounded-xl text-left transition",
                          isTablet && !isMobile ? "justify-center px-0" : "gap-3 px-3",
                          isActive
                            ? "border-l-4 border-brand bg-brand/15 text-white"
                            : "border-l-4 border-transparent text-white/72 hover:bg-white/7 hover:text-white",
                        ].join(" ")}
                        onClick={() => {
                          if (item.id !== "dashboard") {
                            addToast(`${item.label} is coming soon`);
                            return;
                          }
                          setActiveNav(item.id);
                          if (isMobile) {
                            setSidebarOpen(false);
                          }
                        }}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isTablet || isMobile ? (
                          <span className="truncate text-sm font-medium">{item.label}</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {!isTablet || isMobile ? (
              <div className="rounded-2xl border border-white/6 bg-white/5 p-4">
                <div className="mb-2 text-sm font-semibold">Network Pulse</div>
                <div className="space-y-2 text-sm text-white/65">
                  <div className="flex items-center justify-between">
                    <span>Today&apos;s Spend</span>
                    <span className="font-medium text-success">$132.4K</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Active Campaigns</span>
                    <span className="font-medium text-white">18</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Average eCPM</span>
                    <span className="font-medium text-brand">$3.69</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-border/90 bg-white/95 backdrop-blur">
            <div className="flex h-14 items-center gap-3 px-4 md:px-6">
              {isMobile ? (
                <button
                  className="rounded-xl border border-border bg-page p-2 text-slate-700"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="h-4 w-4" />
                </button>
              ) : null}

              <div className="min-w-0">
                <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                  Platform / Dashboard
                </div>
                <div className="truncate text-sm font-semibold text-slate-900">
                  DSP Operations Console
                </div>
              </div>

              <div className="hidden min-w-0 flex-1 items-center justify-center xl:flex">
                <label className="flex h-10 min-w-[320px] items-center gap-3 rounded-2xl border border-border bg-page px-3 shadow-card">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sidebar text-[11px] font-semibold text-white">
                    {selectedAdvertiser?.initials ?? "AL"}
                  </div>
                  <div className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                    Advertiser
                  </div>
                  <select
                    value={selectedAdvertiserId}
                    onChange={(event) => {
                      setContentFading(true);
                      setSelectedAdvertiserId(event.target.value);
                      window.setTimeout(() => setContentFading(false), 180);
                    }}
                    className="min-w-0 flex-1 border-0 bg-transparent text-sm font-medium text-slate-900 outline-none"
                  >
                    <option value="all">All • Network aggregate</option>
                    {advertisers.map((advertiser) => (
                      <option key={advertiser.id} value={advertiser.id}>
                        {advertiser.name} • {advertiser.initials} • {advertiser.id.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="hidden min-w-0 max-w-sm flex-1 lg:flex xl:hidden">
                <label className="group flex h-9 w-full items-center gap-2 rounded-xl border border-border bg-page px-3">
                  <Search className="h-4 w-4 text-muted" />
                  <input
                    value={campaignSearch}
                    onChange={(event) => setCampaignSearch(event.target.value)}
                    placeholder="Search Campaign Id or Campaign Name"
                    className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-muted"
                  />
                </label>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <div className="hidden items-center gap-2 md:flex">
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value as Status | "All")}
                    className="h-9 rounded-xl border border-border bg-page px-3 text-sm text-slate-700 outline-none"
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Paused">Pause</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
                <button className="hidden h-9 w-9 items-center justify-center rounded-xl border border-border bg-page text-slate-700 md:flex">
                  <CircleHelp className="h-4 w-4" />
                </button>
                <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-page text-slate-700">
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">
                    5
                  </span>
                </button>
                <button className="flex items-center gap-2 rounded-xl border border-border bg-page px-2 py-1.5 text-left">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar text-xs font-semibold text-white">
                    RK
                  </div>
                  <div className="hidden md:block">
                    <div className="text-sm font-medium leading-tight">Ruchi K.</div>
                    <div className="rounded-full bg-brand/10 px-2 text-[11px] font-medium text-brand">
                      Admin
                    </div>
                  </div>
                  <ChevronDown className="hidden h-4 w-4 text-muted md:block" />
                </button>
              </div>
            </div>
          </header>

          <div className="px-4 pb-6 pt-4 md:px-6">
            <section className="sticky top-14 z-10 -mx-4 mb-5 border-b border-border/70 bg-page/90 px-4 pb-4 pt-2 backdrop-blur md:-mx-6 md:px-6">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <div className="mb-2 inline-flex items-center rounded-full border border-brand/15 bg-brand/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-brand">
                    Executive dashboard
                  </div>
                  <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                    Revenue intelligence across your advertising supply network
                  </h1>
                  <p className="mt-1 max-w-3xl text-sm text-muted">
                    Monitor bidder efficiency, inventory performance, exchange mix, and pacing across every advertiser from one command center.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="flex h-9 items-center gap-2 rounded-xl border border-border bg-white px-3 shadow-card">
                    <span className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                      Advertiser
                    </span>
                    <select
                      value={selectedAdvertiserId}
                      onChange={(event) => {
                        setContentFading(true);
                        setSelectedAdvertiserId(event.target.value);
                        window.setTimeout(() => setContentFading(false), 180);
                      }}
                      className="h-full rounded-xl border-0 bg-transparent pr-6 text-sm font-medium text-slate-900 outline-none"
                    >
                      <option value="all">All advertisers</option>
                      {advertisers.map((advertiser) => (
                        <option key={advertiser.id} value={advertiser.id}>
                          {advertiser.name} ({advertiser.id.toUpperCase()})
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="inline-flex h-9 items-center justify-center rounded-xl bg-brand px-4 text-sm font-medium text-white shadow-card transition hover:bg-[#2E7BC9]">
                    Export Snapshot
                  </button>
                </div>
              </div>
            </section>

            <div className={["transition-opacity duration-150", contentFading ? "opacity-60" : "opacity-100"].join(" ")}>
              <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {kpiCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="rounded-card border border-border bg-white p-4 shadow-card"
                    >
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-page text-slate-700">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className={`text-xs font-medium ${card.accent}`}>{card.delta}</div>
                      </div>
                      <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
                        {card.label}
                      </div>
                      <div className="mt-1 text-[28px] font-semibold leading-none text-slate-950">
                        {card.value}
                      </div>
                    </div>
                  );
                })}
              </section>

              <section className="mb-6 grid grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,2.1fr)_minmax(320px,0.9fr)]">
                <div className="rounded-card border border-border bg-white p-5 shadow-card">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                        Performance trend
                      </div>
                      <h2 className="text-xl font-semibold text-slate-950">
                        Impressions vs Spend
                      </h2>
                    </div>
                    <div className="rounded-full bg-page px-3 py-1 text-xs font-medium text-muted">
                      Last 7 days
                    </div>
                  </div>
                  <div className="h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="spendFill" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#378ADD" stopOpacity={0.28} />
                            <stop offset="100%" stopColor="#378ADD" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#E9EAEE" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#6B7280", fontSize: 12 }} />
                        <YAxis
                          yAxisId="left"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "#6B7280", fontSize: 12 }}
                          tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "#6B7280", fontSize: 12 }}
                          tickFormatter={(value) => `$${Math.round(value / 1000)}k`}
                        />
                        <Tooltip
                          contentStyle={{ borderRadius: 12, borderColor: "#E4E3DC", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}
                          formatter={(value: number, name: string) =>
                            name === "Impressions"
                              ? [formatWhole(value), name]
                              : [formatMoney(value), name]
                          }
                        />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="impressions"
                          stroke="#378ADD"
                          fill="url(#spendFill)"
                          strokeWidth={3}
                          name="Impressions"
                        />
                        <Area
                          yAxisId="right"
                          type="monotone"
                          dataKey="spend"
                          stroke="#1D9E75"
                          fill="transparent"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          name="Spend"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-card border border-border bg-white p-5 shadow-card">
                  <div className="mb-5">
                    <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                      Control room
                    </div>
                    <h2 className="text-xl font-semibold text-slate-950">Recent Alerts</h2>
                  </div>
                  <div className="space-y-3">
                    {scopedAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`rounded-2xl border p-4 ${toneStyles[alert.tone]}`}
                      >
                        <div className="text-sm font-semibold">{alert.title}</div>
                        <div className="mt-1 text-sm opacity-85">{alert.body}</div>
                        <div className="mt-2 text-xs font-medium opacity-70">{alert.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="mb-6 grid grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                <div className="rounded-card border border-border bg-white p-5 shadow-card">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                        Marketplace mix
                      </div>
                      <h2 className="text-xl font-semibold text-slate-950">Spend by Exchange</h2>
                    </div>
                  </div>
                  <div className="h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={exchangeData} layout="vertical" margin={{ left: 20, right: 10, top: 4, bottom: 4 }}>
                        <CartesianGrid stroke="#EEF0F3" horizontal={false} />
                        <XAxis type="number" hide />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={110}
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "#111827", fontSize: 12 }}
                        />
                        <Tooltip
                          cursor={{ fill: "#F7F8FA" }}
                          contentStyle={{ borderRadius: 12, borderColor: "#E4E3DC", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}
                          formatter={(value: number) => [formatMoney(value), "Spend"]}
                        />
                        <Bar dataKey="spend" radius={[0, 12, 12, 0]} barSize={18}>
                          {exchangeData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={index % 2 === 0 ? "#378ADD" : "#73ADE8"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-card border border-border bg-white p-5 shadow-card">
                  <div className="mb-5">
                    <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                      Account pacing
                    </div>
                    <h2 className="text-xl font-semibold text-slate-950">
                      {selectedAdvertiserId === "all" ? "Advertiser Performance" : "Advertiser Snapshot"}
                    </h2>
                  </div>
                  <div className="space-y-4">
                    {advertiserPerformance.map((advertiser) => (
                      <div key={advertiser.id} className="rounded-2xl border border-border bg-page p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <div className="text-sm font-semibold text-slate-950">
                                {advertiser.name}
                              </div>
                              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusPillStyles[advertiser.status]}`}>
                                {advertiser.status}
                              </span>
                            </div>
                            <div className="mt-1 text-sm text-muted">
                              {formatCompact(advertiser.impressions)} impressions • {advertiser.ctr.toFixed(2)}% CTR
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-semibold text-slate-950">
                              {formatMoneyShort(advertiser.spend)}
                            </div>
                            <div className="text-xs text-muted">Spend / {formatMoneyShort(advertiser.budget)} budget</div>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-1.5 flex-1 rounded-full bg-slate-200">
                            <div
                              className={`h-1.5 rounded-full ${getPacingTone(advertiser.pacing)}`}
                              style={{ width: `${Math.min(advertiser.pacing, 100)}%` }}
                            />
                          </div>
                          <div className="w-12 text-right text-xs font-medium text-slate-700">
                            {advertiser.pacing.toFixed(0)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="mb-6 grid grid-cols-1 gap-4 2xl:grid-cols-2">
                <div className="rounded-card border border-border bg-white p-5 shadow-card">
                  <div className="mb-5">
                    <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                      Inventory leaders
                    </div>
                    <h2 className="text-xl font-semibold text-slate-950">Sites / App Bundles Performance</h2>
                  </div>
                  <div className="space-y-4">
                    {bundleData.map((bundle) => {
                      const maxImpressions = bundleData[0]?.impressions ?? 1;
                      const widthPercent = (bundle.impressions / maxImpressions) * 100;

                      return (
                        <div key={bundle.name}>
                          <div className="mb-1 flex items-end justify-between gap-3">
                            <div>
                              <div className="text-sm font-medium text-slate-950">{bundle.name}</div>
                              <div className="text-xs text-muted">
                                {formatCompact(bundle.impressions)} impressions
                              </div>
                            </div>
                            <div className="text-right text-xs font-medium text-slate-700">
                              eCPM ${bundle.ecpm.toFixed(2)}
                            </div>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200">
                            <div
                              className="h-2 rounded-full bg-brand"
                              style={{ width: `${widthPercent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-card border border-border bg-white p-5 shadow-card">
                  <div className="mb-5">
                    <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                      Geographic reach
                    </div>
                    <h2 className="text-xl font-semibold text-slate-950">Top Geos</h2>
                  </div>
                  <div className="space-y-4">
                    {geoData.map((geo) => {
                      const maxImpressions = geoData[0]?.impressions ?? 1;
                      const widthPercent = (geo.impressions / maxImpressions) * 100;

                      return (
                        <div key={geo.country}>
                          <div className="mb-1 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{geo.flag}</span>
                              <span className="text-sm font-medium text-slate-950">{geo.country}</span>
                            </div>
                            <span className="text-xs font-medium text-slate-700">
                              {formatCompact(geo.impressions)}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200">
                            <div
                              className="h-2 rounded-full bg-brand"
                              style={{ width: `${widthPercent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              <section className="rounded-card border border-border bg-white p-5 shadow-card">
                <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
                      Execution detail
                    </div>
                    <h2 className="text-xl font-semibold text-slate-950">Campaign Performance</h2>
                  </div>
                  <div className="hidden flex-col gap-3 sm:flex-row lg:hidden">
                    <label className="flex h-9 items-center gap-2 rounded-xl border border-border bg-page px-3">
                      <Search className="h-4 w-4 text-muted" />
                      <input
                        value={campaignSearch}
                        onChange={(event) => setCampaignSearch(event.target.value)}
                        placeholder="Search campaign"
                        className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-muted"
                      />
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value as Status | "All")}
                      className="h-9 rounded-xl border border-border bg-page px-3 text-sm text-slate-700 outline-none"
                    >
                      <option value="All">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Paused">Pause</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                </div>

                <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <label className="flex h-10 items-center gap-3 rounded-2xl border border-border bg-page px-3 shadow-card xl:min-w-[320px]">
                    <Search className="h-4 w-4 text-muted" />
                    <input
                      value={campaignSearch}
                      onChange={(event) => setCampaignSearch(event.target.value)}
                      placeholder="Search campaign, advertiser, or id"
                      className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-muted"
                    />
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap xl:justify-end">
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value as Status | "All")}
                      className="h-10 rounded-2xl border border-border bg-page px-3 text-sm text-slate-700 outline-none shadow-card"
                    >
                      <option value="All">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Paused">Pause</option>
                      <option value="Draft">Draft</option>
                    </select>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setCampaignDateMenuOpen((open) => !open);
                          setCampaignMetricsMenuOpen(false);
                        }}
                        className="flex h-10 min-w-[220px] items-center gap-3 rounded-2xl border border-border bg-page px-3 text-left shadow-card"
                      >
                        <CalendarRange className="h-4 w-4 text-muted" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Date Range</div>
                          <div className="truncate text-sm font-medium text-slate-900">{selectedCampaignDateLabel}</div>
                        </div>
                        <ChevronDown className="h-4 w-4 text-muted" />
                      </button>
                      {campaignDateMenuOpen ? (
                        <div className="absolute right-0 top-12 z-20 w-[260px] rounded-2xl border border-border bg-white p-2 shadow-card">
                          {campaignDatePresets.map((preset) => (
                            <button
                              key={preset.key}
                              type="button"
                              onClick={() => {
                                setSelectedCampaignDatePreset(preset.key);
                                setCampaignDateMenuOpen(false);
                              }}
                              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm ${
                                preset.key === selectedCampaignDatePreset ? "bg-brand/10 font-semibold text-brand" : "text-slate-700 hover:bg-page"
                              }`}
                            >
                              <span>{preset.label}</span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setCampaignMetricsMenuOpen((open) => !open);
                          setCampaignDateMenuOpen(false);
                        }}
                        className="flex h-10 min-w-[220px] items-center gap-3 rounded-2xl border border-border bg-page px-3 text-left shadow-card"
                      >
                        <ListFilter className="h-4 w-4 text-muted" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">Metrics</div>
                          <div className="truncate text-sm font-medium text-slate-900">{selectedCampaignColumns.length} columns visible</div>
                        </div>
                        <ChevronDown className="h-4 w-4 text-muted" />
                      </button>
                      {campaignMetricsMenuOpen ? (
                        <div className="absolute right-0 top-12 z-20 w-[280px] rounded-2xl border border-border bg-white p-2 shadow-card">
                          <div className="max-h-80 space-y-1 overflow-auto">
                            {campaignColumnOptions.map((column) => {
                              const selected = selectedCampaignColumns.includes(column.key);
                              return (
                                <label
                                  key={column.key}
                                  className={`flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2 text-sm ${
                                    selected ? "bg-brand/10 text-brand" : "text-slate-700 hover:bg-page"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={selected}
                                    onChange={() => toggleCampaignColumn(column.key)}
                                    className="mt-0.5 h-4 w-4 rounded border-border text-brand focus:ring-brand"
                                  />
                                  <span>{column.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span>{campaigns.length} campaigns shown</span>
                  <span>•</span>
                  <span>{selectedCampaignColumns.length} columns visible</span>
                  <span>•</span>
                  <span>{selectedCampaignDateLabel}</span>
                </div>

                {isMobile ? (
                  <div className="space-y-3">
                    {campaigns.map((campaign) => (
                      <div key={campaign.id} className="rounded-2xl border border-border bg-page p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-slate-950">
                              {campaign.name}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                              <span>{campaign.id}</span>
                              <span>{campaign.channel}</span>
                              <span className={`rounded-full px-2 py-0.5 ${statusPillStyles[campaign.status]}`}>
                                {campaign.status}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold text-slate-950">
                              {formatMoneyShort(campaign.spend)}
                            </div>
                            <div className="text-xs text-muted">{formatCompact(campaign.impressions)} impr.</div>
                          </div>
                        </div>
                        <div className="mt-3 text-xs text-muted">{campaign.advertiserName}</div>
                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-700">
                          <div className="rounded-xl border border-border bg-white px-3 py-2">
                            <div className="text-[10px] uppercase tracking-[0.08em] text-muted">Budget</div>
                            <div className="mt-1 font-semibold text-slate-900">{formatMoneyShort(campaign.budget)}</div>
                          </div>
                          <div className="rounded-xl border border-border bg-white px-3 py-2">
                            <div className="text-[10px] uppercase tracking-[0.08em] text-muted">CTR</div>
                            <div className="mt-1 font-semibold text-slate-900">{campaign.ctr.toFixed(2)}%</div>
                          </div>
                          <div className="rounded-xl border border-border bg-white px-3 py-2">
                            <div className="text-[10px] uppercase tracking-[0.08em] text-muted">Win Rate</div>
                            <div className="mt-1 font-semibold text-slate-900">{campaign.winRate.toFixed(1)}%</div>
                          </div>
                          <div className="rounded-xl border border-border bg-white px-3 py-2">
                            <div className="text-[10px] uppercase tracking-[0.08em] text-muted">Analytics</div>
                            <div className="mt-1 font-semibold text-brand">View Trend</div>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-1.5 flex-1 rounded-full bg-slate-200">
                            <div
                              className={`h-1.5 rounded-full ${getPacingTone(campaign.pacing)}`}
                              style={{ width: `${Math.min(campaign.pacing, 100)}%` }}
                            />
                          </div>
                          <div className="w-10 text-right text-xs font-medium text-slate-700">
                            {campaign.pacing}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-border">
                    <div
                      className="grid gap-3 bg-page px-4 py-3 text-[11px] font-medium uppercase tracking-[0.08em] text-muted"
                      style={{ gridTemplateColumns: `repeat(${selectedCampaignColumns.length}, minmax(0, 1fr))` }}
                    >
                      {selectedCampaignColumns.map((columnKey) => (
                        <div key={columnKey}>
                          {campaignColumnOptions.find((column) => column.key === columnKey)?.label ?? columnKey}
                        </div>
                      ))}
                    </div>
                    <div className="divide-y divide-border">
                      {campaigns.map((campaign) => (
                        <div
                          key={campaign.id}
                          className="grid min-h-11 gap-3 px-4 py-3"
                          style={{ gridTemplateColumns: `repeat(${selectedCampaignColumns.length}, minmax(0, 1fr))` }}
                        >
                          {selectedCampaignColumns.map((columnKey) => (
                            <div key={`${campaign.id}-${columnKey}`} className="self-center">
                              {columnKey === "campaign" ? (
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-medium text-slate-950">
                                    {campaign.name}
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                                    <span>{campaign.id}</span>
                                    <span>•</span>
                                    <span>{campaign.channel}</span>
                                    <span className={`rounded-full px-2 py-0.5 ${statusPillStyles[campaign.status]}`}>
                                      {campaign.status}
                                    </span>
                                  </div>
                                </div>
                              ) : null}
                              {columnKey === "advertiser" ? <div className="text-sm text-slate-700">{campaign.advertiserName}</div> : null}
                              {columnKey === "budget" ? <div className="text-sm text-slate-700">{formatMoneyShort(campaign.budget)}</div> : null}
                              {columnKey === "spend" ? <div className="text-sm text-slate-700">{formatMoneyShort(campaign.spend)}</div> : null}
                              {columnKey === "ctr" ? <div className="text-sm text-slate-700">{campaign.ctr.toFixed(2)}%</div> : null}
                              {columnKey === "winRate" ? <div className="text-sm text-slate-700">{campaign.winRate.toFixed(1)}%</div> : null}
                              {columnKey === "impressions" ? <div className="text-sm text-slate-700">{formatCompact(campaign.impressions)}</div> : null}
                              {columnKey === "conversions" ? <div className="text-sm text-slate-700">{formatWhole(campaign.conversions)}</div> : null}
                              {columnKey === "channel" ? <div className="text-sm text-slate-700">{campaign.channel}</div> : null}
                              {columnKey === "analytics" ? (
                                <button type="button" className="rounded-xl bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand">
                                  View Trend
                                </button>
                              ) : null}
                              {columnKey === "actions" ? (
                                <button type="button" className="rounded-xl border border-border bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                                  Edit Campaign
                                </button>
                              ) : null}
                              {columnKey === "pacing" ? (
                                <div className="flex items-center gap-3">
                                  <div className="h-1.5 flex-1 rounded-full bg-slate-200">
                                    <div
                                      className={`h-1.5 rounded-full ${getPacingTone(campaign.pacing)}`}
                                      style={{ width: `${Math.min(campaign.pacing, 100)}%` }}
                                    />
                                  </div>
                                  <div className="w-10 text-right text-xs font-medium text-slate-700">
                                    {campaign.pacing}%
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>

      <div className="pointer-events-none fixed bottom-4 right-4 z-50 space-y-2">
        {toastQueue.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto rounded-xl border border-border bg-white px-4 py-3 shadow-card"
          >
            <div className="text-sm font-medium text-slate-900">{toast.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
