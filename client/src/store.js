import { create } from 'zustand';

const getOrCreateGuestId = () => {
  let guestId = localStorage.getItem('guestId');
  if (!guestId) {
    guestId = `Guest-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('guestId', guestId);
  }
  return guestId;
};

export const useStore = create((set, get) => ({
  guestId: getOrCreateGuestId(),
  displayName: localStorage.getItem('displayName') || '',
  setDisplayName: (name) => {
    localStorage.setItem('displayName', name);
    set({ displayName: name });
  },
  socket: null,
  setSocket: (socket) => set({ socket }),
  currentRoom: null,
  setCurrentRoom: (room) => set({ currentRoom: room }),
}));

