"use client"
import axios from 'axios';
import React, { useState, useEffect } from "react";
import { ref, push, update } from 'firebase/database';
import { MdEmail } from "react-icons/md"
import { db, } from "../../../config";
import { FaUser, FaTerminal, FaClock, FaBox, FaList, FaFile, FaEject, FaProductHunt, FaBoxOpen, FaExpand, FaFolder, FaTags, FaReceipt, FaUsers, FaDollarSign } from "react-icons/fa";
import { useUserCategories } from "@/app/componets/zustand/categories";
import { useUserAccountName, useUserEmail, useUserID, useUserName, useUserPhone } from "@/app/componets/zustand/profile";
import { useUserItems, useUserItemsData } from "@/app/componets/zustand/items";
import { useUserEmployee } from "@/app/componets/zustand/employees";
import itemsdata from "@/app/data/items";
import categoriesdata from "@/app/data/categories";
import { useUserTheme } from "@/app/componets/zustand/theme";
import { TbXboxX } from "react-icons/tb";
import { TiTick } from "react-icons/ti";
import { QRCodeSVG } from 'qrcode.react';
import { useUserCartReceipt, useUserCartTotalReceipt } from "@/app/componets/zustand/receipt";
import { FaCashRegister } from "react-icons/fa";
import { useUserOrders } from '@/app/componets/zustand/orders';
import { useUserSupplier, useUserSupplierTotal } from '@/app/componets/zustand/supplier';
import { useUserNotes } from '@/app/componets/zustand/notes';
import { useUserInvoice } from '@/app/componets/zustand/invoice';
import { useUserLpo } from '@/app/componets/zustand/lpo';


const Purchases = () => {

  //// Zustand 
  const Id = useUserID((state) => state.userID)
  const categories = useUserCategories((state) => state.userCategories)
  const items = useUserItems((state) => state.userItems)
  const orders = useUserOrders((state) => state.userOrders)


  const notes = useUserNotes((state) => state.userNotes)
  const invoice = useUserInvoice((state) => state.userInvoice)
  const lpo = useUserLpo((state) => state.userLpo)

  const bizName = useUserName((state) => state.userName)
  const userAccountName = useUserAccountName((state) => state.userAccountName)

  const suppliersState = useUserSupplier((state) => state.userSupplier);
  const suppliers = Array.isArray(suppliersState) ? suppliersState : [];

  const suppliersTotal = useUserSupplierTotal((state) => state.userSupplierTotal);

  const bizEmail = useUserEmail((state) => state.userEmail)
  const bizPhone = useUserPhone((state) => state.userPhone)

  const employees = useUserEmployee((state) => state.userEmployee)

  const theme = useUserTheme((state) => state.userTheme)


  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentError, setPaymentError] = useState("");


  // State to track the selected category
  const [selectedCategory, setSelectedCategory] = useState("");

  /////// Select box   mostly for employees
  const [selectEmployee, setSelectEmployee] = useState("");
  const [ticketName, setTicketName] = useState('');

  /// Cart functions 
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");



  const [cartTotal, setCartTotal] = useState(0);

  useEffect(() => {
    const total = cart.reduce(
      (acc, item) => acc + (Number(item.Price || 0) * Number(item.stock || 0)),
      0
    );
    setCartTotal(total);
    setTotal(total)
  }, [cart]); // re-run whenever cart changes

  const selectCat = (catname) => {
    if (catname === selectedCategory) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(catname);
    }

    // Clear search when selecting category
    setSearchTerm("");
  };


  let filteredItems = items || [];

  // Search overrides category completely
  if (searchTerm.trim() !== "") {

    const q = searchTerm.toLowerCase();

    filteredItems = (items || []).filter((item) =>
      (item.Name || "").toLowerCase().includes(q)
    );

  } else if (selectedCategory) {

    filteredItems = filteredItems.filter(
      (item) => item.Category === selectedCategory
    );
  }


  ///// Modals


  const [itemName, setItemName] = useState('')
  const [itemPrice, setItemPrice] = useState('')
  const [itemStock, setItemStock] = useState('')
  const [ItemCategory, setItemCategory] = useState('')


  const [apInvoice, setApInvoice] = useState("");


  const [ticketModal, setTicketModal] = useState(false)
  const [receiptDetailsModal, setreceiptDetailsModal] = useState(false)
  const [sendModal, setSendModal] = useState(false);
  const [receiptModal, setReceiptModal] = useState(false);


  const receiptModalFun = () => setReceiptModal(false);

  const sendModalFun = () => {

    // ===== RESET COMMON FIELDS =====
    setSelectEmployee("");
    setTicketName("");
    setPaymentMethod("");
    setInvoiceNumber("");
    setNetAmount("");  // resets invoice & totals
    setSupplier("");
    setApproved("");
    setApInvoice("");
    setReceivedDate("");

    // reset existing fields
    setSelectEmployee("");
    setTicketName('');
    setPaymentMethod('');

    // reset new invoice fields
    setInvoiceNumber("");
    setNetAmount("");
    setSupplier("");
    setApproved("");

    // CLEAR GRN FIELDS
    setSupplier("");
    setApInvoice("");
    setReceivedDate("");

    // OPTIONAL: clear totals if stored in state
    setNetAmount("");

    setSupplier("");
    setPoNumber("");
    setExpectedDelivery("");


    // close modal
    setSendModal(false);

  };



  const ticketModalFun = () => {
    setTicketName('')
    setSelectEmployee("")

    setTicketModal(false);
  }

  const [phoneNumber, setPhoneNumber] = useState('');
  const [sendMpesa, setSendMpesa] = useState(false);
  const sendMpesaFun = () => {
    setSelectEmployee("")
    setTicketName('')
    setSendMpesa(false);
  }





  // MODALS

  // MODAL STATES

  const [reservedCheckoutModal, setReservedCheckoutModal] = useState(false); // Purchase Order
  // Received Goods Notes


  // PURCHASE ORDER
  const [poNumber, setPoNumber] = useState("");
  const [expectedDelivery, setExpectedDelivery] = useState("");
  const [totalAmount, setTotalAmount] = useState("");

  // RECEIVED GOODS
  const [grnNumber, setGrnNumber] = useState("");
  const [receivedDate, setReceivedDate] = useState("");
  const [condition, setCondition] = useState("Good");



  const resetAllModals = () => {
    // MODAL VISIBILITY
    setSendModal(false);
    setReceiptModal(false);
    setReservedCheckoutModal(false);
    setTicketModal(false);

    // INVOICE
    setInvoiceNumber("");
    setNetAmount("");
    setSupplier("");
    setApproved("");

    // PURCHASE ORDER
    setPoNumber("");
    setExpectedDelivery("");
    setTotalAmount("");

    // RECEIVED GOODS
    setGrnNumber("");
    setReceivedDate("");
    setCondition("Good");

    // OTHER FIELDS
    setSelectEmployee("");
    setTicketName("");
    setPaymentMethod("");
  };

  // OTHER FIELDS



  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("total:", total, "type:", typeof total);
    console.log("total:", phoneNumber, "type:", typeof phoneNumber);

    try {
      await axios.post('/api/mpesa', { phoneNumber, total });
      //  setMessage("STK Push sent. Enter PIN on your phone!");
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Payment failed.';
      console.log(err.response?.data?.message)

    } finally {
      console.log("finally")
      //  setLoading(false);
    }
  };


  const receiptDetailsModalFun = () => {

    setreceiptDetailsModal(false);
  }

  /////receipt details modal 
  const [receiptName, setReceiptName] = useState('');
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [receiptNumber, setReceiptNumber] = useState("")

  useEffect(() => {
    const now = new Date();

    const formattedDate = now.toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });

    const formattedTime = now.toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const receiptNumber1 = 'MRCS' + Math.floor(100000 + Math.random() * 900000); // Example generator

    setReceiptNumber(receiptNumber1)
    setSelectedDate(formattedDate);
    setSelectedTime(formattedTime);
  }, []);


  const receiptDetailsClose = () => {
    setReceiptModal(true);

    setreceiptDetailsModal(false)
  }

  // const cart = useUserCartReceipt((state) => state.userCartReceipt)


  const addToCart = (item) => {
    const existingItem = cart.find(
      (cartItem) => cartItem.Name === item.Name
    );

    if (existingItem) {
      setCart(
        cart.map((cartItem) =>
          cartItem.Name === item.Name
            ? { ...cartItem, stock: cartItem.stock + 1 }
            : cartItem
        )
      );
    } else {
      setCart([...cart, { ...item, stock: 1 }]);
    }
  };

  const handleIncrease = (item) => {
    const unlimited = item.Stock == "N/A";

    if (!unlimited && item.stock >= item.Stock) {
      itemMaxFun();
      return;
    }

    setCart(
      cart.map((cartItem) =>
        cartItem.Name === item.Name
          ? { ...cartItem, stock: cartItem.stock + 1 }
          : cartItem
      )
    );
  };


  const handleDecrease = (item) => {
    if (item.stock > 1) {
      setCart(
        cart.map((cartItem) =>
          cartItem.Name === item.Name
            ? { ...cartItem, stock: cartItem.stock - 1 }
            : cartItem
        )
      );
    } else {
      handleRemove(item);
    }
  };
  const handleRemove = (item) => {
    setCart(cart.filter((cartItem) => cartItem.Name !== item.Name));
  };

  const generateRandomHex = () => {
    const receiptNumber1 = 'MRCS' + Math.floor(100000 + Math.random() * 900000);
    return receiptNumber1;
  };

  const handlePriceChange = (index, value) => {
    const updatedCart = [...cart];

    updatedCart[index].Price = Number(value);

    setCart(updatedCart);
  };




  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [netAmount, setNetAmount] = useState("");
  const [supplier, setSupplier] = useState("None");
  const [approved, setApproved] = useState("");


  //// send cart to the database 
  const handleSend = () => {

    if (Id) {

      if (cart) {

        try {

          const dbRef = ref(db, `web/pos/${Id}/invoices/`);

          const newbranchRef = push(dbRef, {

            EmployeeID: userAccountName,
            Supplier: supplier || "None",
            CashSale: invoiceNumber || generateRandomHex(),
            NetAmount: netAmount || 0,
            Cart: cart,
            Total: cartTotal,
            Approved: "N/A",
            DateApproved: "N/A",
            Date: Date.now(),

          });

          const newCreditKey = newbranchRef.key;

          sendModalFun();
          setCart("")
          handleCancel();
          setCartTotal(0)
          sendSuccess();

        }
        catch (error) {

          console.log(error)

          sendModalFun();
          setCartTotal(0)
          sendFail();

        }

      }
      else {

        console.log("did not select employee ")

        sendModalFun();
        sendFailEmployee();

      }

    }

  };


  const handleNotes = () => {

    if (!Id) return;

    if (!cart || cart.length === 0) {
      console.log("Cart is empty");
      sendFail();
      return;
    }

    try {

      const dbRef = ref(db, `web/pos/${Id}/notes/`);

      const newbranchRef = push(dbRef, {

        // USER INFO
        EmployeeID: userAccountName,

        // GRN DETAILS
        Supplier: supplier || "None",
        APInvoice: apInvoice || "N/A",
        ReceivedDate: receivedDate || "N/A",

        // ITEMS
        Cart: cart,

        // TOTALS
        Total: cartTotal || 0,
        NetAmount: netAmount || total || 0,

        // STATUS
        Approved: "N/A",
        DateApproved: "N/A",

        // SYSTEM
        GRNNumber: generateRandomHex(),
        DateCreated: Date.now(),

      });

      const newKey = newbranchRef.key;

      sendModalFun();
      setCartTotal(0)
      handleCancel();
      sendSuccess();

    } catch (error) {

      console.log(error);
      sendModalFun();
      setCartTotal(0)
      sendFail();

    }
  };

  const handleSendPurchaseOrder = () => {
    if (!Id) return;

    if (!cart || cart.length === 0) {
      console.log("Cart is empty or employee not selected");
      sendModalFun();

      return;
    }

    try {
      const dbRef = ref(db, `web/pos/${Id}/lpo/`);

      const newPORef = push(dbRef, {
        EmployeeID: userAccountName,            // person creating in system
        Supplier: supplier || "None",
        PONumber: poNumber || generateRandomHex(),
        Cart: cart,
        Total: cartTotal,
        NetAmount: netAmount || 0,
        CreatedBy: userAccountName || "N/A",
        CheckedBy: "N/A",
        DateChecked: "N/A",
        ApprovedBy: "N/A",
        DateApproved: "N/A",
        AuthorizedBy: "N/A",
        DateAuthorized: "N/A",
        Date: Date.now(),
      });

      const newPOKey = newPORef.key;

      sendModalFun();
      setCartTotal(0)
      handleCancel();
      sendSuccess();

      setReservedCheckoutModal(false)
    } catch (error) {
      console.log(error);
      sendModalFun();
      setCartTotal(0)
      setReservedCheckoutModal(false)
      sendFail();
    }
  };

  const handleCancel = () => {
    setCart([]);
    useUserCartReceipt.setState({ userCartReceipt: [] })
    setTotal(0);
    useUserCartTotalReceipt.setState({ userCartTotalReceipt: 0 })
  };


  /// Update stock
  const updateStockInDatabase = async (id) => {
    try {

      const updates = {};

      cart.forEach((cartItem) => {
        if (cartItem.Stock === "N/A") {
          // Do not subtract for N/A, keep as N/A

          updates[`web/pos/${id}/items/${cartItem.id}/Stock`] = "N/A";

        } else {
          // Normal numbered stock

          updates[`web/pos/${id}/items/${cartItem.id}/Stock`] = cartItem.Stock - cartItem.stock;


        }
      });

      await update(ref(db), updates);
      console.log("Stock updated successfully");
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };



  ////  Auto close modals
  const [sendModalSuccess, setSendModalSuccess] = useState(false);
  const [sendModalFail, setSendModalFail] = useState(false);
  const [sendModalFailEmployee, setSendModalFailEmployee] = useState(false);
  const [sendModalFailTotal, setSendModalFailTotal] = useState(false);

  const sendSuccess = () => {
    setSendModalSuccess(true);
    setTimeout(() => setSendModalSuccess(false), 1500);
  };

  const sendFail = () => {
    setSendModalFail(true);
    setTimeout(() => setSendModalFail(false), 1500);
  };

  const sendFailTotal = () => {
    setSendModalFailTotal(true);
    setTimeout(() => setSendModalFailTotal(false), 1500);
  };

  const sendFailEmployee = () => {
    setSendModalFailEmployee(true);
    setTimeout(() => setSendModalFailEmployee(false), 1500);
  };


  const [ticketModalSuccess, setTicketModalSuccess] = useState(false);
  const [ticketModalFail, setTicketModalFail] = useState(false);
  const [ticketModalFailEmployee, setTicketModalFailEmployee] = useState(false);
  const [ticketModalFailTotal, setTicketModalFailTotal] = useState(false);

  const ticketSuccess = () => {
    setTicketModalSuccess(true);
    setTimeout(() => setTicketModalSuccess(false), 1500);
  };

  const ticketFail = () => {
    setTicketModalFail(true);
    setTimeout(() => setTicketModalFail(false), 1500);
  };

  const ticketfailTotal = () => {
    setTicketModalFailTotal(true);
    setTimeout(() => setTicketModalFailTotal(false), 1500);
  };

  const ticketFailEmployee = () => {
    setTicketModalFailEmployee(true);
    setTimeout(() => setTicketModalFailEmployee(false), 1500);
  };



  const [itemMaxFail, setItemMaxModalFail] = useState(false);
  const [ItemOutStockFail, setItemOutStockModalFail] = useState(false);


  const itemMaxFun = () => {
    setItemMaxModalFail(true);
    setTimeout(() => setItemMaxModalFail(false), 1000);
  };

  const itemOutStockFun = () => {
    setItemOutStockModalFail(true);
    setTimeout(() => setItemOutStockModalFail(false), 1000);
  };

  ///////////////////////////////////////////////////////////////////////////////////////////

  const totalItems = cart.length;
  const totalQty = cart.reduce((sum, item) => sum + parseInt(item.stock), 0);
  const totalWeight = cart.reduce((sum, item) => sum + (parseFloat(item.Weight || 0) * parseInt(item.stock)), 0);

  // VAT Breakdown logic
  const vatBreakdown = {
    A: { vatable: 0, vat: 0 },
    E: { vatable: 0, vat: 0 },
    Z: { vatable: 0, vat: 0 }
  };

  cart.forEach(item => {
    const code = item.vatCode || 'A'; // Default to 'A' if not provided
    const qty = parseInt(item.stock);
    const price = parseFloat(item.Price);
    const vatableAmount = price * qty;
    const vatAmount = code === 'A' ? vatableAmount * 0.16 : 0; // 16% VAT for code A

    if (vatBreakdown[code]) {
      vatBreakdown[code].vatable += vatableAmount;
      vatBreakdown[code].vat += vatAmount;
    }
  });

  const format = (val) => val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const [sortConfig, setSortConfig] = useState({ key: "Name", direction: "asc" });

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };



  const sortedItems = React.useMemo(() => {
    if (!filteredItems) return [];

    if (!sortConfig.key) return filteredItems;

    return [...filteredItems].sort((a, b) => {
      const { key, direction } = sortConfig;

      if (key === "Name") {
        if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
        if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
        return 0;
      } else {
        // numeric sorting for Stock or Price
        return direction === "asc"
          ? a[key] - b[key]
          : b[key] - a[key];
      }
    });
  }, [filteredItems, sortConfig]);


  const handleConfirmSell = () => {

    handleSend();        // ✅ proceed
  };



  const [ordersModal, setOrdersModal] = useState(false)

  const [goodsModal, setGoodsModal] = useState(false)

  const [invoiceModal, setInvoiceModal] = useState(false)




  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [filteredTickets, setFilteredTickets] = useState(null);


  const [selectedCashier, setSelectedCashier] = useState("");

  const handleEmployeeClick = (employeeName) => {
    console.log("employeefun", employeeName)

    setSelectedEmployee(employeeName);

    setCart([])

    if (orders) {

      const ticketsForEmployee = orders.filter((t) => t.EmployeeID === employeeName);

      if (ticketsForEmployee.length == 0) {

        setFilteredTickets(null)
      }
      else {

        console.log("employeeb4 set  tickers ", employeeName)
        setFilteredTickets(ticketsForEmployee);
      }

    } else {
      console.log("there are no tickets")
    }

  };


  const handleTicketClick = (cartItems, cashier, cashSale, date) => {
    setCart(cartItems);
    setSelectedCashier(cashier);
    setReceiptNumber(cashSale);

    const jsDate = new Date(date); // Convert timestamp to JS Date

    // Extract date: dd/mm/yyyy
    const day = String(jsDate.getDate()).padStart(2, "0");
    const month = String(jsDate.getMonth() + 1).padStart(2, "0"); // Months are zero-based
    const year = jsDate.getFullYear();
    const dateOnly = `${day}/${month}/${year}`;

    // Extract time: hh:mm:ss
    const timeOnly = jsDate.toTimeString().split(" ")[0];

    setSelectedDate(dateOnly); // dd/mm/yyyy
    setSelectedTime(timeOnly); // hh:mm:ss
  };

  const [receiveModal, setReceiveModal] = useState(false);

  const receieveModalFun = () => {
    setSelectEmployee("")

    setReceiveModal(false);
  }

  const [receiveModalsuccess, setReceivesuccess] = useState(false);
  const [receiveModalFail, setReceiveFail] = useState(false);


  const receivesuccessFun = () => {
    setReceivesuccess(true);
    setTimeout(() => setReceivesuccess(false), 1500);
  };

  const receiveFailFun = () => {
    setReceiveFail(true);
    setTimeout(() => setReceiveFail(false), 1500);
  };


  const [orderkey, setOrderkey] = useState(false);

  const handleApproveOrder = (orderKey) => {
    if (Id && orderKey) {
      try {
        const orderRef = ref(db, `web/pos/${Id}/orders/${orderKey}`);

        update(orderRef, {
          Received: userAccountName,
          DateReceived: Date.now()
        });

        updateStockInDatabase(Id);

        setReceiveModal(false)
        receivesuccessFun()


      } catch (error) {
        console.log(error);

        setReceiveModal(false)
        receiveFailFun()
      }
    }
  };




  const addItem = async () => {
    if (!Id) return;

    if (itemName && ItemCategory) {
      try {

        // Reference to items
        const dbRef = ref(db, `web/pos/${Id}/items/`);

        // Push new item
        const newItemRef = push(dbRef, {
          Name: itemName,
          Price: itemPrice,
          Category: ItemCategory,

        });

        const newItemKey = newItemRef.key;


        roomModalFun();
        addItemsuccessFun();

      } catch (error) {

        console.log("did not add room", error);

        roomModalFun();
        addItemFailFun();
      }

    } else {

      roomModalFun();
      addItemFailBlankFun();

    }
  };

  const [roomModal, setRoomModal] = useState(false)


  const roomModalFun = () => {
    setItemName('')
    setItemPrice('')
    setItemStock('')
    setItemCategory('')

    setRoomModal(false)
  }


  const [addItemModalsuccess, setAddItemsuccess] = useState(false);
  const [addItemModalFail, setAddItemFail] = useState(false);
  const [addItemModalFailBlank, setAddItemFailBlank] = useState(false);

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







  // ✅ CHECK
  const handleCheck = async (poKey) => {
    if (!Id || !poKey) return;

    try {
      const dbRef = ref(db, `web/pos/${Id}/lpo/${poKey}`);

      await update(dbRef, {
        CheckedBy: userAccountName,
        DateChecked: Date.now(),
      });

      sendSuccess();
    } catch (error) {
      console.log(error);
      sendFail();
    }
  };

  // ✅ APPROVE
  const handleApprove00 = async (poKey) => {
    if (!Id || !poKey) return;

    try {
      const dbRef = ref(db, `web/pos/${Id}/lpo/${poKey}`);

      await update(dbRef, {
        ApprovedBy: userAccountName,
        DateApproved: Date.now(),
      });

      sendSuccess();
    } catch (error) {
      console.log(error);
      sendFail();
    }
  };

  // ✅ AUTHORIZE
  const handleAuthorize = async (poKey) => {
    if (!Id || !poKey) return;

    try {
      const dbRef = ref(db, `web/pos/${Id}/lpo/${poKey}`);

      await update(dbRef, {
        AuthorizedBy: userAccountName,
        DateAuthorized: Date.now(),
      });

      sendSuccess();
    } catch (error) {
      console.log(error);
      sendFail();
    }
  };


  const handleApproveNotes = async (noteKey) => {
    if (!Id || !noteKey) return;

    try {
      const dbRef = ref(db, `web/pos/${Id}/notes/${noteKey}`);

      await update(dbRef, {
        Approved: userAccountName,
        DateApproved: Date.now(),
      });

      sendSuccess();
    } catch (error) {
      console.log(error);
      sendFail();
    }
  };

  const formatDateTime = (date) => {
    if (!date || date === "N/A") return "N/A";

    const d = new Date(date);

    return d.toLocaleString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false, // 24-hour format
    });
  };

  const handleApproveInvoice = async (invoiceKey) => {
    if (!Id || !invoiceKey) return;

    try {
      const dbRef = ref(db, `web/pos/${Id}/invoices/${invoiceKey}`);

      await update(dbRef, {
        Approved: userAccountName,
        DateApproved: Date.now(),
      });

      sendSuccess();
    } catch (error) {
      console.log(error);
      sendFail();
    }
  };



  return (

    <div className={`min-h-screen flex flex-col"
    ${theme === "Dark"
        ? "text-white "
        : "bg-white-100 text-black rounded-lg"
      }`}
    >

      {/* Main Layout */}

      {!receiptModal && (

        <>
          <div className="flex flex-col md:flex-row flex-grow rounded justify-center 
          ">
            {/* Items */}
            <section className={`w-full md:w-1/2 p-4 rounded-lg  overflow-y-auto h-screen
               ${theme === "Dark"
                ? "text-white   "
                : "bg-gray-200 "
              }`}
            >

              {/* Title + Search */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-2">
                <h3 className="text-sm sm:text-lg font-bold">
                  Items in {selectedCategory}
                </h3>

                <input
                  type="text"
                  placeholder="Search items..."
                  className={`w-full md:w-auto p-2 rounded-xl text-xs sm:text-sm border outline-none
          ${theme === "Dark"
                      ? "bg-[#1e3a8a] text-white border-blue-700 placeholder-gray-300"
                      : "bg-white text-black border-gray-300 placeholder-gray-500"
                    }`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

              </div>


              <div className="w-full flex flex-col items-center">
                {/* Title */}
                <div className="text-sm font-semibold mb-2 text-center">
                  Select Category
                </div>

                {/* Buttons */}
                <div className="flex flex-wrap justify-center items-center gap-2 mb-2">
                  {categories && categories.map((category) => (
                    <button
                      key={category.id}
                      className={`font-bold py-1 px-3 rounded-xl text-xs my-1 sm:text-sm
        transition-all duration-200
        ${selectedCategory === category.Name
                          ? 'bg-blue-600 text-white shadow-md' // active
                          : theme === "Dark"
                            ? "bg-gray-700 text-white"
                            : "bg-white text-gray-800 border border-gray-300 shadow-sm hover:shadow-md hover:bg-gray-100"
                        }`}
                      onClick={() =>
                        setSelectedCategory(
                          selectedCategory === category.Name ? "" : category.Name
                        )
                      }
                    >
                      {category.Name}
                    </button>
                  ))}

                  {/* Optional "All" button for clarity */}
                  <button
                    className={`font-bold py-1 px-3 rounded-xl text-xs my-1 sm:text-sm
      transition-all duration-200
      ${selectedCategory === ""
                        ? 'bg-blue-600 text-white shadow-md'
                        : theme === "Dark"
                          ? "bg-gray-700 text-white"
                          : "bg-white text-gray-800 border border-gray-300 shadow-sm hover:shadow-md hover:bg-gray-100"
                      }`}
                    onClick={() => setSelectedCategory("")}
                  >
                    All
                  </button>
                </div>
              </div>

              {filteredItems && (
                <div className="overflow-x-auto rounded-lg shadow-lg">
                  <table
                    className={`w-full text-left border-collapse ${theme === "Dark" ? "text-white" : "text-gray-800"
                      }`}
                  >
                    {/* Header */}
                    <thead className="bg-blue-700 text-white text-xs uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4 font-bold">Product Name</th>
                        <th className="px-6 py-4 font-bold text-center">Price</th>
                        <th className="px-6 py-4 font-bold text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody
                      className={`text-sm divide-y ${theme === "Dark" ? "divide-blue-800" : "divide-gray-200"
                        }`}
                    >
                      {sortedItems.map((item, index) => {
                        const outOfStock = item.Stock == 0;

                        return (
                          <tr
                            key={index}
                            className={`transition-colors duration-200 ${theme === "Dark"
                              ? "bg-[#132962] hover:bg-blue-900"
                              : "bg-white hover:bg-blue-50"
                              } ${outOfStock ? "border-l-4 border-red-500" : ""}`}
                          >
                            {/* Product Name */}
                            <td className="px-6 py-4 font-medium whitespace-nowrap">
                              {item.Name}
                            </td>

                            {/* Price */}
                            <td className="px-6 py-4 text-center font-semibold">
                              Ksh {Number(item.Price).toLocaleString()} /=
                            </td>



                            {/* Action */}
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => addToCart(item)}
                                className={`px-5 py-2 rounded-md text-xs font-bold uppercase transition-all
                ${outOfStock
                                    ? "bg-blue-600 hover:bg-blue-500 text-white shadow-md active:scale-95"
                                    : "bg-blue-600 hover:bg-blue-500 text-white shadow-md active:scale-95"
                                  }`}
                              >
                                {outOfStock ? "Add to cart" : "Add to Cart"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>


              )}

              {!filteredItems && (
                <div>
                  <div className="justify-center flex mt-20">
                    <FaBoxOpen className={`text-4xl ${theme === "Dark" ? "text-white" : "text-black"}`} />
                  </div>
                  <div className="justify-center flex">
                    <h1 className="text-md  sm:text-xl mt-2">No Items in the Inventory</h1>
                  </div>
                </div>
              )}
            </section>
            {/* Cart */}
            <section
              id="cart-section"
              className={`w-full md:w-1/3 p-4 rounded-xl flex flex-col gap-4 
    ${theme === "Dark" ? "text-white" : "bg-gray-300"}
  `}
            >
              {/* ===== TOP: ACCOMMODATION MANAGEMENT ===== */}
              <div
                className={`p-4 rounded-xl shadow-md hidden md:block 
    ${theme === "Dark" ? "bg-[#1f214f]" : "bg-white"}
  `}
              >
                <h3 className="font-bold text-sm sm:text-lg mb-3">
                  Purchases Management
                </h3>
                <div className="grid grid-cols-2 gap-5">
                  {[
                    "Purchase Orders",
                    "Invoice",
                    "Goods Received Notes",
                    "Add Item+",
                  ].map((label, i) => {
                    const isAdd =

                      label === "Add Item+";

                    // function handler for each button
                    const handleClick = () => {
                      switch (label) {
                        case "Purchase Orders":
                          setOrdersModal(true)
                          break;

                        case "Invoice":
                          setInvoiceModal(true);
                          break;

                        case "Goods Received Notes":
                          setGoodsModal(true);
                          break;

                        case "Add Item+":
                          setRoomModal(true);
                          break;

                        default:
                          break;
                      }
                    };

                    return (
                      <button
                        key={i}
                        className={`py-3 text-xs sm:text-base rounded-lg font-semibold transition duration-200
        ${isAdd
                            ? theme === "Dark"
                              ? "bg-green-800 text-white hover:bg-green-600"
                              : "bg-green-600 text-white hover:bg-green-800 shadow-lg"
                            : theme === "Dark"
                              ? "bg-blue-800 text-white hover:bg-blue-600"
                              : "bg-blue-600 text-white hover:bg-blue-800 shadow-lg"
                          }`}
                        onClick={handleClick}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>


              {/* ===== BOTTOM: CART ===== */}
              <div
                className={` p-4 rounded-xl shadow-md flex flex-col 
  ${theme === "Dark" ? "bg-[#171941]" : "bg-white"}
`}
              >

                <h3 className="text-sm sm:text-lg font-bold mb-3">Purchase List</h3>

                {/* Header */}
                <div
                  className={`flex justify-between font-bold p-2 rounded mb-2 text-xs sm:text-sm
    ${theme === "Dark" ? "bg-blue-800" : "bg-blue-600 text-white"}
  `}
                >
                  <div className="w-1/10 text-center">Unit</div>
                  <div className="w-2/5 text-center">Name</div>
                  <div className="w-1/5 text-center">Price</div>
                  <div className="w-1/5 text-center">Total</div>
                  <div className="w-1/5 text-center">Actions</div>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto max-h-72">
                  {cart.map((item, index) => (
                    <div
                      key={index}
                      className={`flex justify-between items-center p-2 rounded-md mb-2 text-xs sm:text-sm
        ${theme === "Dark" ? "" : "bg-gray-100 shadow"}
      `}
                    >
                      <div className="w-1/10 text-center">{item.stock}</div>
                      <div className="w-2/5 text-center">{item.Name}</div>

                      <div className="w-1/5 text-center">
                        <input
                          type="number"
                          value={item.Price}
                          className={`w-20 text-center rounded px-1
            ${theme === "Dark" ? "bg-gray-800 text-white" : "bg-white border"}
          `}
                          onChange={(e) =>
                            handlePriceChange(index, e.target.value)
                          }
                        />
                      </div>


                      {/* ✅ TOTAL PER ITEM */}
                      <div className="w-1/5 text-center font-bold ">
                        {(Number(item.Price || 0) * Number(item.stock || 0)).toLocaleString()}
                      </div>

                      <div className="w-3/10 flex justify-between">
                        <button
                          className={`py-0 px-3 rounded
            ${theme === "Dark"
                              ? "bg-green-800 hover:bg-green-600"
                              : "bg-green-600 text-white hover:bg-green-800"
                            }`}
                          onClick={() => handleIncrease(item)}
                        >
                          +
                        </button>

                        <button
                          className={`py-0 px-3 rounded sm:mx-3 mx-1
            ${theme === "Dark"
                              ? "bg-yellow-800 hover:bg-yellow-600"
                              : "bg-yellow-400 text-black hover:bg-yellow-700"
                            }`}
                          onClick={() => handleDecrease(item)}
                        >
                          -
                        </button>

                        <button
                          className={`py-0 px-3 rounded
            ${theme === "Dark"
                              ? "bg-red-800 hover:bg-red-600"
                              : "bg-red-600 text-white hover:bg-red-800"
                            }`}
                          onClick={() => handleRemove(item)}
                        >
                          X
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ✅ TOTAL (AUTO CALCULATED) */}
                <div className="mt-3 font-bold text-md sm:text-lg">
                  Sum Total: Ksh{" "}
                  {cartTotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}

                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 ">
                  <button
                    className={`py-2 px-3 rounded text-xs sm:text-sm w-full
      ${theme === "Dark"
                        ? "bg-blue-800 hover:bg-blue-600"
                        : "bg-blue-600 text-white hover:bg-blue-800 shadow-lg"
                      }`}
                    onClick={() => setReservedCheckoutModal(true)}
                  >
                    Purchase Order
                  </button>

                  <button
                    className={`py-2 px-3 rounded  text-xs sm:text-sm  w-full
      ${theme === "Dark"
                        ? "bg-green-800 hover:bg-green-600"
                        : "bg-green-600 text-white hover:bg-green-800 shadow-lg"
                      }`}
                    onClick={() => setSendModal(true)}
                  >
                    Invoice
                  </button>

                  <button
                    className={`py-2 px-3 rounded  text-xs sm:text-sm  w-full
      ${theme === "Dark"
                        ? "bg-yellow-800 hover:bg-yellow-600"
                        : "bg-yellow-500 text-white hover:bg-yellow-800 shadow-lg"
                      }`}
                    onClick={() => setTicketModal(true)}
                  >
                    Received Notes
                  </button>

                  <button
                    className={`py-2 px-3 rounded  text-xs sm:text-sm  w-full
      ${theme === "Dark"
                        ? "bg-red-800 hover:bg-red-600"
                        : "bg-red-600 text-white hover:bg-red-800 shadow-lg"
                      }`}
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </div>

            </section>


          </div>


          {/* Mobile Go To Cart Button */}
          <button
            onClick={() =>
              document
                .getElementById("cart-section")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className={`fixed bottom-1 right-4 z-50 md:hidden
    flex items-center gap-2 px-3 py-3 rounded-full shadow-lg text-sm
    ${theme === "Dark"
                ? "bg-white text-black border-black border-1"
                : "bg-white text-black border-black border-1"}
  `}
          >
            🛒 Cart
            {cart.length > 0 && (
              <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                {cart.length}
              </span>
            )}
          </button>
        </>
      )}


      {/* Modals section */}

      {ordersModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50">
          <div className={`p-6 rounded-xl shadow-lg w-[90%] max-w-7xl h-[90%] overflow-y-auto
        ${theme === "Dark" ? "bg-[#171941] text-white" : "bg-gray-100 text-black"}`}>

            <div className="flex justify-between items-center mb-3 sm:mb-5 sm:mt-2">
              <h2 className="text-sm sm:text-lg font-bold text-center flex-1">
                Local Purchase Orders
              </h2>

              {/* Back / Cancel Button */}
              <button
                className={`ml-4 px-4 py-1 rounded text-sm sm:text-base font-medium transition-colors
      ${theme === "Dark"
                    ? "bg-red-800 hover:bg-red-600 text-white"
                    : "bg-red-600 hover:bg-red-800 text-white"
                  }`}
                onClick={() => (setOrdersModal(false), handleCancel())}
              >
                Back
              </button>

            </div>
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-3">
              {/* Title */}


              <div className={`flex flex-col lg:flex-row flex-grow p-1  md:w-3/4  mx-auto min-w-6xl    ${theme === "Dark"
                ? "text-white "
                : "bg-gray-100 text-black rounded-lg"
                }`}>

                {/* LEFT COLUMN: Orders */}
                <aside className="border-r sm:w-1/2 shadow-2xl rounded-xl h-screen flex flex-col overflow-hidden">
                  <div className="p-6 flex flex-col h-full">

                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm sm:text-lg font-bold tracking-wide">
                        Purchase Orders
                      </h3>
                    </div>

                    {/* Orders List */}
                    <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-2">

                      {lpo && lpo.length > 0 ? [...lpo]
                        .sort((a, b) => b.Date - a.Date)
                        .map((ticket, index) => (

                          <button
                            key={index}
                            onClick={() =>
                              handleTicketClick(
                                ticket.Cart,
                                ticket.EmployeeID,
                                ticket.PONumber,
                                ticket.Date
                              )
                            }
                            className={`p-4 rounded-xl flex flex-col text-left transition-all duration-200 shadow-lg hover:shadow-2xl border
              ${theme === "Dark"
                                ? "bg-gray-900 border-blue-800 hover:bg-blue-900/30"
                                : "bg-white border-gray-200 hover:bg-blue-50"
                              }`}
                          >

                            {/* HEADER */}
                            <div className="flex justify-between items-center mb-2">
                              <p className="font-bold text-sm sm:text-base tracking-wide">
                                LPO #{ticket.PONumber}
                              </p>

                            </div>

                            {/* CREATED / CHECKED / APPROVED / AUTHORIZED */}
                            <div className="mt-1 text-xs opacity-80 space-y-1">
                              <p>Created By: {ticket.CreatedBy || "N/A"}</p>
                              <p>Checked By: {ticket.CheckedBy || "N/A"}</p>
                              <p>Approved By: {ticket.ApprovedBy || "N/A"}</p>
                              <p>Authorized By: {ticket.AuthorizedBy || "N/A"}</p>
                            </div>

                            {/* AMOUNTS */}
                            <div className="mt-3 flex justify-end items-center">
                              {/* TOTAL 🔥 */}
                              <p
                                className={`text-sm font-bold px-3 py-1 rounded-lg shadow-md
                  ${theme === "Dark"
                                    ? "bg-green-800 text-green-200"
                                    : "bg-green-100 text-green-700"
                                  }`}
                              >
                                Total : KES {Number(ticket.Total || 0).toLocaleString()}
                              </p>
                            </div>

                            {/* DATES */}
                            <div className="mt-1 text-[10px] opacity-60 flex flex-col gap-[2px]">
                              <span>Date Created: {formatDateTime(ticket.Date)}</span>
                              <span>Date Checked: {formatDateTime(ticket.DateChecked)}</span>
                              <span>Date Approved: {formatDateTime(ticket.DateApproved)}</span>
                              <span>Date Authorized: {formatDateTime(ticket.DateAuthorized)}</span>
                            </div>

                            <div className="flex justify-evenly items-center mt-3">

                              {/* Receipt */}
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTicketClick(
                                    ticket.Cart,
                                    ticket.EmployeeID,
                                    ticket.PONumber,
                                    ticket.Date
                                  );
                                  setReceiptModal(true);
                                }}
                                className={`px-3 py-1 mx-2 rounded text-xs cursor-pointer shadow-md
      ${theme === "Dark"
                                    ? "bg-blue-800 hover:bg-blue-600 text-white"
                                    : "bg-blue-600 hover:bg-blue-800 text-white"
                                  }`}
                              >
                                Receipt
                              </div>

                              {/* CHECK */}
                              {ticket.CheckedBy === "N/A" && (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOrderkey(ticket.id);
                                    handleCheck(ticket.id);
                                  }}
                                  className={`px-3 py-1 mx-2 rounded text-xs cursor-pointer shadow-md
        ${theme === "Dark"
                                      ? "bg-yellow-700 hover:bg-yellow-500 text-white"
                                      : "bg-yellow-500 hover:bg-yellow-700 text-white"
                                    }`}
                                >
                                  Check
                                </div>
                              )}

                              {/* APPROVE */}
                              {ticket.ApprovedBy === "N/A" && (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOrderkey(ticket.id);
                                    handleApprove00(ticket.id);
                                  }}
                                  className={`px-3 py-1 mx-2 rounded text-xs cursor-pointer shadow-md
        ${theme === "Dark"
                                      ? "bg-green-700 hover:bg-green-500 text-white"
                                      : "bg-green-500 hover:bg-green-700 text-white"
                                    }`}
                                >
                                  Approve
                                </div>
                              )}

                              {/* AUTHORIZE */}
                              {ticket.AuthorizedBy === "N/A" && (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOrderkey(ticket.id);
                                    handleAuthorize(ticket.id);
                                  }}
                                  className={`px-3 py-1 mx-2 rounded text-xs cursor-pointer shadow-md
        ${theme === "Dark"
                                      ? "bg-purple-700 hover:bg-purple-500 text-white"
                                      : "bg-purple-500 hover:bg-purple-700 text-white"
                                    }`}
                                >
                                  Authorize
                                </div>
                              )}

                            </div>
                          </button>

                        )) : (
                        <div className="text-center opacity-50 mt-6">
                          <FaReceipt className={`text-3xl mx-auto ${theme === "Dark" ? "text-white" : "text-black"}`} />
                          <p className="text-sm mt-2">No Purchase Orders</p>
                        </div>
                      )}

                    </div>
                  </div>
                </aside>

                {/* RIGHT COLUMN: Items Section */}
                <section className="w-full sm:w-1/2   p-6 h-screen flex flex-col overflow-y-auto">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-md sm:text-lg font-bold">Items Breakdown</h3>

                  </div>

                  <div className="flex-1 overflow-y-auto">
                    <table className="min-w-full table-auto shadow-lg rounded overflow-hidden">
                      <thead className={`sticky top-0 ${theme === "Dark" ? "bg-blue-800" : "bg-blue-600 text-white"}`}>
                        <tr>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>#</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Item</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Unit</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart && cart
                          .filter((item) => item.Name.toLowerCase())
                          .map((item, index) => (
                            <tr key={item.id} className={`text-xs sm:text-sm ${theme === "Dark" ? "hover:bg-blue-900/40" : "bg-white border border-gray-300 hover:bg-blue-100"}`}>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{index + 1}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.Name}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.stock}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.Price}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      )}

      {invoiceModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50">
          <div className={`p-6 rounded-xl shadow-lg w-[90%] max-w-7xl h-[90%] overflow-y-auto
        ${theme === "Dark" ? "bg-[#171941] text-white" : "bg-gray-100 text-black"}`}>

            <div className="flex justify-between items-center mb-3 sm:mb-5 sm:mt-2">
              <h2 className="text-sm sm:text-lg font-bold text-center flex-1">
                Invoices
              </h2>

              {/* Back / Cancel Button */}
              <button
                className={`ml-4 px-4 py-1 rounded text-sm sm:text-base font-medium transition-colors
      ${theme === "Dark"
                    ? "bg-red-800 hover:bg-red-600 text-white"
                    : "bg-red-600 hover:bg-red-800 text-white"
                  }`}
                onClick={() => (setInvoiceModal(false), handleCancel())}
              >
                Back
              </button>

            </div>
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-3">
              {/* Title */}


              <div className={`flex flex-col lg:flex-row flex-grow p-1  md:w-3/4  mx-auto min-w-6xl    ${theme === "Dark"
                ? "text-white "
                : "bg-gray-100 text-black rounded-lg"
                }`}>

                {/* LEFT COLUMN: Orders */}
                <aside className="border-r sm:w-1/2 shadow-2xl rounded-xl h-screen flex flex-col overflow-hidden">
                  <div className="p-6 flex flex-col h-full">

                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm sm:text-lg font-bold tracking-wide">
                        Invoice List
                      </h3>
                    </div>

                    {/* Orders List */}
                    <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-2">

                      {invoice && invoice.length > 0 ? [...invoice]
                        .sort((a, b) => b.Date - a.Date)
                        .map((ticket, index) => (

                          <button
                            key={index}
                            onClick={() =>
                              handleTicketClick(
                                ticket.Cart,
                                ticket.EmployeeID,
                                ticket.CashSale,
                                ticket.Date
                              )
                            }
                            className={`p-4 rounded-xl flex flex-col text-left transition-all duration-200 shadow-lg hover:shadow-2xl border
              ${theme === "Dark"
                                ? "bg-gray-900 border-blue-800 hover:bg-blue-900/30"
                                : "bg-white border-gray-200 hover:bg-blue-50"
                              }`}
                          >

                            {/* HEADER */}
                            <div className="flex justify-between items-center mb-1">
                              <p className="font-bold text-sm sm:text-base tracking-wide">
                                INV #{ticket.CashSale}
                              </p>
                              <div className="mt-1 text-[10px] opacity-60 flex flex-col gap-[2px]">
                                <span>Received On: {formatDateTime(ticket.Date)}</span>
                                <span>Approved On: {formatDateTime(ticket.DateApproved)}</span>
                              </div>
                            </div>

                            {/* SUPPLIER */}
                            <p className="text-xs opacity-80">
                              Supplier: {ticket.Supplier || "N/A"}
                            </p>

                            {/* ORDERED BY / RECEIVED BY */}
                            <p className="text-xs opacity-80">
                              Received By: {ticket.EmployeeID || "N/A"}
                            </p>
                            <p className="text-xs opacity-80">
                              Approved By: {ticket.Approved || "N/A"}
                            </p>

                            {/* AMOUNTS */}
                            <div className="mt-2 flex justify-end items-center">

                              <p
                                className={`text-sm font-bold px-3 py-1 rounded-lg shadow-md
                  ${theme === "Dark"
                                    ? "bg-green-800 text-green-200"
                                    : "bg-green-100 text-green-700"
                                  }`}
                              >
                                Total: KES {Number(ticket.Total || 0).toLocaleString()}
                              </p>
                            </div>

                            {/* ACTIONS */}
                            <div className="flex justify-evenly items-center mt-3">

                              {/* Receipt */}
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTicketClick(
                                    ticket.Cart,
                                    ticket.EmployeeID,
                                    ticket.CashSale,
                                    ticket.Date
                                  );
                                  setReceiptModal(true);
                                }}
                                className={`px-3 py-1 mx-2 rounded text-xs cursor-pointer shadow-md
                  ${theme === "Dark"
                                    ? "bg-blue-800 hover:bg-blue-600 text-white"
                                    : "bg-blue-600 hover:bg-blue-800 text-white"
                                  }`}
                              >
                                Receipt
                              </div>

                              {/* RECEIVE BUTTON */}
                              {ticket.Approved == "N/A" && (
                                <div
                                  className={`px-3 py-1 rounded text-xs font-medium shadow-md
                    ${theme === "Dark"
                                      ? "bg-green-700 hover:bg-green-600 text-white"
                                      : "bg-green-600 hover:bg-green-700 text-white"
                                    }`}
                                  onClick={() => {
                                    setOrderkey(ticket.id);
                                    handleApproveInvoice(ticket.id)
                                  }}
                                >
                                  Approve
                                </div>
                              )}

                            </div>

                          </button>

                        )) : (
                        <div className="text-center opacity-50 mt-6">
                          <FaReceipt className={`text-3xl mx-auto ${theme === "Dark" ? "text-white" : "text-black"}`} />
                          <p className="text-sm mt-2">No Invoices</p>
                        </div>
                      )}

                    </div>

                  </div>
                </aside>

                {/* RIGHT COLUMN: Items Section */}
                <section className="w-full sm:w-1/2   p-6 h-screen flex flex-col overflow-y-auto">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-md sm:text-lg font-bold">Items Breakdown</h3>

                  </div>

                  <div className="flex-1 overflow-y-auto">
                    <table className="min-w-full table-auto shadow-lg rounded overflow-hidden">
                      <thead className={`sticky top-0 ${theme === "Dark" ? "bg-blue-800" : "bg-blue-600 text-white"}`}>
                        <tr>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>#</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Item</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Unit</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart && cart
                          .filter((item) => item.Name.toLowerCase())
                          .map((item, index) => (
                            <tr key={item.id} className={`text-xs sm:text-sm ${theme === "Dark" ? "hover:bg-blue-900/40" : "bg-white border border-gray-300 hover:bg-blue-100"}`}>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{index + 1}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.Name}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.stock}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.Price}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </section>



              </div>
            </div>
          </div>
        </div>
      )}

      {goodsModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50">
          <div className={`p-6 rounded-xl shadow-lg w-[90%] max-w-7xl h-[90%] overflow-y-auto
        ${theme === "Dark" ? "bg-[#171941] text-white" : "bg-gray-100 text-black"}`}>

            <div className="flex justify-between items-center mb-3 sm:mb-5 sm:mt-2">
              <h2 className="text-sm sm:text-lg font-bold text-center flex-1">
                Goods Receive Notes
              </h2>

              {/* Back / Cancel Button */}
              <button
                className={`ml-4 px-4 py-1 rounded text-sm sm:text-base font-medium transition-colors
      ${theme === "Dark"
                    ? "bg-red-800 hover:bg-red-600 text-white"
                    : "bg-red-600 hover:bg-red-800 text-white"
                  }`}
                onClick={() => (setGoodsModal(false), handleCancel())}
              >
                Back
              </button>

            </div>
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-3">
              {/* Title */}


              <div className={`flex flex-col lg:flex-row flex-grow p-1  md:w-3/4  mx-auto min-w-6xl    ${theme === "Dark"
                ? "text-white "
                : "bg-gray-100 text-black rounded-lg"
                }`}>


                {/* LEFT COLUMN: GRN Notes */}
                <aside className="border-r sm:w-1/2 shadow-2xl rounded-lg h-screen flex flex-col overflow-hidden">
                  <div className="p-6 flex flex-col h-full">

                    {/* Header */}
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-sm sm:text-lg font-bold tracking-wide">
                        GRN Notes
                      </h3>
                    </div>

                    {/* Notes List */}
                    <div className="grid grid-cols-1 gap-3 overflow-y-auto pr-2">

                      {notes ? [...notes]
                        .sort((a, b) => b.DateCreated - a.DateCreated)
                        .map((ticket, index) => (

                          <button
                            key={index}
                            onClick={() =>
                              handleTicketClick(
                                ticket.Cart,
                                ticket.EmployeeID,
                                ticket.GRNNumber,
                                ticket.DateCreated
                              )
                            }
                            className={`p-4 rounded-xl flex flex-col text-left transition-all duration-200 shadow-lg hover:shadow-2xl border
              ${theme === "Dark"
                                ? "bg-gray-900 border-blue-800 hover:bg-blue-900/30"
                                : "bg-white border-gray-200 hover:bg-blue-50"
                              }`}
                          >

                            {/* HEADER */}
                            <div className="flex justify-between items-center mb-1">
                              <p className="font-bold text-sm sm:text-base tracking-wide">
                                GRN #{ticket.GRNNumber}
                              </p>

                              <div className="mt-1 text-[10px] opacity-60 flex flex-col gap-[2px]">
                                <span>Received On: {formatDateTime(ticket.ReceivedDate)}</span>
                                <span>Approved On: {formatDateTime(ticket.DateApproved)}</span>
                              </div>
                            </div>

                            {/* SUPPLIER / AP INVOICE */}
                            <p className="text-xs opacity-80">
                              Supplier: {ticket.Supplier || "N/A"}
                            </p>
                            <p className="text-xs opacity-80">
                              A/P Invoice: {ticket.APInvoice || "N/A"}
                            </p>

                            {/* EMPLOYEE */}
                            <p className="text-xs opacity-80">
                              Received By: {ticket.EmployeeID || "N/A"}
                            </p>

                            <p className="text-xs opacity-80">
                              Approved By: {ticket.Approved || "N/A"}
                            </p>

                            {/* AMOUNTS */}
                            <div className="mt-2 flex justify-end items-center">

                              <p
                                className={`text-sm font-bold px-3 py-1 rounded-lg shadow-md
                  ${theme === "Dark"
                                    ? "bg-green-800 text-green-200"
                                    : "bg-green-100 text-green-700"
                                  }`}
                              >
                                Total: KES {Number(ticket.Total || 0).toLocaleString()}
                              </p>
                            </div>


                            {/* ACTIONS */}
                            <div className="flex justify-evenly items-center mt-3">

                              {/* Receipt */}
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTicketClick(
                                    ticket.Cart,
                                    ticket.EmployeeID,
                                    ticket.GRNNumber,
                                    ticket.DateCreated
                                  );
                                  setReceiptModal(true);
                                }}
                                className={`px-3 py-1 mx-2 rounded text-xs cursor-pointer shadow-md
                  ${theme === "Dark"
                                    ? "bg-blue-800 hover:bg-blue-600 text-white"
                                    : "bg-blue-600 hover:bg-blue-800 text-white"
                                  }`}
                              >
                                Receipt
                              </div>

                              {ticket.Approved == "N/A" && (
                                <div
                                  className={`px-3 py-1 rounded text-xs font-medium shadow-md
                    ${theme === "Dark"
                                      ? "bg-green-700 hover:bg-green-600 text-white"
                                      : "bg-green-600 hover:bg-green-700 text-white"
                                    }`}
                                  onClick={() => {
                                    setOrderkey(ticket.id);
                                    handleApproveNotes(ticket.id)
                                  }}
                                >
                                  Approve
                                </div>
                              )}

                            </div>

                          </button>

                        )) : (
                        <div className="text-center opacity-50 mt-6">
                          <FaReceipt className={`text-3xl mx-auto ${theme === "Dark" ? "text-white" : "text-black"}`} />
                          <p className="text-sm mt-2">No GRNs</p>
                        </div>
                      )}

                    </div>
                  </div>
                </aside>


                {/* RIGHT COLUMN: Items Section */}
                <section className="w-full sm:w-1/2   p-6 h-screen flex flex-col overflow-y-auto">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-md sm:text-lg font-bold">Items Breakdown</h3>

                  </div>

                  <div className="flex-1 overflow-y-auto">
                    <table className="min-w-full table-auto shadow-lg rounded overflow-hidden">
                      <thead className={`sticky top-0 ${theme === "Dark" ? "bg-blue-800" : "bg-blue-600 text-white"}`}>
                        <tr>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>#</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Item</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Unit</th>
                          <th className={`border py-2 text-xs sm:text-md ${theme === "Dark" ? "border-blue-900" : "border-gray-300"}`}>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart && cart
                          .filter((item) => item.Name.toLowerCase())
                          .map((item, index) => (
                            <tr key={item.id} className={`text-xs sm:text-sm ${theme === "Dark" ? "hover:bg-blue-900/40" : "bg-white border border-gray-300 hover:bg-blue-100"}`}>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{index + 1}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.Name}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.stock}</td>
                              <td className={`px-4 py-2 text-center border ${theme === "Dark" ? "border-blue-800" : "border-gray-300"}`}>{item.Price}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </section>



              </div>
            </div>
          </div>
        </div>
      )}

      {receiveModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div
            className={`p-6 rounded-xl shadow w-96 mx-4
        ${theme === "Dark" ? "bg-[#171941]" : "bg-white"}
      `}
          >
            <h2 className="text-md sm:text-lg font-bold mb-4 text-center">
              Receive Order
            </h2>

            <div className="mt-4 font-bold text-sm sm:text-lg">
              Received by {userAccountName}
            </div>

            <div className="flex flex-row justify-evenly mt-4">
              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
    ${theme === "Dark"
                    ? "bg-green-800 hover:bg-green-600"
                    : "bg-green-600 hover:bg-green-800"}
  `}

                onClick={() => { setReceiveModal(false), handleApproveOrder(orderkey) }}
              >
                Confirm
              </button>

              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
            ${theme === "Dark"
                    ? "bg-red-800 hover:bg-red-600"
                    : "bg-red-600 hover:bg-red-800"}
          `}
                onClick={receieveModalFun}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}


      {roomModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div
            className={`p-6 rounded-xl shadow-lg w-96 mx-4
              ${theme === "Dark" ? "bg-[#171941]" : "bg-white"}
            `}
          >
            <h2 className="text-md sm:text-lg font-bold mb-5 text-center">
              Add Item
            </h2>

            <div className="space-y-3">

              {/* ROOM NAME */}
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-600">
                  Item Name
                </label>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter Item name"
                    className="w-full p-3 border border-gray-300 rounded shadow-md pl-10 text-black"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                  />

                  <FaTags className="absolute left-3 top-1/2 -translate-y-1/2 text-black" />
                </div>
              </div>



              {/* CATEGORY */}
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-600">
                  Category
                </label>

                <select
                  className="w-full p-3 border border-gray-300 rounded shadow-md text-black"
                  value={ItemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                >
                  <option value="" disabled>
                    -- Select Category --
                  </option>

                  <option value="None">None</option>

                  {categories?.map((category) => (
                    <option key={category.id} value={category.Name}>
                      {category.Name}
                    </option>
                  ))}
                </select>
              </div>


              {/* PRICE */}
              <div>
                <label className="text-xs sm:text-sm font-medium text-gray-600">
                  Price
                </label>

                <div className="relative">
                  <input
                    type="number"
                    placeholder="Enter price"
                    className="w-full p-3 border border-gray-300 rounded shadow-md pl-10 text-black"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                  />

                  <FaDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-black" />
                </div>
              </div>

            </div>


            {/* BUTTONS */}
            <div className="flex justify-evenly mt-6">

              <button
                className={`px-5 py-2 rounded text-white font-medium
                  ${theme === "Dark"
                    ? "bg-green-700 hover:bg-green-600"
                    : "bg-green-600 hover:bg-green-700"}
                `}
                onClick={addItem}
              >
                Add
              </button>


              <button
                className={`px-5 py-2 rounded text-white font-medium
                  ${theme === "Dark"
                    ? "bg-red-700 hover:bg-red-600"
                    : "bg-red-600 hover:bg-red-700"}
                `}
                onClick={roomModalFun}
              >
                Cancel
              </button>

            </div>

          </div>
        </div>
      )}


      {receiptModal && (
        <div className="w-full flex items-center justify-center bg-black bg-opacity-90 overflow-y-auto z-50">

          <div
            className={`p-4  shadow w-[380px] font-sans text-sm  print-area receipt-container
        ${theme === "Dark" ? "bg-white text-black" : "bg-white text-black"}
      `}
          >
            <div className="text-center text-2xl font-bold">
              <p className="text-xl font-extrabold tracking-tight uppercase font-sans">
                {bizName}
              </p>
              <p className="font-semibold text-xs">Email : {bizEmail}</p>
              <p className="font-semibold text-xs">TEL :{bizPhone}</p>
              {/**
               *  <p className="font-semibold text-xs">VAT #: A002691181T | PIN  #: A002691181T</p>
               */}

            </div>

            {/* Paybill Section with background 
             <div className="print-bg bg-black text-white text-4xl py-1 text-center font-bold">
              PAYBILL: 157424
            </div>
            */}


            <div className="border-t border-dotted border-black/20 mt-1"></div>

            {/* Cash Sale Header */}

            <div className="text-center font-bold text-lg mb-2">CASH SALE</div>
            <div className="border-t border-dotted border-black/20"></div>
            <div className="flex justify-between mb-2 font-bold">
              <div>
                {/**<p className="text-sm  ">Till No: {selectedTill}</p> */}
                <p className="text-sm ">M/S: {userAccountName}</p>
                <p className="text-sm ">PIN:</p>
              </div>
              <div>
                <p className="text-sm">Cash Sale #: {receiptNumber}</p>
              </div>

            </div>
            <div className="border-t border-dotted border-black/20"></div>

            <div className="flex justify-between mb-1">
              <p className="text-sm">Date: {selectedDate}</p>
              <p className="text-sm ">Time:<span className="text-xs mx-3"> {selectedTime}</span></p>
            </div>
            <div className="border-t border-dotted border-black/20"></div>
            <div >
              <div className="flex justify-between font-bold text-sm">
                <div className="w-1/2">ITEM</div>
                <div className="grid grid-cols-2 gap-4 w-40 text-right">
                  <span>PRICE</span>
                  <span>AMOUNT</span>
                </div>
              </div>
              <div className="border-t border-dotted border-black/20"></div>

              <div className="bg-white text-black">
                {cart.map((item, i) => (
                  <div key={i} className="py-1">
                    <div className="flex justify-between font-bold">
                      <div className="font-sm">{item.Name}</div>
                      <div className="text-xs">A</div>
                    </div>
                    <div className="flex justify-between">
                      <div className="text-xs" >

                        <span className="ml-8 text-sm ">
                          Qty : {parseFloat(item.stock).toFixed(0)}
                        </span>
                      </div>
                      <div >
                        <div className="grid grid-cols-2 gap-4 w-40 text-right">

                          <span>{item.Price.toLocaleString()}</span>
                          <span>{(parseInt(item.stock) * parseInt(item.Price)).toLocaleString()}</span>

                        </div>
                      </div>
                    </div>
                    <div className="border-t border-dotted border-black/20"></div>
                  </div>

                ))}
              </div>


              <div className="border-t border-dotted border-black/20"></div>
              <div className=" my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>TOTAL:</span>
                <span>{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="flex justify-between font-bold text-lg">
                <span>CASH:</span>
                <span>{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="flex justify-between font-bold text-lg">
                <span>CHANGE:</span>
                <span>0.00</span>
              </div>
            </div>
            <div className="border-t border-dotted border-black/20"></div>

            {/* Footer Summary */}
            <div className="text-xs space-y-1">
              <p className="flex items-center font-bold">
                <strong className="flex-1">TOTAL ITEMS:</strong>
                <span className="text-center w-40 mr-7">{totalItems}</span>
              </p>
              <div className="border-t border-dotted border-black/20"></div>
              <p className="flex items-center font-bold">
                <strong className="flex-1">TOTAL QTY:</strong>
                <span className="text-center w-40 mr-7">{totalQty}</span>
              </p>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="border-t border-dotted border-black/20"></div>

              {/* VAT Breakdown */}
              <div className="mt-2">
                <div className="grid grid-cols-4 text-xs mr-6">
                  <p className="col-span-1 underline text-left"><strong>CODE</strong></p>
                  <p className="col-span-1 underline text-right"><strong>VATABLE AMT</strong></p>
                  <p className="col-span-1 underline text-right"><strong>VAT AMT</strong></p>
                  <p className="col-span-1 underline text-right"><strong>TOTAL</strong></p>

                  {['A', 'E', 'Z'].map(code => (
                    <React.Fragment key={code}>
                      <p className="col-span-1 text-left font-bold">{code}</p>
                      <p className="col-span-1 text-right font-bold">{format(vatBreakdown[code].vatable - vatBreakdown[code].vat)}</p>
                      <p className="col-span-1 text-right font-bold">{format(vatBreakdown[code].vat)}</p>
                      <p className="col-span-1 text-right font-bold">
                        {format(vatBreakdown[code].vatable)}
                      </p>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="border-t border-dotted border-black/20"></div>
              <p className="mt-2 font-semibold">VAT CODE:(A)=VATABLE, (E)=EXEMPT, (Z)=ZERO RATED</p>
              <p className="font-semibold">PRICES INCLUSIVE OF VAT WHERE APPLICABLE</p>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="border-t border-dotted border-black/20"></div>
              <p className="font-bold">YOU WERE SERVED BY : {userAccountName}</p>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="text-xm text-center font-bold">
                <p>GOODS ONCE SOLD CANNOT BE ACCEPTED</p>
                <p>BACK FOR REFUND OR ANY OTHER REASON</p>
              </div>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="border-t border-dotted border-black/20"></div>
              <div className="border-t border-dotted border-black/20"></div>

              {/* QR Code Placeholder */}
              <div className="flex justify-center my-3">
                <QRCodeSVG
                  value={JSON.stringify({
                    invoice: '011039102000356913',
                    totalItems: totalItems,
                    totalQty: totalQty,
                    totalWeight: totalWeight.toFixed(2),
                    totalVAT: vatBreakdown.A.vat.toFixed(2),
                    totalAmount: (vatBreakdown.A.vatable + vatBreakdown.A.vat).toFixed(2),
                  })}
                  size={96}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="H"
                  className="border border-gray-400"
                />
              </div>
              <div className="border-t border-black mb-2"></div>

            </div>
            <div className="text-xs text-center font-semibold">
              <p >Thank You......Come Again.</p>
            </div>
            <div className=" no-print flex flex-row justify-evenly mt-4">
              <button
                className={`text-white px-4 py-2 rounded 
            ${theme === "Dark" ? "bg-green-800 hover:bg-green-600" : "bg-green-600 hover:bg-green-800"}`}
                onClick={() => window.print()}
              >
                Print
              </button>
              <button
                className={`text-white px-4 py-2 rounded 
            ${theme === "Dark" ? "bg-red-800 hover:bg-red-600" : "bg-red-600 hover:bg-red-800"}`}
                onClick={receiptModalFun}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {/* send Modal */}


      {sendModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
          <div
            className={`p-6 rounded-xl shadow w-96 mx-4
      ${theme === "Dark" ? "bg-[#171941]" : "bg-white"}
      `}
          >
            <h2 className="text-md sm:text-lg font-bold mb-4 text-center">
              Invoice Details
            </h2>

            <div className="mt-2 text-sm font-bold">
              Prepared by {userAccountName}
            </div>

            {/* SUPPLIER */}
            <div className="mt-3">
              <label className="text-xs font-semibold">Supplier</label>

              <select
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
              >
                <option value="None">None</option>

                {suppliers &&
                  suppliers.map((sup) => (
                    <option key={sup.id} value={sup.Name}>
                      {sup.Name}
                    </option>
                  ))}
              </select>
            </div>

            {/* INVOICE NUMBER */}
            <div className="mt-3">
              <label className="text-xs font-semibold">Invoice Number</label>

              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
                placeholder="Enter Invoice Number"
              />
            </div>

            {/* NET AMOUNT */}
            <div className="mt-3">
              <label className="text-xs font-semibold">Net Amount</label>

              <input
                type="number"
                value={netAmount}
                onChange={(e) => setNetAmount(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
                placeholder="Enter Net Amount"
              />
            </div>

            {/* ✅ TOTAL (AUTO CALCULATED) */}
            <div className="mt-3 font-bold text-md sm:text-lg">
              Total: Ksh{" "}
              {cartTotal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}

            </div>



            {/* BUTTONS */}
            <div className="flex flex-row justify-evenly mt-5">

              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
          ${theme === "Dark"
                    ? "bg-green-800 hover:bg-green-600"
                    : "bg-green-600 hover:bg-green-800"}`}
                onClick={handleSend}
              >
                Order
              </button>

              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
          ${theme === "Dark"
                    ? "bg-red-800 hover:bg-red-600"
                    : "bg-red-600 hover:bg-red-800"}`}
                onClick={sendModalFun}
              >
                Cancel
              </button>

            </div>
          </div>
        </div>
      )}

      {reservedCheckoutModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
          <div
            className={`p-6 rounded-xl shadow w-96 mx-4
      ${theme === "Dark" ? "bg-[#171941]" : "bg-white"}`}
          >
            <h2 className="text-md sm:text-lg font-bold mb-4 text-center">
              Purchase Order
            </h2>

            <div className="mt-2 text-sm font-bold">
              Prepared by {userAccountName}
            </div>

            {/* SUPPLIER */}
            <div className="mt-3">
              <label className="text-xs font-semibold">Supplier</label>
              <select
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
              >
                <option value="None">None</option>
                {suppliers &&
                  suppliers.map((sup) => (
                    <option key={sup.id} value={sup.Name}>
                      {sup.Name}
                    </option>
                  ))}
              </select>
            </div>

            {/* PO NUMBER */}
            <div className="mt-3">
              <label className="text-xs font-semibold">PO Number</label>
              <input
                type="text"
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
                placeholder="Enter PO Number"
              />
            </div>

            {/* EXPECTED DELIVERY */}
            <div className="mt-3">
              <label className="text-xs font-semibold">Expected Delivery</label>
              <input
                type="date"
                value={expectedDelivery}
                onChange={(e) => setExpectedDelivery(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
              />


            </div>


            {/* ✅ TOTAL (AUTO CALCULATED) */}
            <div className="mt-3 font-bold text-md sm:text-lg">
              Total: Ksh{" "}
              {cartTotal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}

            </div>


            {/* BUTTONS */}
            <div className="flex flex-row justify-evenly mt-5">
              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
            ${theme === "Dark"
                    ? "bg-green-800 hover:bg-green-600"
                    : "bg-green-600 hover:bg-green-800"}`}

                onClick={() => (handleSendPurchaseOrder())}

              >


                Submit
              </button>

              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
            ${theme === "Dark"
                    ? "bg-red-800 hover:bg-red-600"
                    : "bg-red-600 hover:bg-red-800"}`}
                onClick={() => (setReservedCheckoutModal(false))}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}


      {ticketModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
          <div
            className={`p-6 rounded-xl shadow w-96 mx-4
      ${theme === "Dark" ? "bg-[#171941]" : "bg-white"}`}
          >
            <h2 className="text-md sm:text-lg font-bold mb-4 text-center">
              Received Goods Note
            </h2>

            <div className="mt-2 text-sm font-bold">
              Processed by {userAccountName}
            </div>

            {/* SUPPLIER */}
            <div className="mt-3">
              <label className="text-xs font-semibold">Supplier</label>
              <select
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
              >
                <option value="None">None</option>
                {suppliers &&
                  suppliers.map((sup) => (
                    <option key={sup.id} value={sup.Name}>
                      {sup.Name}
                    </option>
                  ))}
              </select>
            </div>

            {/* A/P INVOICE */}
            <div className="mt-3">
              <label className="text-xs font-semibold">A/P Invoice</label>
              <input
                type="text"
                value={apInvoice}
                onChange={(e) => setApInvoice(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
                placeholder="Enter Invoice Number"
              />
            </div>

            {/* RECEIVED DATE */}
            <div className="mt-3">
              <label className="text-xs font-semibold">Received Date</label>
              <input
                type="date"
                value={receivedDate}
                onChange={(e) => setReceivedDate(e.target.value)}
                className="w-full mt-1 p-2 rounded border text-sm"
              />
            </div>


            {/* ✅ TOTAL (AUTO CALCULATED) */}
            <div className="mt-3 font-bold text-md sm:text-lg">
              Total: Ksh{" "}
              {cartTotal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}

            </div>

            {/* BUTTONS */}
            <div className="flex flex-row justify-evenly mt-5">
              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
          ${theme === "Dark"
                    ? "bg-green-800 hover:bg-green-600"
                    : "bg-green-600 hover:bg-green-800"}`}
                onClick={() => { handleNotes(), setTicketModal(false) }}
              >
                Submit
              </button>

              <button
                className={`text-white px-4 py-2 rounded text-xs sm:text-base
          ${theme === "Dark"
                    ? "bg-red-800 hover:bg-red-600"
                    : "bg-red-600 hover:bg-red-800"}`}
                onClick={() => { setTicketModal(false) }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Auto-Close Modals */}
      {sendModalSuccess && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
              ? " bg-[#171941] "
              : " bg-white shadow-lg "
            }`}>
            <div className='flex justify-center'>

              <TiTick className='text-green-600 text-4xl  ' />
              <h2 className="text-lg font-bold mb-4">Success</h2>
            </div>
            <p>Operation Success</p>
          </div>
        </div>
      )}

      {sendModalFail && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
              ? " bg-[#171941] "
              : " bg-white shadow-lg "
            }`}>
            <div className='flex justify-center'>
              <TbXboxX className='text-red-600 text-3xl   ' />
              <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
            </div>
            <p>Operation Failed </p>
          </div>
        </div>
      )}

      {sendModalFailTotal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
              ? " bg-[#171941] "
              : " bg-white shadow-lg "
            }`}>
            <div className='flex justify-center'>
              <TbXboxX className='text-red-600 text-3xl   ' />
              <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
            </div>
            <p>The Manege Purchase Menu is Empty</p>
          </div>
        </div>
      )}


      {sendModalFailEmployee && (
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
            <p>Did not choose an Employee</p>
          </div>
        </div>
      )}

      {/* Auto-Close Modals */}



      {receiveModalsuccess && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
              ? " bg-[#171941] "
              : " bg-white shadow-lg "
            }`}>
            <div className='flex justify-center'>

              <TiTick className='text-green-600 text-4xl  ' />
              <h2 className="text-lg font-bold mb-4">Success</h2>
            </div>
            <p>The Order was Received</p>
          </div>
        </div>
      )}

      {receiveModalFail && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
          <div className={` p-6 rounded-xl 
                    
                     ${theme === "Dark"
              ? " bg-[#171941] "
              : " bg-white shadow-lg "
            }`}>
            <div className='flex justify-center'>
              <TbXboxX className='text-red-600 text-3xl   ' />
              <h2 className="text-lg font-bold mb-4 mx-1">Failed</h2>
            </div>
            <p>The Order was NOT received</p>
          </div>
        </div>
      )}


      {ticketModalSuccess && (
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
            <p>The Items were Consumed Successfully</p>
          </div>
        </div>
      )}

      {ticketModalFail && (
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
            <p>The items was NOT consumed </p>
          </div>
        </div>
      )}

      {ticketModalFailTotal && (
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
            <p>The Manege Items Menu is Empty</p>
          </div>
        </div>
      )}

      {ticketModalFailEmployee && (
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
            <p>Fill all fields</p>
          </div>
        </div>
      )}

      {itemMaxFail && (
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
            <p>The Maximum Stock of Item </p>
          </div>
        </div>
      )}

      {ItemOutStockFail && (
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
            <p>Item is Out of Stock </p>
          </div>
        </div>
      )}




      {
        addItemModalsuccess && (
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

              <p>The Item was Added</p>
            </div>
          </div>
        )
      }

      {
        addItemModalFail && (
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
              <p>The Item was NOT Added</p>
            </div>
          </div>
        )
      }

      {
        addItemModalFailBlank && (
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
        )
      }

    </div>

  )
}

export default Purchases