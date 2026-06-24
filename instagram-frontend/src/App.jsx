import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { io } from "socket.io-client";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";

import Signup from "./components/Signup";
import Home from "./components/Home";
import Login from "./components/Login";
import MainLayout from "./components/MainLayout";
import Profile from "./components/Profile";
import EditProfile from "./components/EditProfile";
import ChatPage from "./components/ChatPage";
import ProtectedRoutes from "./components/ProtectedRoutes";

import { setSocket } from "./redux/socketSlice";
import { setOnlineUsers } from "./redux/chatSlice";
import {
  markMessageNotificationsAsRead,
  setLikeNotification,
  setMessageNotification,
} from "./redux/rtnSlice";

const browserRouter = createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoutes>
        <MainLayout />
      </ProtectedRoutes>
    ),
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/profile/:id",
        element: <Profile />,
      },
      {
        path: "/account/edit",
        element: <EditProfile />,
      },
      {
        path: "/chat",
        element: <ChatPage />,
      },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
]);

const App = () => {
  const { user } = useSelector((store) => store.auth);
  const { selectedUser } = useSelector((store) => store.auth);
const selectedUserRef = useRef(null);

useEffect(() => {
  selectedUserRef.current = selectedUser;
}, [selectedUser]);
  const { socket } = useSelector((store) => store.socketio);
  const dispatch = useDispatch();

  useEffect(() => {
    if (user) {
      const socketio = io("http://localhost:8000", {
        query: {
          userId: user?._id,
        },
        transports: ["websocket"],
      });

      dispatch(setSocket(socketio));

      socketio.on("getOnlineUsers", (onlineUsers) => {
        dispatch(setOnlineUsers(onlineUsers));
      });

      socketio.on("notification", (notification) => {
        dispatch(setLikeNotification(notification));
      });
socketio.on("messageNotification", (notification) => {
  const currentSelectedUser = selectedUserRef.current;

  if (currentSelectedUser?._id === notification.senderId) {
    dispatch(markMessageNotificationsAsRead(notification.senderId));
    return;
  }

  dispatch(setMessageNotification(notification));

  toast.info(
    `${notification?.senderDetails?.username || "Someone"} sent you a message`
  );
});
      return () => {
        socketio.close();
        dispatch(setSocket(null));
      };
    }

    if (socket) {
      socket.close();
      dispatch(setSocket(null));
    }
  }, [user, dispatch]);

  return <RouterProvider router={browserRouter} />;
};

export default App;