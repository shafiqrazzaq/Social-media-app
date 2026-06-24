import { createSlice } from "@reduxjs/toolkit";

const rtnSlice = createSlice({
  name: "realTimeNotification",
  initialState: {
    likeNotification: [],
    messageNotifications: [],
  },
  reducers: {
    setLikeNotification: (state, action) => {
      const notification = action.payload;

      if (!notification) return;

      if (notification.type === "like") {
        const alreadyExists = state.likeNotification.some(
          (item) =>
            item.userId === notification.userId &&
            item.postId === notification.postId
        );

        if (!alreadyExists) {
          state.likeNotification.unshift({
            ...notification,
            isRead: false,
          });
        }
      }

      if (notification.type === "dislike") {
        state.likeNotification = state.likeNotification.filter(
          (item) =>
            !(
              item.userId === notification.userId &&
              item.postId === notification.postId
            )
        );
      }
    },

    markNotificationsAsRead: (state) => {
      state.likeNotification = state.likeNotification.map((item) => ({
        ...item,
        isRead: true,
      }));
    },

    clearLikeNotifications: (state) => {
      state.likeNotification = [];
    },

    setMessageNotification: (state, action) => {
      const notification = action.payload;

      if (!notification?.messageId) return;

      const alreadyExists = state.messageNotifications.some(
        (item) => item.messageId === notification.messageId
      );

      if (!alreadyExists) {
        state.messageNotifications.unshift({
          ...notification,
          isRead: false,
        });
      }
    },

    markMessageNotificationsAsRead: (state, action) => {
      const senderId = action.payload;

      state.messageNotifications = state.messageNotifications.map((item) => {
        if (!senderId || item.senderId === senderId) {
          return {
            ...item,
            isRead: true,
          };
        }

        return item;
      });
    },

    clearMessageNotifications: (state) => {
      state.messageNotifications = [];
    },
  },
});

export const {
  setLikeNotification,
  markNotificationsAsRead,
  clearLikeNotifications,
  setMessageNotification,
  markMessageNotificationsAsRead,
  clearMessageNotifications,
} = rtnSlice.actions;

export default rtnSlice.reducer;