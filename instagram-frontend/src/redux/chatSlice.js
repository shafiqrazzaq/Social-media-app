import { createSlice } from "@reduxjs/toolkit";

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    onlineUsers: [],
    messages: [],
  },
  reducers: {
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload || [];
    },

    setMessages: (state, action) => {
      state.messages = action.payload || [];
    },

    addMessage: (state, action) => {
      const newMessage = action.payload;

      if (!newMessage?._id) return;

      const alreadyExists = state.messages.some(
        (message) => message._id === newMessage._id
      );

      if (!alreadyExists) {
        state.messages.push(newMessage);
      }
    },
  },
});

export const { setOnlineUsers, setMessages, addMessage } = chatSlice.actions;
export default chatSlice.reducer;