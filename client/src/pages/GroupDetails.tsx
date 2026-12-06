import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useParams, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import api, { apiErrorMessage } from "../api/axios";
import DataErrorState from "../components/DataErrorState";
import { queryKeys } from "../api/queryClient";
import { useGroupDetails } from "../hooks/queries";
import { summarizeBalance } from "../utils/splitSummary";
import { useAuth } from "../hooks/useAuth";
import AddExpenseModal from "../components/groups/AddExpenseModal";
import SettleUpModal from "../components/groups/SettleUpModal";
import InviteMemberModal from "../components/groups/InviteMemberModal";
import BalancesPanel from "../components/groups/BalancesPanel";
import GroupExpenseList from "../components/groups/GroupExpenseList";
import { PressableButton } from "../components/ui/Pressable";
import "../styles/GroupDetails.css";
import { ClipboardList, HandCoins } from "lucide-react";

function GroupDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const detailsQuery = useGroupDetails(id);
  const queryClient = useQueryClient();
  const group = detailsQuery.data?.group ?? null;
  const expenses = detailsQuery.data?.expenses ?? [];
  const splits = detailsQuery.data?.splits ?? null;
  const loading = detailsQuery.isPending;
  const [copySuccess, setCopySuccess] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Refresh this group and the groups list after an expense, settlement or invite.
  const fetchData = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.group(id) });
    queryClient.invalidateQueries({ queryKey: queryKeys.groups });
  };

  /* ===================== ACTIONS ===================== */

  const handleDeleteGroup = async () => {
    if (!window.confirm("Are you sure? This will delete the group and all expenses permanently.")) return;
    try {
      await api.delete(`/groups/${id}`);
      queryClient.removeQueries({ queryKey: queryKeys.group(id) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.groups });
      navigate("/groups");
    } catch (err) {
      alert(apiErrorMessage(err, "Failed to delete group"));
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      await api.delete(`/groups/expenses/${expenseId}`);
      fetchData();
    } catch (err) {
      alert(apiErrorMessage(err, "Failed to delete expense"));
    }
  };

  const copyJoinCode = () => {
    if (!group) return;
    const code = group.joinCode || group._id;
    navigator.clipboard.writeText(code);
    setCopySuccess("Code Copied!");
    setTimeout(() => setCopySuccess(""), 2000);
  };

  if (loading) return <div className="group-details-status">Loading...</div>;
  if (!group && detailsQuery.error) {
    // 403/404 really mean "no such group for you"; anything else (offline, 500) is retryable, not "not found".
    const status = axios.isAxiosError(detailsQuery.error) ? detailsQuery.error.response?.status : undefined;
    if (status !== 403 && status !== 404) {
      return (
        <DataErrorState
          title="Group unavailable"
          message={apiErrorMessage(detailsQuery.error, "We couldn't load this group. Check your connection and try again.")}
          onRetry={() => void detailsQuery.refetch()}
        />
      );
    }
  }
  if (!group) return <div className="group-details-status">Group not found</div>;

  const isAdmin = user?._id === group.adminId?._id;
  const myId = user?._id;

  const summaryText = summarizeBalance(splits, myId, user?.currency);

  return (
    <div className="group-details-page">

      {/* HEADER SECTION */}
      <div className="group-header">
        <div className="group-title">
          <h2>{group.name}</h2>

          <div className="group-meta">
            <span>{group.type}</span>
            <span className="meta-divider">•</span>
            <span>{group.members?.length} Members</span>
            <span className="meta-divider">|</span>

            <button
              type="button"
              className="btn-link"
              onClick={() => setShowInviteModal(true)}
            >
              + Invite Email
            </button>

            <span className="meta-divider">|</span>

            <button
              type="button"
              className="btn-copy"
              onClick={copyJoinCode}
              title="Copy Invite Code to share"
            >
              <ClipboardList size={16} strokeWidth={1.75} aria-hidden="true" />
              {copySuccess || (group.joinCode ? `Code: ${group.joinCode}` : "Copy ID")}
            </button>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn-delete"
            onClick={handleDeleteGroup}
          >
            Delete Group
          </button>
        )}
      </div>

      {/* ACTION BAR */}
      <div className="action-bar">
        <PressableButton className="action-btn btn-add-expense" onClick={() => setShowAddModal(true)}>
          <span aria-hidden="true">+</span> Add Expense
        </PressableButton>

        <PressableButton className="action-btn btn-settle-up" onClick={() => setShowSettleModal(true)}>
          <HandCoins size={16} strokeWidth={1.75} aria-hidden="true" /> Settle up
        </PressableButton>
      </div>

      {/* SUMMARY CARD */}
      {/* SUMMARY: the sentence cross-fades when a payment changes it */}
      <div className="summary-banner" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.h3
            key={summaryText}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
          >
            {summaryText}
          </motion.h3>
        </AnimatePresence>
      </div>

      {/* MAIN CONTENT GRID */}
      <div className="details-grid">

        <GroupExpenseList
          expenses={expenses}
          myId={myId}
          myUsername={user?.username}
          isAdmin={isAdmin}
          currency={user?.currency}
          onDelete={handleDeleteExpense}
        />

        <BalancesPanel
          balances={splits?.balances ?? []}
          settlements={splits?.settlements ?? []}
          myId={myId}
          myUsername={user?.username}
          currency={user?.currency}
          onPay={() => setShowSettleModal(true)}
        />
      </div>

      {/* AnimatePresence keeps the modal mounted while it animates out */}
      <AnimatePresence>
        {showAddModal && (
          <AddExpenseModal
            key="AddExpenseModal"
            groupId={id}
            groupMembers={group.members}
            onClose={() => setShowAddModal(false)}
            onAdded={fetchData}
          />
        )}
      </AnimatePresence>

      {/* AnimatePresence keeps the modal mounted while it animates out */}
      <AnimatePresence>
        {showSettleModal && (
          <SettleUpModal
            key="SettleUpModal"
            groupId={id}
            groupMembers={group.members.filter((m) => m._id !== user?._id)}
            onClose={() => setShowSettleModal(false)}
            onSettled={fetchData}
          />
        )}
      </AnimatePresence>

      {/* AnimatePresence keeps the modal mounted while it animates out */}
      <AnimatePresence>
        {showInviteModal && (
          <InviteMemberModal
            key="InviteMemberModal"
            groupId={id}
            onClose={() => setShowInviteModal(false)}
            onInvited={fetchData}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default GroupDetails;