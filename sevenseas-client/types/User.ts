// -----------------------------
//  User Roles and Titles
// -----------------------------
export type UserRole =
  | "super_admin"
  | "admin"
  | "sales_manager"
  | "assistant_sales_manager"
  | "sales_executive";

export type UserTitle =
  | "Mr."
  | "Ms."
  | "Mrs."
  | "Dr."
  | "Prof."
  | "Eng."
  | "Ir."
  | "Other";

// -----------------------------
//  Permission Actions
// -----------------------------
export type PermissionAction =
  | "index"
  | "view"
  | "create"
  | "update"
  | "delete"
  | "approve"
  | "manage"
  | "assign";

// -----------------------------
//  Module & Submodule Permission Structure
// -----------------------------
export type ModulePermissions = {
  [action in PermissionAction]?: boolean;
};

export type SubModulePermissions = {
  [submodule: string]: ModulePermissions;
};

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
  password?: string;

  /**
   * Hierarchical permissions
   * Example:
   * permissions = {
   *   dashboard: {
   *     main: { view: true },
   *     analytics: { view: true, manage: false },
   *   },
   *   sites: {
   *     all: { view: true, create: true },
   *     assigned: { view: true },
   *   },
   *   users: {
   *     main: { view: true, create: true, update: true },
   *   },
   * }
   */
  permissions: Record<string, SubModulePermissions>;
}

// -----------------------------
//  UI-Friendly Structure for Permission Modals
// -----------------------------
export interface UserPermission {
  label: string; // Module label
  module: string; // e.g. 'dashboard'
  submodules: {
    name: string; // e.g. 'analytics'
    actions: Record<PermissionAction, boolean>;
  }[];
}

// -----------------------------
//  Standard Actions
// -----------------------------
export const STANDARD_ACTIONS: PermissionAction[] = [
  "index",
  "view",
  "create",
  "update",
  "delete",
  "approve",
  "manage",
  "assign",
];

// -----------------------------
//  Modules & Submodules Definition
// -----------------------------
export const MODULES: Record<
  string,
  { label: string; submodules: string[] }
> = {
  dashboard: { label: "Dashboard", submodules: ["main", "analytics"] },
  sites: { label: "Sites", submodules: ["all", "assigned"] },
  agreements: { label: "Agreements", submodules: ["all", "assigned"] },
  users: { label: "Users", submodules: ["main"] },
  clients: { label: "Clients", submodules: ["main"] },
  teams: { label: "Teams", submodules: ["main"] },
  reports: { label: "Reports", submodules: ["main", "team", "personal"] },
  settings: { label: "Settings", submodules: ["main"] },
};