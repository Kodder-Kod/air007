import { create } from 'zustand'


export const useUserLpo = create((set) => ({
    userLpo: '',
}))


export const useUserLpoTotal = create((set) => ({
    userLpoTotal: '',
}))


export const useUserLpoData = create((set) => ({
    userLpoData: '',
}))
