import { create } from 'zustand'


export const useUserInvoice = create((set) => ({
    userInvoice: '',
}))


export const useUserInvoiceTotal = create((set) => ({
    userInvoiceTotal: '',
}))


export const useUserInvoiceData = create((set) => ({
    userInvoiceData: '',
}))
