import AdminSection, { type AdminSectionConfig } from "../_components/AdminSection";

const config: AdminSectionConfig = {
  "activeHref": "/admin/safety",
  "eyebrow": "SAFETY & EMERGENCY",
  "title": "SOS & Safety centre.",
  "description": "Monitor emergency alerts, review safety reports and follow up on incidents.",
  "icon": "⚑",
  "directoryTitle": "Safety incident records",
  "directoryDescription": "Review SOS alerts and reported safety incidents.",
  "searchPlaceholder": "Search incident, user, location or type...",
  "stats": [
    {
      "label": "Total incidents",
      "value": "5",
      "note": "Recorded reports",
      "icon": "⚑",
      "tone": "blue"
    },
    {
      "label": "Active alerts",
      "value": "1",
      "note": "Needs immediate review",
      "icon": "!",
      "tone": "amber"
    },
    {
      "label": "Resolved cases",
      "value": "3",
      "note": "Closed incidents",
      "icon": "✓",
      "tone": "green"
    },
    {
      "label": "Under review",
      "value": "1",
      "note": "Investigation in progress",
      "icon": "⌕",
      "tone": "purple"
    }
  ],
  "columns": [
    {
      "key": "incident",
      "label": "INCIDENT ID"
    },
    {
      "key": "user",
      "label": "REPORTED BY"
    },
    {
      "key": "type",
      "label": "INCIDENT TYPE"
    },
    {
      "key": "location",
      "label": "LOCATION"
    },
    {
      "key": "date",
      "label": "DATE"
    },
    {
      "key": "severity",
      "label": "SEVERITY"
    },
    {
      "key": "status",
      "label": "STATUS"
    }
  ],
  "statusKey": "status",
  "tabs": [
    "All",
    "Open",
    "Under Review",
    "Resolved"
  ],
  "rows": [
    {
      "incident": "SOS-3001",
      "user": "Neha Singh",
      "type": "SOS alert",
      "location": "Virar East",
      "date": "04 Dec 2026",
      "severity": "Critical",
      "status": "Open"
    },
    {
      "incident": "SOS-3002",
      "user": "Rahul Sharma",
      "type": "Safety complaint",
      "location": "Borivali West",
      "date": "03 Dec 2026",
      "severity": "High",
      "status": "Under Review"
    },
    {
      "incident": "SOS-3003",
      "user": "Priya Patel",
      "type": "Trip concern",
      "location": "Kandivali East",
      "date": "03 Dec 2026",
      "severity": "Medium",
      "status": "Resolved"
    },
    {
      "incident": "SOS-3004",
      "user": "Amit Verma",
      "type": "Vehicle issue",
      "location": "Nalasopara",
      "date": "02 Dec 2026",
      "severity": "Low",
      "status": "Resolved"
    },
    {
      "incident": "SOS-3005",
      "user": "Karan Mehta",
      "type": "Safety complaint",
      "location": "Mira Road",
      "date": "01 Dec 2026",
      "severity": "High",
      "status": "Resolved"
    }
  ]
};

export default function Page() {
  return <AdminSection config={config} />;
}
