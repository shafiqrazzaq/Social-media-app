import {
  Heart,
  Home,
  LogOut,
  MessageCircle,
  PlusSquare,
  Search,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import CreatePost from "./CreatePost";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

import { setAuthUser } from "@/redux/authSlice";
import { setPosts, setSelectedPost } from "@/redux/postSlice";
import {
  markMessageNotificationsAsRead,
  markNotificationsAsRead,
} from "@/redux/rtnSlice";

const LeftSidebar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((store) => store.auth);
  const { likeNotification, messageNotifications } = useSelector(
    (store) => store.realTimeNotification
  );

  const [open, setOpen] = useState(false);

  const unreadLikeNotificationCount =
    likeNotification?.filter((notification) => !notification.isRead).length ||
    0;

  const unreadMessageNotificationCount =
    messageNotifications?.filter((notification) => !notification.isRead)
      .length || 0;

  const logoutHandler = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/user/logout", {
        withCredentials: true,
      });

      if (res.data.success || res.data.message) {
        dispatch(setAuthUser(null));
        dispatch(setSelectedPost(null));
        dispatch(setPosts([]));
        navigate("/login");
        toast.success(res.data.message || "Logged out successfully");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Logout failed");
    }
  };

  const sidebarHandler = (textType) => {
    if (textType === "Logout") {
      logoutHandler();
      return;
    }

    if (textType === "Create") {
      setOpen(true);
      return;
    }

    if (textType === "Profile") {
      navigate(`/profile/${user?._id}`);
      return;
    }

    if (textType === "Home") {
      navigate("/");
      return;
    }

    if (textType === "Messages") {
      dispatch(markMessageNotificationsAsRead());
      navigate("/chat");
      return;
    }
  };

  const sidebarItems = [
    { icon: <Home size={26} />, text: "Home" },
    { icon: <Search size={26} />, text: "Search" },
    { icon: <TrendingUp size={26} />, text: "Explore" },
    { icon: <MessageCircle size={26} />, text: "Messages" },
    { icon: <Heart size={26} />, text: "Notifications" },
    { icon: <PlusSquare size={26} />, text: "Create" },
    {
      icon: (
        <Avatar className="h-7 w-7">
          <AvatarImage src={user?.profilePicture} />
          <AvatarFallback className="text-xs">
            {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
      ),
      text: "Profile",
    },
    { icon: <LogOut size={26} />, text: "Logout" },
  ];

  return (
    <>
      <aside className="fixed left-0 top-0 z-10 hidden h-screen w-[244px] border-r border-neutral-200 bg-white px-3 py-8 md:block">
        <div className="flex h-full flex-col">
          <h1
            onClick={() => navigate("/")}
            className="mb-9 cursor-pointer px-3 font-serif text-[30px] font-semibold tracking-tight text-neutral-950"
          >
            Instagram
          </h1>

          <nav className="flex flex-1 flex-col gap-1">
            {sidebarItems.map((item) => (
              <div
                onClick={() => sidebarHandler(item.text)}
                key={item.text}
                className="relative flex cursor-pointer items-center gap-4 rounded-lg px-3 py-3 text-[16px] text-neutral-950 transition hover:bg-neutral-100"
              >
                <div className="relative flex h-7 w-7 items-center justify-center">
                  {item.icon}

                  {item.text === "Messages" &&
                    unreadMessageNotificationCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                        {unreadMessageNotificationCount}
                      </span>
                    )}

                  {item.text === "Notifications" &&
                    unreadLikeNotificationCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                        {unreadLikeNotificationCount}
                      </span>
                    )}
                </div>

                <span className="font-medium">{item.text}</span>

                {item.text === "Notifications" && (
                  <Popover
                    onOpenChange={(isOpen) => {
                      if (isOpen && unreadLikeNotificationCount > 0) {
                        dispatch(markNotificationsAsRead());
                      }
                    }}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute inset-0 h-full w-full opacity-0"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </PopoverTrigger>

                    <PopoverContent
                      align="start"
                      side="right"
                      className="w-80 rounded-xl border border-neutral-200 bg-white p-0 shadow-lg"
                    >
                      <div className="border-b border-neutral-200 px-4 py-3">
                        <h2 className="text-base font-semibold text-neutral-950">
                          Notifications
                        </h2>
                      </div>

                      <div className="max-h-80 overflow-y-auto p-2">
                        {likeNotification?.length === 0 ? (
                          <p className="px-3 py-6 text-center text-sm text-neutral-500">
                            No new notification
                          </p>
                        ) : (
                          likeNotification.map((notification) => (
                            <div
                              key={`${notification.userId}-${notification.postId}`}
                              className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-neutral-50"
                            >
                              <Avatar className="h-10 w-10">
                                <AvatarImage
                                  src={notification.userDetails?.profilePicture}
                                />
                                <AvatarFallback className="text-xs">
                                  {notification.userDetails?.username
                                    ?.slice(0, 2)
                                    ?.toUpperCase() || "U"}
                                </AvatarFallback>
                              </Avatar>

                              <p className="text-sm text-neutral-700">
                                <span className="font-semibold text-neutral-950">
                                  {notification.userDetails?.username}
                                </span>{" "}
                                liked your post
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <CreatePost open={open} setOpen={setOpen} />
    </>
  );
};

export default LeftSidebar;