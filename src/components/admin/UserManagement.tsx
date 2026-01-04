import { useState, useEffect } from "react";
import { Users, Shield, Wrench, UserCheck, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import {
  collection,
  query,
  orderBy,
  getDocs,
  doc,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type AppRole = "student" | "admin" | "staff";
type StaffRole =
  | "electrician"
  | "plumber"
  | "housekeeping"
  | "carpenter"
  | "security";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  staff_role: StaffRole | null;
  created_at: string;
  roles: AppRole[];
}

const roleConfig: Record<
  AppRole,
  { label: string; color: string; bgColor: string }
> = {
  student: { label: "Student", color: "text-blue-700", bgColor: "bg-blue-100" },
  admin: { label: "Admin", color: "text-red-700", bgColor: "bg-red-100" },
  staff: { label: "Staff", color: "text-purple-700", bgColor: "bg-purple-100" },
};

const staffRoleConfig: Record<StaffRole, { label: string }> = {
  electrician: { label: "Electrician" },
  plumber: { label: "Plumber" },
  housekeeping: { label: "Housekeeping" },
  carpenter: { label: "Carpenter" },
  security: { label: "Security" },
};

export function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [newRole, setNewRole] = useState<AppRole | "">("");
  const [newStaffRole, setNewStaffRole] = useState<StaffRole | "">("");
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // PROFILES
      const profilesRef = collection(db, "profiles");
      const profilesQuery = query(profilesRef, orderBy("createdAt", "desc"));
      const profilesSnap = await getDocs(profilesQuery);

      console.log(
        "[ADMIN] profiles count:",
        profilesSnap.docs.length,
        profilesSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
      );

      // USER_ROLES (doc id == user uid)
      const rolesRef = collection(db, "user_roles");
      const rolesSnap = await getDocs(rolesRef);
      const allRoles = rolesSnap.docs.map((d) => ({
        id: d.id, // uid
        ...(d.data() as any),
      }));

      console.log("[ADMIN] user_roles count:", rolesSnap.docs.length, allRoles);

      const usersWithRoles: UserProfile[] = profilesSnap.docs.map(
        (docSnap) => {
          const data = docSnap.data() as any;
          const userId = docSnap.id;

          // roles document where id == this profile id
          const rolesForUser = allRoles
            .filter((r) => r.id === userId)
            .map((r) => r.role as AppRole);

          return {
            id: userId,
            name: data.name ?? "(no name)",
            email: data.email ?? "",
            staff_role: (data.staff_role as StaffRole) ?? null,
            created_at: data.createdAt ?? "",
            roles: rolesForUser,
          };
        }
      );

      console.log("[ADMIN] usersWithRoles:", usersWithRoles);

      setUsers(usersWithRoles);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenEditDialog = (user: UserProfile) => {
    setSelectedUser(user);
    if (user.roles.includes("admin")) {
      setNewRole("admin");
    } else if (user.roles.includes("staff")) {
      setNewRole("staff");
    } else {
      setNewRole("student");
    }
    setNewStaffRole(user.staff_role || "");
  };

  const handleUpdateRole = async () => {
    if (!selectedUser || !newRole) return;

    setIsUpdating(true);
    try {
      // One role doc per user, id = uid
      const roleDocRef = doc(db, "user_roles", selectedUser.id);
      await setDoc(roleDocRef, {
        role: newRole,
        createdAt: new Date().toISOString(),
      });

      // update staff_role in profiles
      const staffRoleValue =
        newRole === "staff" && newStaffRole ? newStaffRole : null;
      const profileRef = doc(db, "profiles", selectedUser.id);
      await setDoc(
        profileRef,
        {
          staff_role: staffRoleValue,
        },
        { merge: true }
      );

      toast.success(
        `Updated ${selectedUser.name}'s role to ${roleConfig[newRole].label}`
      );
      setSelectedUser(null);
      setNewRole("");
      setNewStaffRole("");
      await fetchUsers();
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error("Failed to update user role");
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const name = user.name ?? "";
    const email = user.email ?? "";
    const term = searchTerm.toLowerCase();
    return (
      name.toLowerCase().includes(term) || email.toLowerCase().includes(term)
    );
  });

  const getPrimaryRole = (roles: AppRole[]): AppRole => {
    if (roles.includes("admin")) return "admin";
    if (roles.includes("staff")) return "staff";
    return "student";
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-accent" />
              User Management
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/* Header */}
            <div className="hidden sm:grid sm:grid-cols-5 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground">
              <span className="col-span-2">User</span>
              <span>Role</span>
              <span>Staff Type</span>
              <span className="text-right">Actions</span>
            </div>

            {/* User List */}
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                const primaryRole = getPrimaryRole(user.roles);
                return (
                  <div
                    key={user.id}
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-4 items-center rounded-lg bg-muted/50 p-4 hover:bg-muted transition-colors"
                  >
                    <div className="col-span-1 sm:col-span-2">
                      <p className="font-medium text-foreground">
                        {user.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <div>
                      <Badge
                        className={cn(
                          roleConfig[primaryRole].bgColor,
                          roleConfig[primaryRole].color,
                          "border-0"
                        )}
                      >
                        {roleConfig[primaryRole].label}
                      </Badge>
                    </div>
                    <div>
                      {user.staff_role ? (
                        <span className="text-sm text-muted-foreground">
                          {staffRoleConfig[user.staff_role]?.label}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground/50">
                          —
                        </span>
                      )}
                    </div>
                    <div className="sm:text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEditDialog(user)}
                      >
                        <UserCheck className="mr-1 h-4 w-4" />
                        Edit Role
                      </Button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-lg border-2 border-dashed border-border p-8 text-center">
                <p className="text-muted-foreground">
                  {searchTerm
                    ? "No users found matching your search"
                    : "No users found"}
                </p>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>Total: {users.length} users</span>
            <span>•</span>
            <span>
              {
                users.filter((u) => getPrimaryRole(u.roles) === "admin").length
              }{" "}
              admins
            </span>
            <span>•</span>
            <span>
              {
                users.filter((u) => getPrimaryRole(u.roles) === "staff").length
              }{" "}
              staff
            </span>
            <span>•</span>
            <span>
              {
                users.filter((u) => getPrimaryRole(u.roles) === "student")
                  .length
              }{" "}
              students
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Edit Role Dialog */}
      <Dialog
        open={!!selectedUser}
        onOpenChange={(open) => !open && setSelectedUser(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>User</Label>
              <div className="rounded-lg bg-muted p-3">
                <p className="font-medium">{selectedUser?.name}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedUser?.email}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={newRole}
                onValueChange={(v) => setNewRole(v as AppRole)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Student
                    </div>
                  </SelectItem>
                  <SelectItem value="staff">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4" />
                      Staff
                    </div>
                  </SelectItem>
                  <SelectItem value="admin">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Admin
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newRole === "staff" && (
              <div className="space-y-2">
                <Label>Staff Type</Label>
                <Select
                  value={newStaffRole}
                  onValueChange={(v) => setNewStaffRole(v as StaffRole)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select staff type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(staffRoleConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedUser(null)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              onClick={handleUpdateRole}
              disabled={
                !newRole ||
                (newRole === "staff" && !newStaffRole) ||
                isUpdating
              }
            >
              {isUpdating ? "Updating..." : "Update Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
