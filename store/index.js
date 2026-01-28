import { createStore } from "vuex";

export default createStore({
  state: () => ({
    currentUser: {
      id: "user_001",
      avatar: "/static/avatars/default.jpg",
      nickname: "我",
      signature: "这个人很懒",
      level: 1,
      exp: 0,
      maxExp: 100,
    },
    sessions: [],
    contacts: [],
    friendRequests: [],
  }),

  getters: {
    topSessions: (state) => state.sessions.filter((s) => s.isTop),
    normalSessions: (state) => state.sessions.filter((s) => !s.isTop),
    pendingRequests: (state) =>
      state.friendRequests.filter((r) => r.status === "pending"),
  },

  mutations: {
    SET_SESSIONS(state, sessions) {
      state.sessions = sessions;
    },
    SET_CONTACTS(state, contacts) {
      state.contacts = contacts;
    },
    SET_FRIEND_REQUESTS(state, requests) {
      state.friendRequests = requests;
    },
    UPDATE_SESSION_LAST_MESSAGE(state, { sessionId, message }) {
      const session = state.sessions.find((s) => s.id === sessionId);
      if (session) {
        session.lastMessage = message;
      }
    },
    INCREMENT_UNREAD(state, sessionId) {
      const session = state.sessions.find((s) => s.id === sessionId);
      if (session) {
        session.unreadCount = (session.unreadCount || 0) + 1;
      }
    },
    CLEAR_UNREAD(state, sessionId) {
      const session = state.sessions.find((s) => s.id === sessionId);
      if (session) {
        session.unreadCount = 0;
      }
    },
    TOGGLE_SESSION_TOP(state, sessionId) {
      const session = state.sessions.find((s) => s.id === sessionId);
      if (session) {
        session.isTop = !session.isTop;
      }
    },
    UPDATE_REQUEST_STATUS(state, { requestId, status }) {
      const request = state.friendRequests.find((r) => r.id === requestId);
      if (request) {
        request.status = status;
      }
    },
    ADD_CONTACT(state, contact) {
      state.contacts.unshift(contact);
    },
    DELETE_SESSION(state, sessionId) {
      state.sessions = state.sessions.filter((s) => s.id !== sessionId);
    },
  },

  actions: {
    async loadSessions({ commit }) {
      const res = await uni.request({ url: "/mock/sessions.json" });
      commit("SET_SESSIONS", res.data || []);
      return res.data;
    },

    async loadContacts({ commit }) {
      const res = await uni.request({ url: "/mock/contacts.json" });
      commit("SET_CONTACTS", res.data || []);
      return res.data;
    },

    async loadFriendRequests({ commit }) {
      const res = await uni.request({ url: "/mock/friendRequests.json" });
      commit("SET_FRIEND_REQUESTS", res.data || []);
      return res.data;
    },

    async loadMessages({ state }, sessionId) {
      const res = await uni.request({
        url: `/mock/messages/${sessionId}.json`,
      });
      return res.data || [];
    },

    async acceptFriendRequest({ commit, state }, request) {
      const newContact = {
        id: `contact_${Date.now()}`,
        avatar: request.avatar,
        nickname: request.nickname,
        signature: request.signature || "这个人很懒",
        level: Math.floor(Math.random() * 10) + 1,
        isOnline: Math.random() > 0.5,
        addedAt: new Date().toISOString(),
      };
      commit("ADD_CONTACT", newContact);
      commit("UPDATE_REQUEST_STATUS", {
        requestId: request.id,
        status: "accepted",
      });
      return newContact;
    },

    async rejectFriendRequest({ commit }, requestId) {
      commit("UPDATE_REQUEST_STATUS", { requestId, status: "rejected" });
    },
  },
});
