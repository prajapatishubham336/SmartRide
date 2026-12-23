import AdminSection, { type AdminSectionConfig } from "../_components/AdminSection";

const config: AdminSectionConfig = {
  "activeHref": "/admin/reports",
  "eyebrow": "BUSINESS INTELLIGENCE",
  "title": "Reports & analytics.",
  "description": "Track platform performance, ride activity, revenue and user growth.",
  "icon": "▥",
  "directoryTitle": "Available reports",
  "directoryDescription": "Explore report summaries and export sample report records.",
  "searchPlaceholder": "Search report name, category or period...",
  "stats": [
    {
      "label": "Total rides",
      "value": "433",
      "note": "Completed ride records",
      "icon": "⇄",
      "tone": "blue"
    },
    {
      "label": "Total passengers",
      "value": "128",
      "note": "Demo registered users",
      "icon": "♙",
      "tone": "green"
    },
    {
      "label": "Gross ride value",
      "value": "₹68,450",
      "note": "Sample platform data",
      "icon": "₹",
      "tone": "purple"
    },
    {
      "label": "Completion rate",
      "value": "92%",
      "note": "Demo performance metric",
      "icon": "↗",
      "tone": "amber"
    }
  ],
  "columns": [
    {
      "key": "report",
      "label": "REPORT ID"
    },
    {
      "key": "name",
      "label": "REPORT NAME"
    },
    {
      "key": "category",
      "label": "CATEGORY"
    },
    {
      "key": "period",
      "label": "PERIOD"
    },
    {
      "key": "generated",
      "label": "LAST GENERATED"
    },
    {
      "key": "status",
      "label": "STATUS"
    }
  ],
  "statusKey": "status",
  "tabs": [
    "All",
    "Ready",
    "Scheduled"
  ],
  "rows": [
    {
      "report": "RP-4001",
      "name": "Daily ride summary",
      "category": "Ride analytics",
      "period": "04 Dec 2026",
      "generated": "04 Dec 2026",
      "status": "Ready"
    },
    {
      "report": "RP-4002",
      "name": "Revenue & commission",
      "category": "Finance",
      "period": "01–04 Dec 2026",
      "generated": "04 Dec 2026",
      "status": "Ready"
    },
    {
      "report": "RP-4003",
      "name": "Passenger growth",
      "category": "User analytics",
      "period": "November 2026",
      "generated": "01 Dec 2026",
      "status": "Ready"
    },
    {
      "report": "RP-4004",
      "name": "Rider performance",
      "category": "Rider analytics",
      "period": "November 2026",
      "generated": "01 Dec 2026",
      "status": "Ready"
    },
    {
      "report": "RP-4005",
      "name": "Monthly platform report",
      "category": "Business overview",
      "period": "December 2026",
      "generated": "06 Dec 2026",
      "status": "Scheduled"
    }
  ]
};

export default function Page() {
  return <AdminSection config={config} />;
}
