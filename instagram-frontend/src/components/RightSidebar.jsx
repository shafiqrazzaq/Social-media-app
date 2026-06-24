import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import SuggestedUsers from "./SuggestedUsers";

const RightSidebar = () => {
  const { user } = useSelector((store) => store.auth);

  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to={`/profile/${user?._id}`}
          className="flex min-w-0 items-center gap-3"
        >
          <Avatar className="h-11 w-11">
            <AvatarImage src={user?.profilePicture} alt={user?.username} />
            <AvatarFallback className="text-xs">
              {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-neutral-950">
              {user?.username}
            </h1>
            <p className="truncate text-sm text-neutral-500">
              {user?.bio || "Bio here..."}
            </p>
          </div>
        </Link>

        <button
          type="button"
          className="text-xs font-semibold text-sky-500 hover:text-sky-700"
        >
          Switch
        </button>
      </div>

      <SuggestedUsers />
    </div>
  );
};

export default RightSidebar;