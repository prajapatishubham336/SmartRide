import AdminSection, { type AdminSectionConfig } from "../_components/AdminSection";

const config: AdminSectionConfig = {
  "activeHref": "/admin/support",
  "eyebrow": "CUSTOMER SUPPORT",
  "title": "Complaints & Support.",
  "description": "Review passenger and rider complaints, track support requests and manage resolutions.",
  "icon": "☏",
  "directoryTitle": "All support tickets",
  "directoryDescription": "Search and review customer complaints and support requests.",
  "searchPlaceholder": "Search ticket, customer, rider or issue...",
  "stats": [
    {
      "label": "Total tickets",
      "value": "6",
      "note": "All support requests",
      "icon": "☏",
      "tone": "blue"
    },
    {
      "label": "Open tickets",
      "value": "2",
      "note": "Need attention",
      "icon": "◷",
      "tone": "amber"
    },
    {
      "label": "Resolved tickets",
      "value": "3",
      "note": "Successfully closed",
      "icon": "✓",
      "tone": "green"
    },
    {
      "label": "High priority",
      "value": "1",
      "note": "Requires quick review",
      "icon": "!",
      "tone": "purple"
    }
  ],
  "columns": [
    {
      "key": "ticket",
      "label": "TICKET ID"
    },
    {
      "key": "customer",
      "label": "CUSTOMER"
    },
    {
      "key": "category",
      "label": "CATEGORY"
    },
    {
      "key": "issue",
      "label": "ISSUE"
    },
    {
      "key": "date",
      "label": "DATE"
    },
    {
      "key": "priority",
      "label": "PRIORITY"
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
    "Pending",
    "Resolved"
  ],
  "rows": [
    {
      "ticket": "SP-2001",
      "customer": "Rahul Sharma",
      "category": "Payment",
      "issue": "Payment deducted twice",
      "date": "04 Dec 2026",
      "priority": "High",
      "status": "Open"
    },
    {
      "ticket": "SP-2002",
      "customer": "Priya Patel",
      "category": "Booking",
      "issue": "Booking confirmation not received",
      "date": "04 Dec 2026",
      "priority": "Medium",
      "status": "Pending"
    },
    {
      "ticket": "SP-2003",
      "customer": "Amit Verma",
      "category": "Rider",
      "issue": "Rider profile update request",
      "date": "03 Dec 2026",
      "priority": "Low",
      "status": "Resolved"
    },
    {
      "ticket": "SP-2004",
      "customer": "Neha Singh",
      "category": "Safety",
      "issue": "Report inappropriate behaviour",
      "date": "03 Dec 2026",
      "priority": "High",
      "status": "Open"
    },
    {
      "ticket": "SP-2005",
      "customer": "Karan Mehta",
      "category": "Refund",
      "issue": "Refund status follow-up",
      "date": "02 Dec 2026",
      "priority": "Medium",
      "status": "Resolved"
    },
    {
      "ticket": "SP-2006",
      "customer": "Sneha Joshi",
      "category": "Account",
      "issue": "Unable to update phone number",
      "date": "02 Dec 2026",
      "priority": "Low",
      "status": "Resolved"
    }
  ]
};

export default function Page() {
  return <AdminSection config={config} />;
}
