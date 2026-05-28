import { create } from 'zustand'


export const useUserNotes = create((set) => ({
    userNotes: '',
}))


export const useUserNotesTotal = create((set) => ({
    userNotesTotal: '',
}))


export const useUserNotesData = create((set) => ({
    userNotesData: '',
}))
