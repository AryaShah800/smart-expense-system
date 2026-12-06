import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";
import { useGroups, useInvalidateGroups } from "../hooks/queries";
import { loadErrorText, toLoadError } from "../store/loadError";
import CreateGroupModal from "../components/groups/CreateGroupModal";
import JoinGroupModal from "../components/groups/JoinGroupModal";
import DataErrorState from "../components/DataErrorState";
import SpotlightCard from "../components/ui/SpotlightCard";
import { PressableButton } from "../components/ui/Pressable";
import { fadeUpItem, staggerContainer } from "../lib/motion";
import "../styles/groups.css";
import { Users, Plane, Home, Heart, User, ArrowRight } from "lucide-react";

const GROUP_ICONS = { Trip: Plane, Home, Couple: Heart } as const;
const iconFor = (type: string) => GROUP_ICONS[type as keyof typeof GROUP_ICONS] ?? Users;

function Groups() {
  const groupsQuery = useGroups();
  const invalidateGroups = useInvalidateGroups();
  const groups = groupsQuery.data ?? [];
  // Cached groups stay on screen while a background refetch runs.
  const loading = groupsQuery.isPending;
  const error = groupsQuery.error
    ? loadErrorText(
        toLoadError(groupsQuery.error, "Failed to load groups."),
        "Server is currently offline or unreachable. Please verify your connection."
      )
    : "";
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);


  const fetchGroups = () => {
    groupsQuery.refetch();
  };
  const onGroupsChanged = () => {
    invalidateGroups();
  };

  return (
    <div className="groups-page">
      <div className="groups-container">
        <div className="groups-header-row">
          <div>
            <h2>My Groups</h2>
            <p className="groups-subtitle">Manage shared expenses</p>
          </div>

          <div className="groups-actions">
            <PressableButton className="btn-secondary" onClick={() => setShowJoinModal(true)}>
              Enter Code
            </PressableButton>
            <PressableButton className="btn-primary" onClick={() => setShowCreateModal(true)}>
              + Create Group
            </PressableButton>
          </div>
        </div>

        {loading ? (
          <div className="groups-loading">
            <div className="spinner"></div>
            <p>Loading your groups...</p>
          </div>
        ) : error ? (
          <DataErrorState
            title="Groups Unavailable"
            message={error}
            onRetry={fetchGroups}
          />
        ) : groups.length === 0 ? (
          <div className="groups-empty">
            <div className="empty-icon"><Users size={32} strokeWidth={1.5} aria-hidden="true" /></div>
            <h3>No groups yet</h3>
            <p>Create a group with friends or join one via code!</p>
            <PressableButton className="btn-primary mt-4" onClick={() => setShowCreateModal(true)}>
              Create First Group
            </PressableButton>
          </div>
        ) : (
          <motion.div className="groups-grid" variants={staggerContainer} initial="hidden" animate="show">
            {groups.map((group) => {
              const Icon = iconFor(group.type);
              return (
                // Spotlight card lifts and glows; the link inside fills it, so the whole card is
                // reachable with Tab, opens with Enter, and can open in a new tab.
                <SpotlightCard key={group._id} interactive className="group-card" variants={fadeUpItem}>
                  <Link className="group-card-link" to={`/groups/${group._id}`}>
                    <div className="group-card-header">
                      <div className={`group-icon ${group.type.toLowerCase()}`}>
                        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <span className="group-badge">{group.type}</span>
                    </div>

                    <h3>{group.name}</h3>

                    <div className="group-card-footer">
                      <span className="member-count num">
                        <User size={13} strokeWidth={1.75} aria-hidden="true" /> {group.members.length} member{group.members.length !== 1 && "s"}
                      </span>
                      <div className="arrow-btn"><ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" /></div>
                    </div>
                  </Link>
                </SpotlightCard>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* MODALS */}
      {/* AnimatePresence keeps the modal mounted while it animates out */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateGroupModal
            key="CreateGroupModal"
            onClose={() => setShowCreateModal(false)}
            onCreated={onGroupsChanged}
          />
        )}
      </AnimatePresence>

      {/* AnimatePresence keeps the modal mounted while it animates out */}
      <AnimatePresence>
        {showJoinModal && (
          <JoinGroupModal
            key="JoinGroupModal"
            onClose={() => setShowJoinModal(false)}
            onJoined={onGroupsChanged}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
export default Groups;
