import { MessageCircle, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";

import Messages from "./Messages";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";

import { setSelectedUser } from "@/redux/authSlice";
import { setMessages } from "@/redux/chatSlice";
import { markMessageNotificationsAsRead } from "@/redux/rtnSlice";

const ChatPage = () => {
  const dispatch = useDispatch();

  const { user, suggestedUsers, selectedUser } = useSelector(
    (store) => store.auth
  );

  const chatState = useSelector((store) => store.chat);
  const onlineUsers = chatState?.onlineUsers || chatState?.isOnlineUsers || [];
  const messages = chatState?.messages || chatState?.message || [];

  const [textMessage, setTextMessage] = useState("");
  const [sending, setSending] = useState(false);

const selectUserHandler = (suggestedUser) => {
  dispatch(setSelectedUser(suggestedUser));
  dispatch(markMessageNotificationsAsRead(suggestedUser?._id));
};
  const sendMessageHandler = async () => {
    if (!textMessage.trim() || !selectedUser?._id || sending) return;

    try {
      setSending(true);

      const res = await axios.post(
        `http://localhost:8000/api/message/send/${selectedUser._id}`,
        { textMessage: textMessage.trim() },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(setMessages([...messages, res.data.newMessage]));
        setTextMessage("");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Message send failed");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    return () => {
      dispatch(setSelectedUser(null));
    };
  }, [dispatch]);

  return (
    <div className="flex h-screen bg-white">
      <section className="w-full max-w-[360px] border-r border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-5 py-5">
          <h1 className="text-xl font-bold text-neutral-950">
            {user?.username}
          </h1>
        </div>

        <div className="h-[calc(100vh-73px)] overflow-y-auto py-2">
          {suggestedUsers?.length > 0 ? (
            suggestedUsers.map((suggestedUser) => {
              const isOnline = onlineUsers.includes(suggestedUser?._id);
              const isActive = selectedUser?._id === suggestedUser?._id;

              return (
                <button
                  type="button"
                  key={suggestedUser?._id}
                  onClick={() => selectUserHandler(suggestedUser)}
                  className={`flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-neutral-50 ${
                    isActive ? "bg-neutral-100" : "bg-white"
                  }`}
                >
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarImage
                        src={suggestedUser?.profilePicture}
                        alt={suggestedUser?.username}
                      />
                      <AvatarFallback className="text-xs">
                        {suggestedUser?.username?.slice(0, 2)?.toUpperCase() ||
                          "U"}
                      </AvatarFallback>
                    </Avatar>

                    {isOnline && (
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-neutral-950">
                      {suggestedUser?.username}
                    </h2>

                    <p
                      className={`text-xs ${
                        isOnline ? "text-green-600" : "text-neutral-500"
                      }`}
                    >
                      {isOnline ? "Active now" : "Offline"}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <p className="px-5 py-6 text-sm text-neutral-500">
              No users available.
            </p>
          )}
        </div>
      </section>

      {selectedUser ? (
        <section className="flex min-w-0 flex-1 flex-col bg-white">
          <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4">
            <Avatar className="h-10 w-10">
              <AvatarImage
                src={selectedUser?.profilePicture}
                alt={selectedUser?.username}
              />
              <AvatarFallback className="text-xs">
                {selectedUser?.username?.slice(0, 2)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>

            <div>
              <h2 className="text-sm font-semibold text-neutral-950">
                {selectedUser?.username}
              </h2>

              <p className="text-xs text-neutral-500">
                {onlineUsers.includes(selectedUser?._id)
                  ? "Active now"
                  : "Offline"}
              </p>
            </div>
          </div>

          <Messages selectedUser={selectedUser} />

          <div className="border-t border-neutral-200 px-5 py-4">
            <div className="flex items-center gap-3 rounded-full border border-neutral-300 px-4 py-2">
              <input
                type="text"
                value={textMessage}
                onChange={(e) => setTextMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendMessageHandler();
                  }
                }}
                placeholder="Message..."
                className="w-full border-none bg-transparent text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
              />

              <Button
                type="button"
                onClick={sendMessageHandler}
                disabled={!textMessage.trim() || sending}
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full text-sky-500 hover:bg-sky-50 hover:text-sky-600 disabled:text-sky-200"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center bg-white text-center">
          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-neutral-950">
            <MessageCircle className="h-12 w-12 text-neutral-950" />
          </div>

          <h1 className="text-xl font-normal text-neutral-950">
            Your messages
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Send private photos and messages to a friend.
          </p>
        </div>
      )}
    </div>
  );
};

export default ChatPage;