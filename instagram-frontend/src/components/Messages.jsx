import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import useGetAllMessage from "@/hooks/useGetAllMessage";
import useGetRTM from "@/hooks/useGetRTM";

import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";

const Messages = ({ selectedUser }) => {
  useGetAllMessage();
  useGetRTM();

  const { user } = useSelector((store) => store.auth);

  const chatState = useSelector((store) => store.chat);
  const messages = chatState?.messages || chatState?.message || [];

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="flex flex-col items-center justify-center border-b border-neutral-200 px-4 py-6">
        <Avatar className="h-20 w-20">
          <AvatarImage
            src={selectedUser?.profilePicture}
            alt={selectedUser?.username}
          />
          <AvatarFallback className="text-lg">
            {selectedUser?.username?.slice(0, 2)?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>

        <h2 className="mt-3 text-base font-semibold text-neutral-950">
          {selectedUser?.username}
        </h2>

        <p className="mt-1 text-sm text-neutral-500">
          {selectedUser?.bio || "Instagram user"}
        </p>

        <Link to={`/profile/${selectedUser?._id}`}>
          <Button
            type="button"
            variant="secondary"
            className="mt-4 h-8 bg-neutral-100 px-4 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
          >
            View profile
          </Button>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {messages.length > 0 ? (
          <div className="flex flex-col gap-2">
            {messages.map((msg) => {
              const isOwnMessage = msg?.senderId === user?._id;

              return (
                <div
                  key={msg?._id}
                  className={`flex ${
                    isOwnMessage ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isOwnMessage && (
                    <Avatar className="mr-2 h-7 w-7 self-end">
                      <AvatarImage
                        src={selectedUser?.profilePicture}
                        alt={selectedUser?.username}
                      />
                      <AvatarFallback className="text-[10px]">
                        {selectedUser?.username
                          ?.slice(0, 2)
                          ?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm leading-5 ${
                      isOwnMessage
                        ? "bg-sky-500 text-white"
                        : "bg-neutral-100 text-neutral-950"
                    }`}
                  >
                    {msg?.message}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-center">
            <p className="text-sm text-neutral-500">
              No messages yet. Start the conversation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;