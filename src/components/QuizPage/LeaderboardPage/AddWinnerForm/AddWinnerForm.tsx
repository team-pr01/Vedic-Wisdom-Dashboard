/* eslint-disable @typescript-eslint/no-explicit-any */
import { CheckCircle2, Search, User } from "lucide-react";
import { useMemo } from "react";

type TAddWinnerFormProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isUsersLoading: boolean;
  isUsersFetching: boolean;
  users: any[];
  selectedUser: any | null;
  onSelectUser: (user: any) => void;
  onClearSelectedUser: () => void;
  selectedRank: number;
  onRankChange: (rank: number) => void;
  maxRank: number;
  onAddWinner: () => void;
};

const AddWinnerForm = ({
  searchQuery,
  onSearchChange,
  isUsersLoading,
  isUsersFetching,
  users,
  selectedUser,
  onSelectUser,
  onClearSelectedUser,
  selectedRank,
  onRankChange,
  maxRank,
  onAddWinner,
}: TAddWinnerFormProps) => {
  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.trim().toLowerCase();
    return users.filter(
      (u: any) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  return (
    <div className="bg-white border border-primary-10/30 rounded-2xl p-5 space-y-4">
      <h2 className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
        <User size={15} className="text-primary-10" />
        Add Winner Manually
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search user */}
        <div className="md:col-span-2 relative">
          <label className="block text-xs font-medium text-neutral-500 mb-1.5">
            Search User
          </label>
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-10/30 focus:border-primary-10"
            />
          </div>

          {searchQuery.trim() && (
            <div className="absolute z-20 mt-1 w-full bg-white border border-neutral-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
              {isUsersLoading || isUsersFetching ? (
                <p className="text-xs text-neutral-400 text-center py-3">
                  Searching...
                </p>
              ) : filteredUsers.length === 0 ? (
                <p className="text-xs text-neutral-400 text-center py-3">
                  No users found
                </p>
              ) : (
                filteredUsers.map((user: any) => (
                  <button
                    key={user?._id}
                    type="button"
                    onClick={() => onSelectUser(user)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-neutral-50 transition-colors text-left cursor-pointer"
                  >
                    {user?.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-10/10 text-primary-10 flex items-center justify-center shrink-0">
                        <User size={15} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-neutral-900 truncate">
                        {user?.name}
                      </p>
                      <p className="text-xs text-neutral-500 truncate">
                        {user?.email}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Rank */}
        <div>
          <label className="block text-xs font-medium text-neutral-500 mb-1.5">
            Rank Position
          </label>
          <input
            type="number"
            min={1}
            max={maxRank}
            value={selectedRank}
            onChange={(e) => onRankChange(Number(e.target.value))}
            className="w-full px-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-10/30 focus:border-primary-10"
          />
        </div>
      </div>

      {/* Selected user preview */}
      {selectedUser && (
        <div className="flex items-center justify-between gap-3 bg-primary-10/5 border border-primary-10/20 rounded-lg p-3">
          <div className="flex items-center gap-3 min-w-0">
            {selectedUser.profilePicture ? (
              <img
                src={selectedUser.profilePicture}
                alt={selectedUser.name}
                className="w-9 h-9 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary-10 text-white flex items-center justify-center shrink-0">
                <User size={16} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900 truncate">
                {selectedUser.name}
              </p>
              <p className="text-xs text-neutral-500 truncate">
                {selectedUser.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClearSelectedUser}
              className="text-xs text-neutral-500 hover:text-neutral-700 px-2 py-1 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onAddWinner}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-10 text-white text-xs font-medium hover:opacity-90 cursor-pointer"
            >
              <CheckCircle2 size={13} />
              Add at Rank #{selectedRank}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddWinnerForm;