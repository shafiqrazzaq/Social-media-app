import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { addMessage } from "@/redux/chatSlice";
import { markMessageNotificationsAsRead } from "@/redux/rtnSlice";

const useGetRTM = () => {
  const dispatch = useDispatch();

  const { socket } = useSelector((store) => store.socketio);
  const { selectedUser } = useSelector((store) => store.auth);

  useEffect(() => {
    if (!socket) return;

    const newMessageHandler = (newMessage) => {
      if (newMessage?.senderId === selectedUser?._id) {
        dispatch(addMessage(newMessage));
        dispatch(markMessageNotificationsAsRead(newMessage.senderId));
      }
    };

    socket.on("newMessage", newMessageHandler);

    return () => {
      socket.off("newMessage", newMessageHandler);
    };
  }, [socket, selectedUser, dispatch]);
};

export default useGetRTM;