import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const SuggestedUsers = () => {
  const { suggestedUsers } = useSelector((store) => store.auth);

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-sm font-semibold text-neutral-500">
          Suggested for you
        </h1>

        <button
          type="button"
          className="text-xs font-semibold text-neutral-950 hover:text-neutral-500"
        >
          See All
        </button>
      </div>

      <div className="space-y-4">
        {suggestedUsers?.length > 0 ? (
          suggestedUsers.map((user) => (
            <div key={user._id} className="flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <Link to={`/profile/${user?._id}`} className="shrink-0">
                  <Avatar className="h-9 w-9">
                    <AvatarImage
                      src={user?.profilePicture}
                      alt={user?.username}
                    />
                    <AvatarFallback className="text-xs">
                      {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                <div className="min-w-0">
                  <Link to={`/profile/${user?._id}`}>
                    <h1 className="truncate text-sm font-semibold text-neutral-950 hover:text-neutral-500">
                      {user?.username}
                    </h1>
                  </Link>

                  <p className="truncate text-xs text-neutral-500">
                    {user?.bio || "Suggested for you"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="ml-3 shrink-0 text-xs font-semibold text-sky-500 hover:text-sky-700"
              >
                Follow
              </button>
            </div>
          ))
        ) : (
          <p className="py-4 text-sm text-neutral-500">
            No suggestions available.
          </p>
        )}
      </div>

      <div className="mt-8 text-[11px] leading-4 text-neutral-400">
        <p>About · Help · Press · API · Jobs · Privacy · Terms</p>
        <p className="mt-4 uppercase">© 2026 Instagram Clone</p>
      </div>
    </div>
  );
};

export default SuggestedUsers;