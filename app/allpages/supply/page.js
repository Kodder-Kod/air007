"use client"

import itemsdata from "@/app/data/items";
import { useState } from "react";
import categoriesdata from "@/app/data/categories";
import { ref, update, push, remove } from 'firebase/database';
import { db } from "../../../config";
import { FaBoxOpen, FaClock, FaDollarSign, FaLocationArrow, FaMoneyBill, FaTags, FaTruck, FaUser } from "react-icons/fa";
import { MdEmail, MdLocationCity } from "react-icons/md"
import { GiPadlock } from "react-icons/gi";
import { GiDialPadlock } from "react-icons/gi";
import { FaPhoneAlt } from "react-icons/fa";
import { TbXboxX } from "react-icons/tb";
import { TiTick } from "react-icons/ti";

import { useUserSupplier, useUserSupplierData, useUserSupplierTotal } from "@/app/componets/zustand/supplier";
import { useUserSupplyItems, useUserSupplyItemsData, useUserSupplyItemsTotal } from "@/app/componets/zustand/supplyItems";
import { useUserID } from "@/app/componets/zustand/profile";
import { useUserTheme } from "@/app/componets/zustand/theme";



const Suppliers = () => {

    // Zustand
    const Id = useUserID((state) => state.userID)
    const suppliers = useUserSupplier((state) => state.userSupplier)
    const suppliersTotal = useUserSupplierTotal((state) => state.userSupplierTotal)
    const dates = useUserSupplierData((state) => state.userSupplierData) /////////////////////////  change if need be

    const theme = useUserTheme((state) => state.userTheme)

    const items = useUserSupplyItems((state) => state.userSupplyItems)
    const itemsTotal = useUserSupplyItemsTotal((state) => state.userSupplyItemsTotal)
    const itemsData = useUserSupplyItemsData((state) => state.userSupplyItemsData)


    ///// Filter Functions

    /// Filter supplier
    const filterDatesBySupplier = (supplierName, supplierItems) => {
        const filteredDates = supplierItems
            .filter((item) => item.SupplierID === supplierName)
            .map((item) => item.Date);

        // Remove duplicates and return unique dates
        return [...new Set(filteredDates)];
    };

    //// filter date
    const filterItemsByDate = (date, supplierItems) => {
        return supplierItems.filter((item) => item.Date === date);
    };


    // State structure

    const [filteredDates, setFilteredDates] = useState(null);
    const [filteredItems, setFilteredItems] = useState(null);

    // Handle supplier click
    const handleSupplierClick = (supplierName) => {

        // Filter dates by supplier
        const dates = filterDatesBySupplier(supplierName, items);

        setFilteredDates(dates);
        setFilteredItems(null)
    };

    // Handle date click
    const handleDateClick = (date) => {

        // Filter items by date
        const items1 = filterItemsByDate(date, items);
        setFilteredItems(items1);

    };


    /// Genearal Variables 

    const [searchQuery, setSearchQuery] = useState("");

    /// Modals
    // Add 

    const [itemName, setItemName] = useState('')
    const [itemPrice, setItemPrice] = useState('')
    const [itemStock, setItemStock] = useState('')
    const [ItemSupplyId, setItemSupplyId] = useState('')
    const [itemAmount, setItemAmount] = useState('')
    const [ItemEmployeeId, setItemEmployeeId] = useState('')

    const [supplyName, setSupplyName] = useState('')
    const [supplyPhone, setSupplyPhone] = useState('')
    const [supplyEmail, setSupplyEmail] = useState('')
    const [supplyLocation, setSupplyLocation] = useState('')


    const [itemModal, setItemModal] = useState(false)
    const [supplyModal, setSupplyModal] = useState(false);

    const itemModalFun = () => {
        setItemName('')
        setItemPrice('')
        setItemStock('')
        setItemSupplyId('')
        setItemAmount('')
        setItemEmployeeId('')
        setItemModal(false)
    }
    const supplyModalFun = () => {

        setSupplyName('')
        setSupplyPhone('')
        setSupplyEmail('')
        setSupplyLocation('')
        setSupplyModal(false)
    }

    const itemModalFunBtn = () => setItemModal(true)
    const supplyModalFunBtn = () => setSupplyModal(true);



    /// Edit
    const [itemModalEdit, setItemModalEdit] = useState(false)
    const [supplyModalEdit, setSupplyModalEdit] = useState(false);

    const itemModalFunEdit = () => {

        setItemName('')
        setItemPrice('')
        setItemStock('')
        setItemSupplyId('')
        setItemAmount('')
        setItemEmployeeId('')
        setItemModalEdit(false)
    }
    const supplyModalFunEdit = () => {
        setSupplyName('')
        setSupplyPhone('')
        setSupplyEmail('')
        setSupplyLocation('')
        setSupplyModalEdit(false)
    }

    const itemModalFunBtnEdit = () => setItemModalEdit(true)
    const supplyModalFunBtnEdit = () => setSupplyModalEdit(true);

    //// Delete 
    const [itemModalDelete, setItemModalDelete] = useState(false)
    const [supplyModalDelete, setSupplyModalDelete] = useState(false);

    const itemModalFunDelete = () => setItemModalDelete(false)
    const supplyModalFunDelete = () => setSupplyModalDelete(false);

    const itemModalFunBtnDelete = () => setItemModalDelete(true)
    const supplyModalFunBtnDelete = () => setSupplyModalDelete(true);




    ///// Suppliers
    const addSupplier = () => {

        if (Id) {
            if (supplyName && supplyPhone && supplyEmail && supplyLocation) {

                try {
                    const dbRef = ref(db, `web/pos/${Id}/suppliers/`);

                    const newbranchRef = push(dbRef, {

                        Name: supplyName,
                        Phone: supplyPhone,
                        Email: supplyEmail,
                        Location: supplyLocation

                    });
                    const newCreditKey = newbranchRef.key;

                    supplyModalFun()

                    addSuppliersuccessFun()
                }
                catch {
                    Console.log('did not add supplier')
                    supplyModalFun()
                    addSupplierFailFun()
                }
            }

            else {
                supplyModalFun()
                addSupplierFailBlankFun()
            }

        }



    };

    const [supplierEditID, setSupplierEditId] = useState()

    const supplierEditsetID = (id) => {

        supplyModalFunBtnEdit()

        setSupplierEditId(id)

    }


    const editSupplier = () => {

        if (Id) {

            if (supplyName && supplyPhone && supplyEmail && supplyLocation) {
                try {
                    const dbRef = ref(db, `web/pos/${Id}/suppliers/${supplierEditID}`);
                    const newbranchRef = update(dbRef, {

                        Name: supplyName,
                        Phone: supplyPhone,
                        Email: supplyEmail,
                        Location: supplyLocation

                    });

                    const newCreditKey = newbranchRef.key;
                    supplyModalFunEdit()
                    editSuppliersuccessFun()
                }
                catch (error) {
                    console.log(error)
                    supplyModalFunEdit()
                    editSupplierFailFun()
                }
            }
            else {
                supplyModalFunEdit()
                addSupplierFailBlankFun()
            }
        }



    };

    const [supplierdeleteID, setSupplierDeleteId] = useState()

    const supplierDeletesetID = (id) => {

        supplyModalFunBtnDelete()

        setSupplierDeleteId(id)

    }

    const deleteSupplier = () => {

        if (Id) {
            if (suppliersTotal == 1) {

                remove(ref(db, `web/pos/${Id}/suppliers`)).then(() => {

                    useUserSupplier.setState({ userSupplier: null });
                    useUserSupplierTotal.setState({ userSupplierTotal: null });
                    supplyModalFunDelete()
                    deleteSuppliersuccessFun()
                })
                    .catch((error) => {
                        supplyModalFunDelete()
                        deleteSupplierFailFun()
                    });

            } else {
                remove(ref(db, `web/pos/${Id}/suppiers/${supplierdeleteID}`)).then(() => {
                    supplyModalFunDelete()
                    deleteSuppliersuccessFun()
                })
                    .catch((error) => {
                        supplyModalFunDelete()
                        deleteSupplierFailFun()
                    });
            }

        }


    };


    /// Items
    const addItem = () => {

        if (Id) {

            if (itemName && itemPrice && itemStock && ItemSupplyId && itemStock && itemAmount) {
                try {
                    const dbRef = ref(db, `web/pos/${Id}/supplierItems/`);

                    const newbranchRef = push(dbRef, {

                        Name: itemName,
                        Price: itemPrice,
                        Stock: itemStock,
                        SupplierID: ItemSupplyId,
                        Total: itemAmount,
                        Date: Date.now()
                        //////make sure you check on the date 
                    });
                    const newCreditKey = newbranchRef.key;

                    itemModalFun()
                    addItemsuccessFun()
                }
                catch {
                    console.log('did not add supplier ')
                    addItemFailFun()
                }
            }
            else {
                addItemFailBlankFun()
            }
        }


    };


    const [itemdeleteID, setItemDeleteId] = useState()

    const itemDeletesetID = (id) => {

        itemModalFunBtnDelete()

        setItemDeleteId(id)

    }


    const deleteItem = () => {

        if (Id) {

            if (itemsTotal == 1) {

                remove(ref(db, `web/pos/${Id}/supplierItems`)).then(() => {

                    useUserSupplyItems.setState({ userSupplyItems: null });
                    useUserSupplierTotal.setState({ userSupplyItemsTotal: null });
                    itemModalFunDelete()
                    deleteItemsuccessFun()
                })
                    .catch((error) => {
                        itemModalFunDelete()
                        deleteItemFailFun()
                    });

            } else {
                remove(ref(db, `web/pos/${Id}/suppierItems/${itemdeleteID}`)).then(() => {
                    itemModalFunDelete()
                    deleteItemsuccessFun()
                })
                    .catch((error) => {
                        itemModalFunDelete()
                        deleteItemFailFun()
                    });
            }

        }

    };


    const [itemEditID, setItemEditId] = useState()

    const itemeditsetID = (id) => {

        itemModalFunBtnEdit()

        setItemEditId(id)

    }

    const editItem = () => {

        if (Id) {

            if (itemName && itemPrice && itemStock && ItemSupplyId && itemStock && itemAmount) {

                try {
                    const dbRef = ref(db, `web/pos/${Id}/suppliersItems/${itemEditID}`);
                    const newbranchRef = update(dbRef, {

                        Name: itemName,
                        Price: itemPrice,
                        Stock: itemStock,
                        SupplierID: ItemSupplyId,
                        Total: itemAmount,
                        Date: Date.now()
                        //////make sure you check on the date 

                    });
                    const newCreditKey = newbranchRef.key;
                    itemModalFun()
                    editItemsuccessFun()
                }
                catch {
                    console.log('did not edit todays item')
                    itemModalFun()
                    editItemFailFun()
                }
            }
            else {
                itemModalFun()
                addItemFailBlankFun()
            }
        }

    };

    // Print the items table
    const handlePrint = () => {
        window.print();
    };

    // Download the items as a CSV file
    const handleDownload = () => {
        const csvContent =
            "data:text/csv;charset=utf-8," +
            items
                .map((item) => `${item.name},${item.category},${item.stock}`)
                .join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "items.csv");
        document.body.appendChild(link); // Required for FF
        link.click();
        document.body.removeChild(link);
    };


    //// Auto Supplier Modal
    const [addSupplierModalsuccess, setAddSuppliersuccess] = useState(false);
    const [addSupplierModalFail, setAddSupplierFail] = useState(false);
    const [addSupplierModalFailBlank, setAddSupplierFailBlank] = useState(false);

    const [editSupplierModalsuccess, setEditSuppliersuccess] = useState(false);
    const [editSupplierModalFail, setEditSupplierFail] = useState(false);

    const [deleteSupplierModalsuccess, setDeleteSuppliersuccess] = useState(false);
    const [deleteSupplierModalFail, setDeleteSupplierFail] = useState(false);

    const addSuppliersuccessFun = () => {
        setAddSuppliersuccess(true);
        setTimeout(() => setAddSuppliersuccess(false), 1500);
    };

    const addSupplierFailFun = () => {
        setAddSupplierFail(true);
        setTimeout(() => setAddSupplierFail(false), 1500);
    };

    const addSupplierFailBlankFun = () => {
        setAddSupplierFailBlank(true);
        setTimeout(() => setAddSupplierFailBlank(false), 1500);
    };


    const editSuppliersuccessFun = () => {
        setEditSuppliersuccess(true);
        setTimeout(() => setEditSuppliersuccess(false), 1500);
    };

    const editSupplierFailFun = () => {
        setEditSupplierFail(true);
        setTimeout(() => setEditSupplierFail(false), 1500);
    };


    const deleteSuppliersuccessFun = () => {
        setDeleteSuppliersuccess(true);
        setTimeout(() => setDeleteSuppliersuccess(false), 1500);
    };

    const deleteSupplierFailFun = () => {
        setDeleteSupplierFail(true);
        setTimeout(() => setDeleteSupplierFail(false), 1500);
    };


    //// Auto Items modals
    const [addItemModalsuccess, setAddItemsuccess] = useState(false);
    const [addItemModalFail, setAddItemFail] = useState(false);
    const [addItemModalFailBlank, setAddItemFailBlank] = useState(false);

    const [editItemModalsuccess, setEditItemsuccess] = useState(false);
    const [editItemModalFail, setEditItemFail] = useState(false);

    const [deleteItemModalsuccess, setDeleteItemsuccess] = useState(false);
    const [deleteItemModalFail, setDeleteItemFail] = useState(false);


    const addItemsuccessFun = () => {
        setAddItemsuccess(true);
        setTimeout(() => setAddItemsuccess(false), 1500);
    };

    const addItemFailFun = () => {
        setAddItemFail(true);
        setTimeout(() => setAddItemFail(false), 1500);
    };

    const addItemFailBlankFun = () => {
        setAddItemFailBlank(true);
        setTimeout(() => setAddItemFailBlank(false), 1500);
    };

    const editItemsuccessFun = () => {
        setEditItemsuccess(true);
        setTimeout(() => setEditItemsuccess(false), 1500);
    };

    const editItemFailFun = () => {
        setEditItemFail(true);
        setTimeout(() => setEditItemFail(false), 1500);
    };

    const deleteItemsuccessFun = () => {
        setDeleteItemsuccess(true);
        setTimeout(() => setDeleteItemsuccess(false), 1500);
    };

    const deleteItemFailFun = () => {
        setDeleteItemFail(true);
        setTimeout(() => setDeleteItemFail(false), 1500);
    };


    return (
        <div className={`min-h-screen flex flex-col 
                ${theme === "Dark"
                ? "text-white "
                : "bg-gray-200 text-black rounded-lg"
            }`}>

            {/* Main Layout */}
            <div className="flex justify-center w-full p-3">

                {/* SUPPLIER PANEL */}
                <div className="w-full md:w-[520px] lg:w-[600px] p-4 border rounded-xl shadow-xl flex flex-col">

                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm sm:text-lg font-bold">Suppliers</h3>

                        <button
                            className={`text-xs sm:text-sm px-3 py-1 rounded
        ${theme === "Dark"
                                    ? "bg-green-800 hover:bg-green-600 text-white"
                                    : "bg-green-600 hover:bg-green-800 text-white"
                                }`}
                            onClick={supplyModalFunBtn}
                        >
                            + Add
                        </button>
                    </div>

                    {/* Supplier List */}
                    <div className="flex flex-col gap-3 overflow-y-auto">

                        {suppliers && suppliers.map((supplier, index) => (

                            <div
                                key={index}
                                className={`p-4 rounded-xl shadow-md border transition-all
          ${theme === "Dark"
                                        ? "bg-[#1f214f] border-blue-900"
                                        : "bg-white hover:bg-blue-50 border-gray-200"
                                    }`}
                            >

                                {/* NAME */}
                                <div className="flex justify-between items-center mb-2">
                                    <p className="font-semibold text-sm sm:text-base">
                                        {supplier.Name}
                                    </p>
                                </div>

                                {/* DETAILS */}
                                <div className="text-xs sm:text-sm opacity-80 space-y-2">

                                    <p className="flex items-center gap-2">
                                        <FaPhoneAlt className="text-blue-500" />
                                        {supplier.Phone || "No phone"}
                                    </p>

                                    <p className="flex items-center gap-2">
                                        <MdEmail className="text-green-500" />
                                        {supplier.Email || "No email"}
                                    </p>

                                    <p className="flex items-center gap-2">
                                        <MdLocationCity className="text-purple-500" />
                                        {supplier.Location || "No location"}
                                    </p>

                                </div>

                                {/* ACTIONS */}
                                <div className="flex justify-end gap-2 mt-3">

                                    <button
                                        className={`text-xs px-3 py-1 rounded
              ${theme === "Dark"
                                                ? "bg-blue-800 hover:bg-blue-600 text-white"
                                                : "bg-blue-600 hover:bg-blue-800 text-white"
                                            }`}
                                        onClick={() => supplierEditsetID(supplier.id)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className={`text-xs px-3 py-1 rounded
              ${theme === "Dark"
                                                ? "bg-red-800 hover:bg-red-600 text-white"
                                                : "bg-red-600 hover:bg-red-800 text-white"
                                            }`}
                                        onClick={() => supplierDeletesetID(supplier.id)}
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))}

                        {!suppliers && (
                            <div className="flex flex-col items-center mt-20 gap-2">
                                <FaTruck
                                    className={`text-3xl ${theme === "Dark" ? "text-white" : "text-black"
                                        }`}
                                />
                                <h1 className="text-sm sm:text-lg">No Suppliers Added</h1>
                            </div>
                        )}

                    </div>

                </div>

            </div>

            {/** Add Supplier*/}

            {supplyModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl shadow w-96  mx-4
                        ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white "
                        }`
                    }>
                        <h2 className="text-md sm:text-lg font-bold mb-4 text-center">Add Supplier</h2>


                        <div className="space-y-3">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Name"
                                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyName}
                                    onChange={(e) => setSupplyName(e.target.value)}
                                />
                                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                            <div className="relative">
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyEmail}
                                    onChange={(e) => setSupplyEmail(e.target.value)}
                                />
                                <MdEmail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />

                            </div>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Phone"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyPhone}
                                    onChange={(e) => setSupplyPhone(e.target.value)}
                                />
                                <FaPhoneAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>


                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Location"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyLocation}
                                    onChange={(e) => setSupplyLocation(e.target.value)}
                                />
                                <MdLocationCity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                        </div>

                        <div className=" flex flex-row justify-evenly mt-1">
                            <button
                                className={` text-white px-4 py-2 rounded  mt-4  text-xs sm:text-base
                                
                              ${theme === "Dark"
                                        ? "bg-green-800  hover:bg-green-600"
                                        : "bg-green-600  hover:bg-green-800 "
                                    }`}
                                onClick={addSupplier}
                            >
                                Add
                            </button>
                            <button
                                className={` text-white px-4 py-2 rounded mt-4 text-xs sm:text-base
                                  ${theme === "Dark"
                                        ? "bg-red-800  hover:bg-red-600"
                                        : "bg-red-600  hover:bg-red-800 "
                                    }`}
                                onClick={supplyModalFun}
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/** Edit Supplier*/}
            {supplyModalEdit && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl shadow w-96  mx-4
                        ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white "
                        }`
                    }>
                        <h2 className=" text-md sm:text-lg font-bold mb-4 text-center">Edit Supplier</h2>


                        <div className="space-y-3">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Name"
                                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyName}
                                    onChange={(e) => setSupplyName(e.target.value)}
                                />
                                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                            <div className="relative">
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyEmail}
                                    onChange={(e) => setSupplyEmail(e.target.value)}
                                />
                                < MdEmail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />

                            </div>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Phone"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyPhone}
                                    onChange={(e) => setSupplyPhone(e.target.value)}
                                />
                                <FaPhoneAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>


                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Location"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={supplyLocation}
                                    onChange={(e) => setSupplyLocation(e.target.value)}
                                />
                                <MdLocationCity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                        </div>

                        <div className=" flex flex-row justify-evenly">
                            <button
                                className={` text-white px-4 py-2 rounded  mt-4  text-xs sm:text-base
                                
                              ${theme === "Dark"
                                        ? "bg-green-800  hover:bg-green-600"
                                        : "bg-green-600  hover:bg-green-800 "
                                    }`}
                                onClick={editSupplier}
                            >
                                Edit
                            </button>
                            <button
                                className={` text-white px-4 py-2 rounded mt-4 text-xs sm:text-base
                                  ${theme === "Dark"
                                        ? "bg-red-800  hover:bg-red-600"
                                        : "bg-red-600  hover:bg-red-800 "
                                    }`}
                                onClick={supplyModalFunEdit}
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/** Delete Supplier*/}
            {supplyModalDelete && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl shadow w-96  mx-4
                        ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white "
                        }`
                    }>
                        <h2 className="text-md sm:text-lg font-bold mb-4 text-center">Delete Supplier</h2>

                        <div className="mt-4 font-semibold text-sm sm:text-md">
                            Are you sure you want to delete this Supplier?
                        </div>

                        <div className=" flex flex-row justify-evenly">
                            <button
                                className={` text-white px-4 py-2 rounded  mt-4   text-xs sm:text-base
                                
                              ${theme === "Dark"
                                        ? "bg-green-800  hover:bg-green-600"
                                        : "bg-green-600  hover:bg-green-800 "
                                    }`}
                                onClick={deleteSupplier}
                            >
                                Ok
                            </button>
                            <button
                                className={` text-white px-4 py-2 rounded mt-4 text-xs sm:textbase
                                  ${theme === "Dark"
                                        ? "bg-red-800  hover:bg-red-600"
                                        : "bg-red-600  hover:bg-red-800 "
                                    }`}
                                onClick={supplyModalFunDelete}
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/**Add Item */}

            {itemModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl shadow w-96  mx-4
                        ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white "
                        }`
                    }>
                        <h2 className="text-sm sm:text-lg font-bold mb-4 text-center">Add Item</h2>

                        <div className="space-y-3">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Item Name"
                                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemName}
                                    onChange={(e) => setItemName(e.target.value)}
                                />
                                <FaTags className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                            <div className="relative">


                                <select
                                    className="border p-3 rounded my -3 shadow text-black text-sm sm:text-base"
                                    value={ItemSupplyId}
                                    onChange={(e) => setItemSupplyId(e.target.value)}
                                >
                                    <option value="" disabled>
                                        -- Select Supplier --
                                    </option>
                                    {suppliers &&
                                        suppliers.map((supplier) => (
                                            <option key={supplier.id} value={supplier.Name}>
                                                {supplier.Name}
                                            </option>
                                        ))}
                                </select>

                            </div>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Price @ Each "
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemPrice}
                                    onChange={(e) => setItemPrice(e.target.value)}
                                />
                                <FaDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />

                            </div>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Stock Received"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemStock}
                                    onChange={(e) => setItemStock(e.target.value)}
                                />
                                <FaBoxOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Total Amount "
                                    className=" w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemAmount}
                                    onChange={(e) => setItemAmount(e.target.value)}
                                />
                                <FaMoneyBill className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                        </div>


                        <div className=" flex flex-row justify-evenly mt-1">
                            <button
                                className={` text-white px-4 py-2 rounded  mt-4  text-xs sm:text-base
                                
                              ${theme === "Dark"
                                        ? "bg-green-800  hover:bg-green-600"
                                        : "bg-green-600  hover:bg-green-800 "
                                    }`}
                                onClick={addItem}
                            >
                                Add
                            </button>
                            <button
                                className={` text-white px-4 py-2 rounded mt-4 text-xs sm:text-base
                                  ${theme === "Dark"
                                        ? "bg-red-800  hover:bg-red-600"
                                        : "bg-red-600  hover:bg-red-800 "
                                    }`}
                                onClick={itemModalFun}
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </div>
            )}


            {/**Edit Item */}
            {itemModalEdit && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-10">
                    <div className={` p-6 rounded-xl shadow w-96  mx-4
                        ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white "
                        }`
                    }>
                        <h2 className=" text-md sm:text-lg font-bold mb-4 text-center">Edit Item</h2>


                        <div className="space-y-3">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Item Name"
                                    className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemName}
                                    onChange={(e) => setItemName(e.target.value)}
                                />
                                <FaTags className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                            <div className="relative">


                                <select
                                    className="border p-3 rounded my -3 shadow text-black text-sm sm:text-base"
                                    value={ItemSupplyId}
                                    onChange={(e) => setItemSupplyId(e.target.value)}
                                >
                                    <option value="" disabled>
                                        -- Select Supplier --
                                    </option>
                                    {suppliers &&
                                        suppliers.map((supplier) => (
                                            <option key={supplier.id} value={supplier.Name}>
                                                {supplier.Name}
                                            </option>
                                        ))}
                                </select>

                            </div>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Price @ Each "
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemPrice}
                                    onChange={(e) => setItemPrice(e.target.value)}
                                />
                                <FaDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />

                            </div>
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Stock Received"
                                    className=" p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemStock}
                                    onChange={(e) => setItemStock(e.target.value)}
                                />
                                <FaBoxOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Total Amount "
                                    className=" w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-2 focus:ring-[#303133]  pl-12 shadow-md text-sm sm:text-base"
                                    style={{ color: "#000000" }}
                                    value={itemAmount}
                                    onChange={(e) => setItemAmount(e.target.value)}
                                />
                                <FaMoneyBill className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black text-xl" />
                            </div>

                        </div>


                        <div className=" flex flex-row justify-evenly">
                            <button
                                className={` text-white px-4 py-2 rounded  mt-4  text-xs sm:text-base
                                
                              ${theme === "Dark"
                                        ? "bg-green-800  hover:bg-green-600"
                                        : "bg-green-600  hover:bg-green-800 "
                                    }`}
                                onClick={editItem}
                            >
                                Edit
                            </button>
                            <button
                                className={` text-white px-4 py-2 rounded mt-4 text-xs sm:text-base
                                  ${theme === "Dark"
                                        ? "bg-red-800  hover:bg-red-600"
                                        : "bg-red-600  hover:bg-red-800 "
                                    }`}
                                onClick={itemModalFunEdit}
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </div>
            )}


            {/**delete Item */}
            {itemModalDelete && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-10">
                    <div className={` p-6 rounded-xl shadow w-96 mx-4
                        ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white "
                        }`
                    }>
                        <h2 className="text-md sm:text-lg font-bold mb-4 text-center">Delete Item</h2>

                        <div className="mt-4 font-semibold text-sm sm:text-md">
                            Are you sure you want to delete this item?
                        </div>

                        <div className=" flex flex-row justify-evenly">
                            <button
                                className={` text-white px-4 py-2 rounded  mt-4 text-xs sm:text-base
                                
                              ${theme === "Dark"
                                        ? "bg-green-800  hover:bg-green-600"
                                        : "bg-green-600  hover:bg-green-800 "
                                    }`}
                                onClick={deleteItem}
                            >
                                Ok
                            </button>
                            <button
                                className={` text-white px-4 py-2 rounded mt-4 text-xs sm:text-base
                                  ${theme === "Dark"
                                        ? "bg-red-800  hover:bg-red-600"
                                        : "bg-red-600  hover:bg-red-800 "
                                    }`}
                                onClick={itemModalFunDelete}
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/* Auto-Close Modals */}
            {addSupplierModalsuccess && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl  
                     
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>

                            <TiTick className='text-green-600 text-4xl  ' />
                            <h2 className="text-lg font-bold mb-4">Success</h2>
                        </div>
                        <p>The Supplier was Added</p>
                    </div>
                </div>
            )}

            {addSupplierModalFail && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>The Supplier was not Added</p>
                    </div>
                </div>
            )}


            {addSupplierModalFailBlank && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>Fill all Fields</p>
                    </div>
                </div>
            )}


            {editSupplierModalsuccess && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>

                            <TiTick className='text-green-600 text-4xl  ' />
                            <h2 className="text-lg font-bold mb-4">Success</h2>
                        </div>
                        <p>The Supplier was Edited</p>
                    </div>
                </div>
            )}

            {editSupplierModalFail && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>The Supplier was not Edited</p>
                    </div>
                </div>
            )}

            {deleteSupplierModalsuccess && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TiTick className='text-green-600 text-4xl  ' />
                            <h2 className="text-lg font-bold mb-4">Deleted</h2>
                        </div>
                        <p>The Supplier was Deleted</p>
                    </div>
                </div>
            )}

            {deleteSupplierModalFail && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>The Supplier was not Deleted</p>
                    </div>
                </div>
            )}


            {/**items auto modal */}
            {addItemModalsuccess && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>

                            <TiTick className='text-green-600 text-4xl  ' />
                            <h2 className="text-lg font-bold mb-4">Success</h2>
                        </div>
                        <p>The Items was Added</p>
                    </div>
                </div>
            )}

            {addItemModalFail && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`} >
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>The Item was not Added</p>
                    </div>
                </div>
            )}

            {addItemModalFailBlank && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>Fill all Fields</p>
                    </div>
                </div>
            )}

            {editItemModalsuccess && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>

                            <TiTick className='text-green-600 text-4xl  ' />
                            <h2 className="text-lg font-bold mb-4">Success</h2>
                        </div>
                        <p>The Item was Edited</p>
                    </div>
                </div>
            )}

            {editItemModalFail && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>The Item was not Edited</p>
                    </div>
                </div>
            )}

            {deleteItemModalsuccess && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TiTick className='text-green-600 text-4xl  ' />
                            <h2 className="text-lg font-bold mb-4">Deleted</h2>
                        </div>
                        <p>The Item was Deleted</p>
                    </div>
                </div>
            )}

            {deleteItemModalFail && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
                    <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
                            ? " bg-[#171941] "
                            : " bg-white shadow-lg "
                        }`}>
                        <div className='flex justify-center'>
                            <TbXboxX className='text-red-600 text-3xl   ' />
                            <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
                        </div>
                        <p>The Item was not Deleted</p>
                    </div>
                </div>
            )}


        </div>
    );
}

export default Suppliers 
