import AdminSection, { type AdminSectionConfig } from "../_components/AdminSection";

const config: AdminSectionConfig = {
  "activeHref": "/admin/offers",
  "eyebrow": "PROMOTIONS MANAGEMENT",
  "title": "Offers & promo codes.",
  "description": "Create and monitor promotional campaigns, discounts and passenger offers.",
  "icon": "◇",
  "directoryTitle": "All promotional offers",
  "directoryDescription": "Review offer codes, discount details and campaign status.",
  "searchPlaceholder": "Search promo code, campaign or discount...",
  "stats": [
    {
      "label": "Total campaigns",
      "value": "6",
      "note": "All created offers",
      "icon": "◇",
      "tone": "blue"
    },
    {
      "label": "Active offers",
      "value": "3",
      "note": "Currently available",
      "icon": "✓",
      "tone": "green"
    },
    {
      "label": "Scheduled offers",
      "value": "1",
      "note": "Upcoming campaign",
      "icon": "◷",
      "tone": "amber"
    },
    {
      "label": "Total redemptions",
      "value": "248",
      "note": "Demo usage count",
      "icon": "↗",
      "tone": "purple"
    }
  ],
  "columns": [
    {
      "key": "code",
      "label": "PROMO CODE"
    },
    {
      "key": "campaign",
      "label": "CAMPAIGN"
    },
    {
      "key": "discount",
      "label": "DISCOUNT"
    },
    {
      "key": "validity",
      "label": "VALIDITY"
    },
    {
      "key": "redemptions",
      "label": "REDEMPTIONS"
    },
    {
      "key": "status",
      "label": "STATUS"
    }
  ],
  "statusKey": "status",
  "tabs": [
    "All",
    "Active",
    "Scheduled",
    "Expired"
  ],
  "rows": [
    {
      "code": "WELCOME50",
      "campaign": "New user welcome",
      "discount": "50% up to ₹50",
      "validity": "01–31 Dec 2026",
      "redemptions": "102",
      "status": "Active"
    },
    {
      "code": "RIDE20",
      "campaign": "Daily ride discount",
      "discount": "20% up to ₹40",
      "validity": "01–15 Dec 2026",
      "redemptions": "86",
      "status": "Active"
    },
    {
      "code": "FIRST100",
      "campaign": "First ride special",
      "discount": "₹100 off",
      "validity": "05–20 Dec 2026",
      "redemptions": "0",
      "status": "Scheduled"
    },
    {
      "code": "WEEKEND25",
      "campaign": "Weekend offer",
      "discount": "25% up to ₹60",
      "validity": "01–30 Nov 2026",
      "redemptions": "60",
      "status": "Expired"
    },
    {
      "code": "SAVE30",
      "campaign": "December saver",
      "discount": "30% up to ₹75",
      "validity": "01–31 Dec 2026",
      "redemptions": "0",
      "status": "Active"
    },
    {
      "code": "AUTO15",
      "campaign": "Auto ride offer",
      "discount": "15% up to ₹30",
      "validity": "01–30 Nov 2026",
      "redemptions": "0",
      "status": "Expired"
    }
  ]
};

export default function Page() {
  return <AdminSection config={config} />;
}
