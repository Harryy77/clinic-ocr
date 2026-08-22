"use client";

import * as React from "react";
import {
  getTeamMembersAction,
  createTeamMemberAction,
  updateTeamMemberAction,
  deleteTeamMemberAction,
} from "@/actions/team";
import { SafeUser, UserRole } from "@/types/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Users,
  UserPlus,
  Shield,
  Stethoscope,
  Key,
  Trash2,
  Edit2,
  Mail,
  Lock,
  User,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function TeamManagementPage() {
  const [teamMembers, setTeamMembers] = React.useState<SafeUser[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [memberToEdit, setMemberToEdit] = React.useState<SafeUser | null>(null);

  // Form State
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<UserRole>("doctor");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const fetchTeam = async () => {
    try {
      setIsLoading(true);
      const data = await getTeamMembersAction();
      setTeamMembers(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load team members.");
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchTeam();
  }, []);

  const handleOpenAdd = () => {
    setMemberToEdit(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("doctor");
    setModalOpen(true);
  };

  const handleOpenEdit = (user: SafeUser) => {
    setMemberToEdit(user);
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setRole(user.role);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!memberToEdit && (!password || password.length < 6)) {
      toast.error("Please enter a password with at least 6 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (memberToEdit) {
        const res = await updateTeamMemberAction(memberToEdit.id, {
          name,
          email,
          role,
          password: password.trim() ? password.trim() : undefined,
        });

        if (res.success) {
          toast.success(`Team member "${name}" updated successfully.`);
          setModalOpen(false);
          fetchTeam();
        } else {
          toast.error(res.error || "Failed to update member.");
        }
      } else {
        const res = await createTeamMemberAction({
          name,
          email,
          password,
          role,
        });

        if (res.success) {
          toast.success(`Team member "${name}" invited successfully.`);
          setModalOpen(false);
          fetchTeam();
        } else {
          toast.error(res.error || "Failed to create member.");
        }
      }
    } catch (err) {
      toast.error("An error occurred while saving team member.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, memberName: string) => {
    if (!window.confirm(`Are you sure you want to remove ${memberName} from your clinic team?`)) {
      return;
    }

    try {
      const res = await deleteTeamMemberAction(id);
      if (res.success) {
        toast.success(`Member "${memberName}" removed.`);
        setTeamMembers((prev) => prev.filter((m) => m.id !== id));
      } else {
        toast.error(res.error || "Failed to remove member.");
      }
    } catch (e) {
      toast.error("Failed to delete member.");
    }
  };

  const getRoleBadge = (userRole: UserRole) => {
    switch (userRole) {
      case "admin":
        return (
          <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-xs py-0.5 px-2.5 font-bold">
            <Shield className="h-3 w-3 mr-1 text-purple-600" /> Clinic Owner / Admin
          </Badge>
        );
      case "doctor":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs py-0.5 px-2.5 font-bold">
            <Stethoscope className="h-3 w-3 mr-1 text-blue-600" /> Doctor / Practitioner
          </Badge>
        );
      case "staff":
        return (
          <Badge className="bg-slate-100 text-slate-700 border-slate-200 text-xs py-0.5 px-2.5 font-bold">
            <Users className="h-3 w-3 mr-1 text-slate-500" /> Assistant / Staff
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="h-7 w-7 text-blue-600" />
            Clinic Team &amp; Access Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Grant login access to your 4 clinic staff and assistant doctors with role-based permissions.
          </p>
        </div>

        <Button
          variant="medical"
          size="sm"
          onClick={handleOpenAdd}
          className="h-10 text-xs font-semibold shadow-sm"
        >
          <UserPlus className="h-4 w-4 mr-1.5" />
          <span>Add Team Member</span>
        </Button>
      </div>

      {/* Team Members List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Active Team Members ({teamMembers.length})</span>
          <span className="text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Secure Authentication Active
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-2" />
            <p className="text-xs font-semibold">Loading team members...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {teamMembers.map((member) => (
              <Card key={member.id} className="hover:border-slate-300 transition-all">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3.5">
                      <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-700 font-bold text-sm flex items-center justify-center border border-blue-100 flex-shrink-0">
                        {member.name.charAt(0)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2.5">
                          <h3 className="text-sm font-bold text-slate-900">
                            {member.name}
                          </h3>
                          {getRoleBadge(member.role)}
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3 text-slate-400" />
                            {member.email}
                          </span>
                          <span>&bull;</span>
                          <span>Added {formatDate(member.created_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end sm:self-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEdit(member)}
                        className="h-8 text-xs font-semibold text-slate-600"
                      >
                        <Edit2 className="h-3 w-3 mr-1" />
                        Edit Access
                      </Button>

                      {member.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => handleDelete(member.id, member.name)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200"
                          title="Remove team member"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Role Explanations Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4 text-xs space-y-1.5">
          <div className="flex items-center space-x-1.5 font-bold text-purple-900">
            <Shield className="h-4 w-4 text-purple-600" />
            <span>Admin (Clinic Owner)</span>
          </div>
          <p className="text-purple-800 text-[11px] leading-relaxed">
            Full access to all clinic settings, team member invitations, patient records, and prescription digitization.
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-xs space-y-1.5">
          <div className="flex items-center space-x-1.5 font-bold text-blue-900">
            <Stethoscope className="h-4 w-4 text-blue-600" />
            <span>Doctor / Practitioner</span>
          </div>
          <p className="text-blue-800 text-[11px] leading-relaxed">
            Can upload and digitize prescriptions, review OCR &amp; AI outputs, edit medications, and generate PDF reports.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
          <div className="flex items-center space-x-1.5 font-bold text-slate-800">
            <Users className="h-4 w-4 text-slate-600" />
            <span>Staff / Receptionist</span>
          </div>
          <p className="text-slate-600 text-[11px] leading-relaxed">
            Can register new patients, upload prescription images for scanning, and search existing patient records.
          </p>
        </div>
      </div>

      {/* Add / Edit Member Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center space-x-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle>
                  {memberToEdit ? "Edit Team Member Access" : "Add New Team Member"}
                </DialogTitle>
                <DialogDescription>
                  {memberToEdit
                    ? "Update team member details or reset login password."
                    : "Create a login account for your clinic team member."}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="e.g. Dr. Ramesh Gupta / Priya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9 text-xs"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Email Address (Login ID) *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  type="email"
                  placeholder="e.g. priya@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 text-xs"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Clinic Role *
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 font-medium"
              >
                <option value="doctor">Doctor / Medical Practitioner</option>
                <option value="staff">Staff / Clinic Receptionist</option>
                <option value="admin">Administrator / Clinic Owner</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>{memberToEdit ? "Reset Password (Optional)" : "Login Password *"}</span>
                {memberToEdit && (
                  <span className="text-[10px] text-slate-400 font-normal">
                    Leave blank to keep existing password
                  </span>
                )}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  type="password"
                  placeholder={memberToEdit ? "••••••••" : "Minimum 6 characters"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 text-xs"
                  required={!memberToEdit}
                  minLength={6}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="medical"
              size="sm"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{memberToEdit ? "Save Changes" : "Create Account"}</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
