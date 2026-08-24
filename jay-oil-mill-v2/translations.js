// Bilingual Translations (Gujarati & English)
const translations = {
  gu: {
    appName: "જય ઓઇલ મિલ",
    tagline: "સીંગતેલના ડબ્બાનું વેચાણ અને ઉઘરાણી હિસાબ",
    currency: "₹",
    tinUnit: "ડબ્બા",
    
    // Navigation
    navDashboard: "ડેશબોર્ડ",
    navCustomers: "ગ્રાહકો",
    navNewSale: "નવું વેચાણ",
    navPayment: "જમા ઉઘરાણી",
    navReports: "રિપોર્ટ & બેકઅપ",

    // Dashboard Cards
    totalPending: "કુલ બાકી ઉઘરાણી",
    todaySales: "આજના વેચાયેલા ડબ્બા",
    todayCollection: "આજની જમા આવક",
    totalCustomers: "કુલ ગ્રાહકો",
    monthSales: "આ મહિનાના ડબ્બા",

    // Quick Actions
    quickActions: "ઝડપી એન્ટ્રી",
    btnNewSale: "+ નવું વેચાણ (ડબ્બા)",
    btnReceivePayment: "+ જમા ઉઘરાણી",
    btnNewCustomer: "+ નવો ગ્રાહક",

    // Customer Screen & Ledger
    searchPlaceholder: "નામ, ફોન કે ગામ શોધો...",
    filterAll: "બધા ગ્રાહકો",
    filterPending: "બાકી વાળા",
    filterSettled: "હિસાબ ક્લિયર",
    noCustomersFound: "કોઈ ગ્રાહક મળ્યા નથી",
    addNewCustomerPrompt: "નવો ગ્રાહક ઉમેરો",
    customerDetails: "ગ્રાહકની વિગત",
    customerName: "ગ્રાહકનું નામ",
    customerPhone: "મોબાઇલ નંબર",
    customerVillage: "ગામ / વિસ્તાર",
    currentBalance: "હાલની બાકી રકમ",
    totalPurchased: "કુલ ખરીદેલા ડબ્બા",
    totalBilled: "કુલ બિલ રકમ",
    totalPaidAmount: "કુલ જમા રકમ",
    btnWhatsApp: "WhatsApp મેસેજ",
    btnCall: "ફોન કરો",
    btnViewLedger: "ખાતાવહી જુઓ",
    btnEditCustomer: "સુધારો",
    btnDeleteCustomer: "ડિલીટ",

    // New Customer Form
    newCustomerTitle: "નવો ગ્રાહક ઉમેરો",
    editCustomerTitle: "ગ્રાહકની વિગત સુધારો",
    btnSaveCustomer: "ગ્રાહક સેવ કરો",

    // New Sale Form
    newSaleTitle: "નવા ડબ્બાનું વેચાણ (New Sale)",
    selectCustomer: "ગ્રાહક પસંદ કરો",
    saleDate: "તારીખ",
    tinsQuantity: "ડબ્બાની સંખ્યા",
    ratePerTin: "પ્રતિ ડબ્બા ભાવ (₹)",
    totalAmount: "કુલ રકમ (₹)",
    paidNow: "તરત આપેલા રૂપિયા (₹)",
    remainingDue: "બાકી રહેતી રકમ (₹)",
    paymentMode: "પેમેન્ટ પદ્ધતિ",
    notes: "નોંધ / વાહન નંબર / વિગત",
    btnSaveSale: "વેચાણ સેવ કરો",
    btnCancel: "રદ કરો",

    // Payment Form
    receivePaymentTitle: "જમા / ઉઘરાણી એન્ટ્રી (Payment)",
    paymentAmount: "જમા મળેલ રકમ (₹)",
    paymentDate: "જમા તારીખ",
    btnSavePayment: "જમા સેવ કરો",
    quickPayFull: "પૂરેપૂરી બાકી રકમ જમા",

    // Payment Modes
    modeCash: "રોકડા (Cash)",
    modeUpi: "Google Pay / PhonePe / UPI",
    modeBank: "બેંક ટ્રાન્સફર",
    modeCheque: "ચેક (Cheque)",

    // Ledger / History
    transactionHistory: "લેવડ-દેવડ ઇતિહાસ (ખાતાવહી)",
    typeSale: "વેચાણ",
    typePayment: "જમા",
    rate: "ભાવ",
    tins: "ડબ્બા",
    billed: "બિલ",
    paid: "જમા",
    balance: "બાકી",
    action: "ક્રિયા",
    noTransactions: "આ ગ્રાહક માટે કોઈ એન્ટ્રી નથી",

    // Reports & Backup
    reportsTitle: "રિપોર્ટ્સ & ડેટા બેકઅપ",
    dateRange: "તારીખ ગાળો",
    today: "આજે",
    thisWeek: "આ અઠવાડિયે",
    thisMonth: "આ મહિને",
    allTime: "કુલ હિસાબ",
    exportExcel: "Excel (.xlsx) ડાઉનલોડ",
    exportPdf: "PDF રિપોર્ટ ડાઉનલોડ",
    backupSection: "ડેટા સુરક્ષા & બેકઅપ",
    downloadBackup: "સંપૂર્ણ બેકઅપ ડાઉનલોડ (JSON)",
    restoreBackup: "બેકઅપ ફાઇલ અપલોડ કરો",
    backupNotice: "તમારો ડેટા તમારા ફોનમાં જ સુરક્ષિત સેવ રહે છે. દર અઠવાડિયે બેકઅપ ફાઈલ સેવ કરી લેવી.",
    settingsTitle: "વેપાર સેટિંગ્સ",
    businessNameLabel: "કંપની / પેઢીનું નામ",
    ownerPhoneLabel: "તમારો મોબાઇલ નંબર",
    defaultRateLabel: "ડિફોલ્ટ ડબ્બાનો ભાવ (₹)",
    btnSaveSettings: "સેટિંગ્સ સેવ કરો",

    // WhatsApp Template
    whatsappMsg: (customerName, balance, date, businessName) => 
      `નમસ્તે *${customerName}*,\n\n*${businessName || 'જય ઓઇલ મિલ'}* તરફથી સીંગતેલના ડબ્બાના હિસાબ મુજબ:\n📅 તારીખ: ${date}\n💰 *કુલ બાકી રકમ: ₹${balance}*\n\nકૃપા કરીને બાકી રકમ વહેલી તકે જમા કરાવવા વિનંતી.\nઆભાર! 🙏\n*- જય ઓઇલ મિલ*`,

    // Confirmations & Alerts
    savedSuccessfully: "સફળતાપૂર્વક સેવ થઈ ગયું!",
    deletedSuccessfully: "ડિલીટ થઈ ગયું!",
    confirmDelete: "શું તમે ખરેખર આ ડિલીટ કરવા માંગો છો?",
    fillRequired: "કૃપા કરીને બધી જરૂરી વિગતો ભરો!",
    installAppPrompt: "જય ઓઇલ મિલ એપ ફોનની હોમ સ્ક્રીન પર ઉમેરો",
    installBtn: "ઇન્સ્ટોલ કરો",
    dataRestored: "બેકઅપ સફળતાપૂર્વક રીસ્ટોર થઈ ગયું!",
    invalidFile: "અમાન્ય બેકઅપ ફાઈલ!",

    // App Lock (PIN Security)
    pinLockTitle: "એપ લોક સિક્યોરિટી",
    enterPinPrompt: "એપ અનલોક કરવા 4-અંકનો PIN નાખો",
    wrongPin: "ખોટો PIN! ફરી પ્રયત્ન કરો.",
    enablePin: "PIN લોક ચાલુ કરો",
    disablePin: "PIN લોક બંધ કરો",
    setPinLabel: "4-અંકનો PIN બદલો / સેટ કરો",
    btnLockNow: "હમણાં જ લોક કરો (Lock Now)",
    pinSaved: "PIN સફળતાપૂર્વક સેવ થઈ ગયો!",

    // Bulk WhatsApp Reminders
    btnBulkWhatsapp: "📢 બલ્ક WhatsApp ઉઘરાણી",
    bulkWhatsappTitle: "બલ્ક WhatsApp ઉઘરાણી મેસેજ",
    selectAll: "બધા પસંદ કરો",
    selectedTotal: "પસંદ કરેલ કુલ બાકી રકમ",
    sendBulkReminders: "પસંદ કરેલ ગ્રાહકોને મેસેજ મોકલો",
    noPendingSelected: "કૃપા કરીને ઓછામાં ઓછો એક ગ્રાહક પસંદ કરો!",

    // Cloud Sync & Google Drive Auto Backup
    cloudSyncTitle: "ક્લાઉડ સિન્ક (Multi-Device Sync)",
    cloudSyncNotice: "તમારો ડેટા ઓનલાઇન ક્લાઉડ પર સેવ કરો જેથી બીજા ફોન કે લેપટોપમાં પણ વાપરી શકાય.",
    syncKeyLabel: "તમારી યુનિક Sync Key",
    btnGenerateKey: "નવી Sync Key બનાવો",
    btnSyncToCloud: "☁️ ક્લાઉડ પર સેવ કરો (Upload)",
    btnSyncFromCloud: "🔄 ક્લાઉડમાંથી ડાઉનલોડ કરો (Sync)",
    cloudSyncSuccess: "ક્લાઉડ સિન્ક સફળ થઈ ગયું!",
    cloudSyncError: "ક્લાઉડ સિન્ક નિષ્ફળ! કૃપા કરીને Sync Key ચકાસો.",

    // Google Drive Auto-Backup
    gdriveTitle: "Google Drive ઓટો બેકઅપ",
    gdriveNotice: "દરેક એન્ટ્રી વખતે ઓટોમેટિક તમારા પોતાના Google Drive માં હિસાબ સેવ થઈ જશે.",
    gdriveConnectBtn: "🔗 Google Account લીંક કરો",
    gdriveAutoToggle: "Google Drive ઓટો-બેકઅપ ઓન રાખવું",
    gdriveSyncNow: "☁️ Google Drive માં બેકઅપ લો",
    gdriveConnected: "Google Drive લીંક છે!",
    gdriveBackupSuccess: "Google Drive માં ઓટો-બેકઅપ સેવ થઈ ગયું!",

    // Thank You WhatsApp Message Settings
    thankYouTitle: "WhatsApp થેન્ક યુ (Thank You) મેસેજ સેટિંગ્સ",
    thankYouNotice: "ગ્રાહક નવું વેચાણ (New Sale) કરે ત્યારે મોકલાતો થેન્ક યુ મેસેજ અહીંથી તમારી રીતે બદલી શકો છો.",
    autoThankYouToggle: "વેચાણ સેવ થતાં જ WhatsApp થેન્ક યુ બિલ મોકલવું",
    thankYouTemplateLabel: "થેન્ક યુ WhatsApp મેસેજ ટેમ્પલેટ",
    btnSendThankYou: "📲 WhatsApp થેન્ક યુ મેસેજ મોકલો",
    btnResetTemplate: "ડિફોલ્ટ ટેમ્પલેટ સેવ કરો",
    defaultThankYouMsg: `નમસ્તે *{customerName}*,\n\n*{businessName}* માંથી ખરીદી કરવા માટે તમારો ખૂબ ખૂબ આભાર! 🙏\n\n🛍️ *ખરીદી વિગત:*\n📅 તારીખ: {date}\n🛢️ ડબ્બા: {tinsCount} ડબ્બા\n💰 બિલ રકમ: ₹{totalAmount}\n💵 જમા આપ્યા: ₹{paidAmount}\n❗ *બાકી રહેતી રકમ: ₹{balanceAmount}*\n\nતમારો દિવસ શુભ રહે!\n*- જય ઓઇલ મિલ*`
  },

  en: {
    appName: "Jay Oil Mill",
    tagline: "Groundnut Oil Tins Sales & Ledger Book",
    currency: "₹",
    tinUnit: "Tins",

    // Navigation
    navDashboard: "Dashboard",
    navCustomers: "Customers",
    navNewSale: "New Sale",
    navPayment: "Add Payment",
    navReports: "Reports & Backup",

    // Dashboard Cards
    totalPending: "Total Outstanding",
    todaySales: "Today's Sold Tins",
    todayCollection: "Today's Collection",
    totalCustomers: "Total Customers",
    monthSales: "This Month Tins",

    // Quick Actions
    quickActions: "Quick Actions",
    btnNewSale: "+ New Sale (Tins)",
    btnReceivePayment: "+ Receive Payment",
    btnNewCustomer: "+ New Customer",

    // Customer Screen & Ledger
    searchPlaceholder: "Search Name, Phone, Village...",
    filterAll: "All Customers",
    filterPending: "Pending Due Only",
    filterSettled: "Settled / Clear",
    noCustomersFound: "No customers found",
    addNewCustomerPrompt: "Add New Customer",
    customerDetails: "Customer Details",
    customerName: "Customer Name",
    customerPhone: "Mobile Number",
    customerVillage: "Village / Area",
    currentBalance: "Current Balance Due",
    totalPurchased: "Total Tins Bought",
    totalBilled: "Total Billed",
    totalPaidAmount: "Total Paid",
    btnWhatsApp: "WhatsApp",
    btnCall: "Call",
    btnViewLedger: "View Ledger",
    btnEditCustomer: "Edit",
    btnDeleteCustomer: "Delete",

    // New Customer Form
    newCustomerTitle: "Add New Customer",
    editCustomerTitle: "Edit Customer Details",
    btnSaveCustomer: "Save Customer",

    // New Sale Form
    newSaleTitle: "New Oil Tins Sale",
    selectCustomer: "Select Customer",
    saleDate: "Date",
    tinsQuantity: "Quantity (Tins)",
    ratePerTin: "Rate per Tin (₹)",
    totalAmount: "Total Amount (₹)",
    paidNow: "Paid Now (₹)",
    remainingDue: "Balance Due (₹)",
    paymentMode: "Payment Mode",
    notes: "Notes / Remarks",
    btnSaveSale: "Save Sale",
    btnCancel: "Cancel",

    // Payment Form
    receivePaymentTitle: "Receive Payment (Jama)",
    paymentAmount: "Received Amount (₹)",
    paymentDate: "Payment Date",
    btnSavePayment: "Save Payment",
    quickPayFull: "Pay Full Balance",

    // Payment Modes
    modeCash: "Cash (રોકડા)",
    modeUpi: "Google Pay / UPI",
    modeBank: "Bank Transfer",
    modeCheque: "Cheque",

    // Ledger / History
    transactionHistory: "Transaction Ledger History",
    typeSale: "Sale",
    typePayment: "Payment",
    rate: "Rate",
    tins: "Tins",
    billed: "Billed",
    paid: "Paid",
    balance: "Balance",
    action: "Action",
    noTransactions: "No transactions for this customer",

    // Reports & Backup
    reportsTitle: "Sales Reports & Data Backup",
    dateRange: "Date Range",
    today: "Today",
    thisWeek: "This Week",
    thisMonth: "This Month",
    allTime: "All Time",
    exportExcel: "Download Excel (.xlsx)",
    exportPdf: "Download PDF Report",
    backupSection: "Data Backup & Safety",
    downloadBackup: "Download Full Backup (JSON)",
    restoreBackup: "Restore Backup File",
    backupNotice: "Your data is securely stored on this phone. Download a backup file regularly.",
    settingsTitle: "Business Settings",
    businessNameLabel: "Company / Business Name",
    ownerPhoneLabel: "Your Mobile Number",
    defaultRateLabel: "Default Tin Price (₹)",
    btnSaveSettings: "Save Settings",

    // WhatsApp Template
    whatsappMsg: (customerName, balance, date, businessName) => 
      `Hello *${customerName}*,\n\nFrom *${businessName || 'Jay Oil Mill'}* regarding Groundnut Oil Tin account:\n📅 Date: ${date}\n💰 *Total Outstanding Balance: ₹${balance}*\n\nPlease arrange to clear the pending balance soon.\nThank you! 🙏\n*- Jay Oil Mill*`,

    // Confirmations & Alerts
    savedSuccessfully: "Saved successfully!",
    deletedSuccessfully: "Deleted successfully!",
    confirmDelete: "Are you sure you want to delete this?",
    fillRequired: "Please fill all required fields!",
    installAppPrompt: "Install Jay Oil Mill App on your phone",
    installBtn: "Install App",
    dataRestored: "Backup restored successfully!",
    invalidFile: "Invalid backup file!",

    // App Lock (PIN Security)
    pinLockTitle: "App Lock Security",
    enterPinPrompt: "Enter 4-digit PIN to unlock app",
    wrongPin: "Incorrect PIN! Try again.",
    enablePin: "Enable PIN Lock",
    disablePin: "Disable PIN Lock",
    setPinLabel: "Set / Change 4-digit PIN",
    btnLockNow: "Lock App Now",
    pinSaved: "PIN saved successfully!",

    // Bulk WhatsApp Reminders
    btnBulkWhatsapp: "📢 Bulk WhatsApp Reminders",
    bulkWhatsappTitle: "Bulk WhatsApp Reminders",
    selectAll: "Select All",
    selectedTotal: "Selected Total Balance",
    sendBulkReminders: "Send WhatsApp Reminders",
    noPendingSelected: "Please select at least one customer!",

    // Cloud Sync & Google Drive Auto Backup
    cloudSyncTitle: "Cloud Sync (Multi-Device)",
    cloudSyncNotice: "Sync your ledger data online to access it on multiple phones or laptops.",
    syncKeyLabel: "Your Unique Sync Key",
    btnGenerateKey: "Generate Sync Key",
    btnSyncToCloud: "☁️ Save to Cloud (Upload)",
    btnSyncFromCloud: "🔄 Sync from Cloud (Download)",
    cloudSyncSuccess: "Cloud sync successful!",
    cloudSyncError: "Cloud sync failed! Please check Sync Key.",

    // Google Drive Auto-Backup
    gdriveTitle: "Google Drive Auto-Backup",
    gdriveNotice: "Automatically backs up ledger data to your personal Google Drive on every transaction.",
    gdriveConnectBtn: "🔗 Link Google Account",
    gdriveAutoToggle: "Enable Auto-Backup to Drive",
    gdriveSyncNow: "☁️ Backup to Google Drive",
    gdriveConnected: "Google Drive Connected!",
    gdriveBackupSuccess: "Auto-backup saved to Google Drive!",

    // Thank You WhatsApp Message Settings
    thankYouTitle: "WhatsApp Thank You Message Settings",
    thankYouNotice: "Customize the Thank You receipt sent to customers whenever they make a purchase.",
    autoThankYouToggle: "Auto Send WhatsApp Thank You Receipt on Sale",
    thankYouTemplateLabel: "Thank You WhatsApp Message Template",
    btnSendThankYou: "📲 Send WhatsApp Thank You Receipt",
    btnResetTemplate: "Reset Default Template",
    defaultThankYouMsg: `Hello *{customerName}*,\n\nThank you for purchasing groundnut oil tins from *{businessName}*! 🙏\n\n🛍️ *Purchase Details:*\n📅 Date: {date}\n🛢️ Quantity: {tinsCount} Tins\n💰 Total Billed: ₹{totalAmount}\n💵 Amount Paid: ₹{paidAmount}\n❗ *Balance Due: ₹{balanceAmount}*\n\nThank you! 🙏\n*- Jay Oil Mill*`
  }
};
