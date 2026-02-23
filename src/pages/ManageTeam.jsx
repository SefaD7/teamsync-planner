import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { UserPlus, Trash2, Pencil, Users, Loader2 } from "lucide-react";
import MemberAvatar from "../components/planner/MemberAvatar";

const AVATAR_COLORS = [
  "#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444",
  "#06B6D4", "#D946EF", "#F97316", "#14B8A6", "#6366F1",
];

export default function ManageTeam() {
  const [showDialog, setShowDialog] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", role: "", birthday: "" });
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => {});
  }, []);

  const { data: members = [], isLoading } = useQuery({
    queryKey: ["teamMembers"],
    queryFn: () => base44.entities.TeamMember.list(),
  });

  const handleSave = async () => {
    if (!form.name || !form.email) return;

    const data = {
      name: form.name,
      email: form.email,
      role: form.role,
      birthday: form.birthday || null,
      avatar_color: AVATAR_COLORS[members.length % AVATAR_COLORS.length],
    };

    if (editingMember) {
      await base44.entities.TeamMember.update(editingMember.id, data);
    } else {
      await base44.entities.TeamMember.create(data);
    }

    queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
    setShowDialog(false);
    setForm({ name: "", email: "", role: "", birthday: "" });
    setEditingMember(null);
  };

  const handleEdit = (member) => {
    setEditingMember(member);
    setForm({ name: member.name, email: member.email, role: member.role || "", birthday: member.birthday || "" });
    setShowDialog(true);
  };

  const handleDelete = async (member) => {
    await base44.entities.TeamMember.delete(member.id);
    queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Manage Team</h1>
              <p className="text-gray-500 mt-1 text-sm">
                <Users className="w-3.5 h-3.5 inline mr-1" />
                {members.length} member{members.length !== 1 ? "s" : ""}
              </p>
            </div>
            <Button
              onClick={() => {
                setEditingMember(null);
                setForm({ name: "", email: "", role: "" });
                setShowDialog(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 gap-2 shadow-lg shadow-blue-200"
            >
              <UserPlus className="w-4 h-4" />
              Add Member
            </Button>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : members.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm"
          >
            <Users className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No team members yet</h3>
            <p className="text-gray-400 text-sm mb-4">
              Add your team members to get started with the planner.
            </p>
            <Button
              onClick={() => setShowDialog(true)}
              className="bg-blue-600 hover:bg-blue-700 gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Add First Member
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50"
          >
            <AnimatePresence>
              {members.map((member, idx) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <MemberAvatar name={member.name} index={idx} />
                    <div>
                      <div className="font-semibold text-gray-900">
                        {member.name}
                        {member.email === currentUser?.email && (
                          <span className="ml-2 text-[10px] font-semibold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded-full">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-400">{member.email}</div>
                      {member.role && (
                        <div className="text-xs text-gray-500 mt-0.5">{member.role}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(member)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(member)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-[420px]">
            <DialogHeader>
              <DialogTitle className="text-xl">
                {editingMember ? "Edit Member" : "Add Team Member"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input
                  placeholder="e.g. Jane Smith"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  placeholder="jane@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Role / Job Title (optional)</Label>
                <Input
                  placeholder="e.g. Product Manager"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Birthday (optional)</Label>
                <Input
                  type="date"
                  value={form.birthday}
                  onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                />
                <p className="text-xs text-gray-400">Used to celebrate birthdays on the team planner 🎂</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!form.name || !form.email}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {editingMember ? "Save Changes" : "Add Member"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}