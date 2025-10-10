export type UserRole = "super_admin" | "admin" | "sales_manager" | "assistant_sales_manager" | "sales_executive"

export type UserTitle = "Mr." | "Ms." | "Mrs." | "Dr." | "Prof." | "Eng." | "Ir." | "Other";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  address?: string;
  bio?: string;
  birthdate?: string | Date;
  joinDate?: string; 
  lastActive: string; 
  assignedSites?: string[]; 
  assignedTeams?: string[];
  contactNumber?: string;
  permissions: Record<Permission, boolean>;
  password?: string;
}

export interface UserPermission {
  label: string;        // Display name
  value: Permission;    // The actual permission key
  is_active: boolean;   // Whether the user currently has this permission
  module?: string;      // Optional: module/category for grouping
}

export type Permission =
  // Dashboard permissions
  | "view_dashboard"
  | "view_analytics"
  // Sites
  | "view_all_sites"
  | "view_assigned_sites"
  | "manage_sites"
  | "create_site"
  | "edit_site"
  | "delete_site"
  // Agreements
  | "view_all_agreements"
  | "view_assigned_agreements"
  | "manage_agreements"
  | "create_agreement"
  | "edit_agreement"
  | "delete_agreement"
  | "approve_agreement"
  // Users
  | "view_users"
  | "manage_users"
  | "create_user"
  | "edit_user"
  | "delete_user"
  | "assign_roles"
  // Clients
  | "view_clients"
  | "create_client"
  | "edit_client"
  | "delete_client"
  // Teams
  | "view_teams"
  | "manage_teams"
  | "create_team"
  | "edit_team"
  | "delete_team"
  | "assign_teams"
  // Reports
  | "view_reports"
  | "view_team_reports"
  | "view_personal_reports"
  | "export_reports"
  // Settings
  | "view_settings"
  | "manage_settings"
  | "system_configuration";

  // Metadata for each permission
export const permissionMeta: Record<Permission, { label: string; module: string }> = {
  // Dashboard
  view_dashboard: { label: "View Dashboard", module: "dashboard" },
  view_analytics: { label: "View Analytics", module: "dashboard" },

  // Sites
  view_all_sites: { label: "View All Sites", module: "sites" },
  view_assigned_sites: { label: "View Assigned Sites", module: "sites" },
  manage_sites: { label: "Manage Sites", module: "sites" },
  create_site: { label: "Create Site", module: "sites" },
  edit_site: { label: "Edit Site", module: "sites" },
  delete_site: { label: "Delete Site", module: "sites" },

  // Agreements
  view_all_agreements: { label: "View All Agreements", module: "agreements" },
  view_assigned_agreements: { label: "View Assigned Agreements", module: "agreements" },
  manage_agreements: { label: "Manage Agreements", module: "agreements" },
  create_agreement: { label: "Create Agreement", module: "agreements" },
  edit_agreement: { label: "Edit Agreement", module: "agreements" },
  delete_agreement: { label: "Delete Agreement", module: "agreements" },
  approve_agreement: { label: "Approve Agreement", module: "agreements" },

  // Users
  view_users: { label: "View Users", module: "users" },
  manage_users: { label: "Manage Users", module: "users" },
  create_user: { label: "Create User", module: "users" },
  edit_user: { label: "Edit User", module: "users" },
  delete_user: { label: "Delete User", module: "users" },
  assign_roles: { label: "Assign Roles", module: "users" },

  // Clients
  view_clients: { label: "View Clients", module: "clients" },
  create_client: { label: "Create Client", module: "clients" },
  edit_client: { label: "Edit Client", module: "clients" },
  delete_client: { label: "Delete Client", module: "clients" },

  // Teams
  view_teams: { label: "View Teams", module: "teams" },
  manage_teams: { label: "Manage Teams", module: "teams" },
  create_team: { label: "Create Team", module: "teams" },
  edit_team: { label: "Edit Team", module: "teams" },
  delete_team: { label: "Delete Team", module: "teams" },
  assign_teams: { label: "Assign Teams", module: "teams" },

  // Reports
  view_reports: { label: "View Reports", module: "reports" },
  view_team_reports: { label: "View Team Reports", module: "reports" },
  view_personal_reports: { label: "View Personal Reports", module: "reports" },
  export_reports: { label: "Export Reports", module: "reports" },

  // Settings
  view_settings: { label: "View Settings", module: "settings" },
  manage_settings: { label: "Manage Settings", module: "settings" },
  system_configuration: { label: "System Configuration", module: "settings" },
};
