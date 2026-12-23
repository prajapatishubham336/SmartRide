import AdminSection, { type AdminSectionConfig } from "../_components/AdminSection";

const config: AdminSectionConfig = {
  "activeHref": "/admin/settings",
  "eyebrow": "PLATFORM CONFIGURATION",
  "title": "Admin settings.",
  "description": "Review platform preferences, service configuration and administrative controls.",
  "icon": "⚙",
  "directoryTitle": "Platform settings",
  "directoryDescription": "View the current sample configuration for SmartRide.",
  "searchPlaceholder": "Search setting, category or value...",
  "stats": [
    {
      "label": "Configuration groups",
      "value": "5",
      "note": "Main settings categories",
      "icon": "⚙",
      "tone": "blue"
    },
    {
      "label": "Active services",
      "value": "3",
      "note": "Enabled platform modules",
      "icon": "✓",
      "tone": "green"
    },
    {
      "label": "Pending changes",
      "value": "1",
      "note": "Demo review item",
      "icon": "◷",
      "tone": "amber"
    },
    {
      "label": "Admin accounts",
      "value": "1",
      "note": "Current demo administrator",
      "icon": "♙",
      "tone": "purple"
    }
  ],
  "columns": [
    {
      "key": "setting",
      "label": "SETTING"
    },
    {
      "key": "category",
      "label": "CATEGORY"
    },
    {
      "key": "value",
      "label": "CURRENT VALUE"
    },
    {
      "key": "description",
      "label": "DESCRIPTION"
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
    "Pending"
  ],
  "rows": [
    {
      "setting": "Platform name",
      "category": "General",
      "value": "SmartRide",
      "description": "Application display name",
      "status": "Active"
    },
    {
      "setting": "Default language",
      "category": "Localization",
      "value": "English + Hindi",
      "description": "Available interface languages",
      "status": "Active"
    },
    {
      "setting": "Map provider",
      "category": "Location",
      "value": "Google Maps",
      "description": "Map and route display provider",
      "status": "Active"
    },
    {
      "setting": "Ride commission",
      "category": "Payments",
      "value": "10%",
      "description": "Sample platform commission rate",
      "status": "Pending"
    },
    {
      "setting": "Vehicle categories",
      "category": "Ride settings",
      "value": "Bike, Auto, Car",
      "description": "Enabled vehicle options",
      "status": "Active"
    }
  ]
};

export default function Page() {
  return <AdminSection config={config} />;
}
