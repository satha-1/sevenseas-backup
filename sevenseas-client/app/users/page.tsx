"use client"

import React, { useState } from "react"
import axios from "axios"
import {
  UserPlus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  Mail,
  Phone,
  Calendar,
  Clock,
} from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RoleGuard } from "@/components/role-guard"
import { useAuth } from "@/contexts/auth-context"
import { UserRole } from "@/types/User"
import { CreateUserDialog } from "@/components/create-user-dialog"
import { EditUserDialog } from "@/components/edit-user-dialog"
import { ChangeRoleDialog } from "@/components/change-role-dialog"
import { DeleteUserDialog } from "@/components/delete-user-dialog"
import { User } from "@/types/User"
import { Permission, UserPermission, permissionMeta } from "@/types/User";
import { useToast } from "@/components/ui/use-toast"
import { ChevronDown } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL
interface UserWithUIPermissions extends User {
  _uiPermissions: UserPermission[];
}

export default function UsersPage() {
  const { toast } = useToast()
  const { getAllUsers, hasPermission } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showRoleDialog, setShowRoleDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)

  const [allUsers, setAllUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  
  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
  
    Promise.resolve(getAllUsers()).then((users: User[]) => {
      if (!mounted) return;
  
      const normalizedUsers: UserWithUIPermissions[] = users.map((user) => {
        const permsObj = user.permissions;
  
        const userPerms: UserPermission[] = (Object.keys(permissionMeta) as Permission[]).map(
          (perm) => ({
            value: perm,
            label: permissionMeta[perm].label,
            module: permissionMeta[perm].module,
            is_active: !!permsObj?.[perm],
          })
        );
  
        return { ...user, _uiPermissions: userPerms }; // Augment User with _uiPermissions
      });
  
      setAllUsers(normalizedUsers);
      setLoading(false);
    });
  
    return () => {
      mounted = false;
    };
  }, []);   

  React.useEffect(() => {
    const initialExpanded: Record<string, Record<string, boolean>> = {};
  
    allUsers.forEach((user) => {
      const u = user as UserWithUIPermissions; // cast to UserWithUIPermissions
      initialExpanded[u.id] = {};
  
      u._uiPermissions.forEach((perm: UserPermission) => {
        const module = perm.module || "general";
        initialExpanded[u.id][module] = false;
      });
    });
  
    setExpandedModules(initialExpanded);
  }, [allUsers]);  

  const filteredUsers = allUsers.filter((user: User) => {
    const matchesSearch =
      searchQuery === "" ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.address && user.address.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.lastActive && user.lastActive.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesRole = selectedRole === "all" || user.role === selectedRole

    return matchesSearch && matchesRole
  })

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "bg-red-100 text-red-800 border-red-200"
      case "admin":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "sales_manager":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "assistant_sales_manager":
        return "bg-green-100 text-green-800 border-green-200"
      case "sales_executive":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return ""
    }
  }

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "Super Admin"
      case "admin":
        return "Admin"
      case "sales_manager":
        return "Sales Manager"
      case "assistant_sales_manager":
        return "Assistant Sales Manager"
      case "sales_executive":
        return "Sales Executive"
      default:
        return role
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "MMM d, yyyy")
    } catch (e) {
      return "Invalid date"
    }
  }

  const formatLastActiveDateTime = (lastActive?: string): string => {
    if (!lastActive) return "N/A"

    const date = new Date(lastActive)
    
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }

    return new Intl.DateTimeFormat('en-US', options).format(date)
  }


  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "MMM d, yyyy h:mm a")
    } catch (e) {
      return "Invalid date"
    }
  }
  
  const togglePermission = (userId: string, permValue: Permission) => {
    setAllUsers((prev) =>
      prev.map((user) => {
        if (user.id !== userId) return user;
  
        const updatedPermissions = (Object.keys(permissionMeta) as Permission[]).map((perm) => {
          if (perm !== permValue) return { value: perm, is_active: !!user.permissions?.[perm] };
          return { value: perm, is_active: !user.permissions?.[perm] };
        });
  
        // Update user.permissions to match toggled value
        const newPermissions: Record<Permission, boolean> = { ...user.permissions };
        newPermissions[permValue] = !newPermissions[permValue];
  
        return { ...user, permissions: newPermissions };
      })
    );
  };  
  
  const toggleModule = (userId: string, module: string) => {
    setAllUsers((prev) =>
      prev.map((user) => {
        if (user.id !== userId) return user;
  
        const updatedPermissions = { ...user.permissions };
  
        (Object.keys(permissionMeta) as Permission[])
          .filter((perm) => permissionMeta[perm].module === module)
          .forEach((perm) => {
            updatedPermissions[perm] = !updatedPermissions[perm];
          });
  
        return { ...user, permissions: updatedPermissions };
      })
    );
  };    
  
  const savePermissions = async (user: UserWithUIPermissions) => {
    try {
      const permissionsObj: Partial<Record<Permission, boolean>> = {};
user._uiPermissions.forEach((perm: UserPermission) => {
  permissionsObj[perm.value] = perm.is_active;
});
   
      await axios.put(`${API_URL}/auth/set-permissions/${user.id}`, {
        userId: user.id,
        role: user.role,
        permissions: permissionsObj,
      });
  
      toast({
        id: `success-${user.id}-${Date.now()}`, 
        title: "User Updated",
        description: `Role and permissions for ${user.name} updated.`,
      });
    } catch (err: any) {
      toast({
        id: `error-${user.id}-${Date.now()}`, 
        title: "Failed to Save",
        description: err.response?.data?.error || "An error occurred while saving.",
        variant: "destructive",
      });
    }
  };  

  // Handle user selection for dialogs
  const handleUserAction = (userId: string, action: "edit" | "role" | "delete") => {
    setSelectedUser(userId)

    switch (action) {
      case "edit":
        setShowEditDialog(true)
        break
      case "role":
        setShowRoleDialog(true)
        break
      case "delete":
        setShowDeleteDialog(true)
        break
    }
  }
  const allPermissions: UserPermission[] = (Object.keys(permissionMeta) as Permission[]).map(
    (perm) => ({
      value: perm,
      label: permissionMeta[perm].label,
      module: permissionMeta[perm].module,
      is_active: false,
    })
  ); 

  // Map a User to UserWithUIPermissions
const getUserWithUIPermissions = (user: User): UserWithUIPermissions => {
  const userPerms: UserPermission[] = (Object.keys(permissionMeta) as Permission[]).map(
    (perm) => ({
      value: perm,
      label: permissionMeta[perm].label,
      module: permissionMeta[perm].module,
      is_active: !!user.permissions?.[perm],
    })
  );

  return { ...user, _uiPermissions: userPerms };
};
  
  const [expandedModules, setExpandedModules] = useState<Record<string, Record<string, boolean>>>({});

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
  };  

  return (
    <RoleGuard requiredPermission="view_users">
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
            <p className="text-muted-foreground">Manage system users and their roles</p>
          </div>
          {hasPermission("create_user") && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          )}
        </div>

        <Tabs defaultValue="all-users" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="all-users">All Users</TabsTrigger>
              <TabsTrigger value="active-users">Active Users</TabsTrigger>
              <TabsTrigger value="user-activity">User Activity</TabsTrigger>
              <TabsTrigger value="set-permissions">Set Permissions</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search users..."
                  className="w-[250px] pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuItem onClick={() => setSelectedRole("all")}>All Roles</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setSelectedRole("super_admin")}>Super Admin</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("admin")}>Admin</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("sales_manager")}>Sales Manager</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("assistant_sales_manager")}>
                    Assistant Sales Manager
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("sales_executive")}>
                    Sales Executive
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <TabsContent value="all-users" className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead>Join Date</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                          No users found matching your criteria
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user: User) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarImage src={user.avatar || "/placeholder.svg"} />
                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{user.name}</p>
                                <p className="text-xs text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getRoleBadgeStyle(user.role)}>
                              {getRoleDisplayName(user.role)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.assignedSites && user.assignedSites.length > 0 ? (
                              <p className="text-xs text-muted-foreground">
                                {user.assignedSites.join(", ")}
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground">No assigned sites</p>
                            )}
                          </TableCell>
                          <TableCell>{formatLastActiveDateTime(user.lastActive)}</TableCell>
                          <TableCell>{formatDate(user.joinDate)}</TableCell>
                          <TableCell>{user.contactNumber || "—"}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {hasPermission("edit_user") && (
                                  <DropdownMenuItem onClick={() => handleUserAction(user.id, "edit")}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit User
                                  </DropdownMenuItem>
                                )}
                                {hasPermission("assign_roles") && (
                                  <DropdownMenuItem onClick={() => handleUserAction(user.id, "role")}>
                                    <Shield className="mr-2 h-4 w-4" />
                                    Change Role
                                  </DropdownMenuItem>
                                )}
                                {hasPermission("delete_user") && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => handleUserAction(user.id, "delete")}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete User
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="active-users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Active Users</CardTitle>
                <CardDescription>Users who have logged in within the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredUsers
                    .filter((user: User) => {
                      if (!user.lastActive) return false
                      const lastActive = new Date(user.lastActive)
                      const thirtyDaysAgo = new Date()
                      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
                      return lastActive >= thirtyDaysAgo
                    })
                    .map((user: User) => (
                      <Card key={user.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={user.avatar || "/placeholder.svg"} />
                              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h3 className="font-medium">{user.name}</h3>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                <span>{user.email}</span>
                              </div>
                              {user.contactNumber && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                  <Phone className="h-3 w-3" />
                                  <span>{user.contactNumber}</span>
                                </div>
                              )}
                              <div className="mt-2">
                                <Badge variant="outline" className={getRoleBadgeStyle(user.role)}>
                                  {getRoleDisplayName(user.role)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                                <Clock className="h-3 w-3" />
                                <span>Last active: {formatDateTime(user.lastActive)}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="set-permissions" className="space-y-4">
  <Card>
    <CardContent className="p-0 overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Permissions</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredUsers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                No users found matching your criteria
              </TableCell>
            </TableRow>
          ) : (
            filteredUsers.map((user: User) => {
              const u = getUserWithUIPermissions(user); // u is UserWithUIPermissions
              const groupedPerms: Record<string, UserPermission[]> = u._uiPermissions.reduce(
                (acc, perm) => {
                  const module = perm.module || "general";
                  if (!acc[module]) acc[module] = [];
                  acc[module].push(perm);
                  return acc;
                },
                {} as Record<string, UserPermission[]>
              );                     
              return (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={user.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        className={`flex items-center gap-2 ${getRoleBadgeStyle(user.role)}`}
      >
        {getRoleDisplayName(user.role)}
        <ChevronDown className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem onClick={() => updateUserRole(user.id, "super_admin")}>
        Super Admin
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => updateUserRole(user.id, "admin")}>
        Admin
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => updateUserRole(user.id, "sales_manager")}>
        Sales Manager
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => updateUserRole(user.id, "assistant_sales_manager")}>
        Assistant Sales Manager
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => updateUserRole(user.id, "sales_executive")}>
        Sales Executive
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</TableCell>
<TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">Permissions</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="p-2 max-h-96 overflow-y-auto w-[300px]">
            {Object.entries(groupedPerms).map(([module, perms]) => {
              const allChecked = perms.every((p) => p.is_active);
              const isExpanded = expandedModules[user.id]?.[module] ?? true;

              return (
                <div key={module} className="mb-2 border-b pb-1">
                  <div className="flex justify-between items-center mb-1">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={allChecked}
                        onChange={() => toggleModule(user.id, module)}
                        className="w-4 h-4"
                      />
                      <span className="font-medium text-sm capitalize">{module}</span>
                    </label>
                    <button
                      type="button"
                      className="text-xs text-gray-500"
                      onClick={() =>
                        setExpandedModules((prev) => ({
                          ...prev,
                          [user.id]: { ...prev[user.id], [module]: !isExpanded },
                        }))
                      }
                    >
                      {isExpanded ? "▼" : "►"}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="ml-6 flex flex-wrap gap-2">
                      {perms.map((perm) => (
                        <label
                          key={perm.value}
                          className="flex items-center gap-1 text-sm bg-white px-2 py-1 rounded shadow-sm"
                        >
                          <input
                            type="checkbox"
                            checked={perm.is_active}
                            onChange={() => togglePermission(user.id, perm.value)}
                            className="w-4 h-4"
                          />
                          {perm.label}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>

      <TableCell>
        <Button variant="outline" size="sm" onClick={() => savePermissions(u)}>
          Save
        </Button>
      </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
</TabsContent>
        </Tabs>
      </div>

      {/* Dialogs for user management */}
      {showCreateDialog && <CreateUserDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />}

      {showEditDialog && selectedUser && (
        <EditUserDialog open={showEditDialog} onOpenChange={setShowEditDialog} userId={selectedUser} />
      )}

      {showRoleDialog && selectedUser && (
        <ChangeRoleDialog open={showRoleDialog} onOpenChange={setShowRoleDialog} userId={selectedUser} />
      )}

      {showDeleteDialog && selectedUser && (
        <DeleteUserDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog} userId={selectedUser} />
      )}
    </RoleGuard>
  )
}
