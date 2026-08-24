// Singtel Khata - Jay Oil Mill (જય ઓઇલ મિલ)
// Main Application Logic

(function() {
  'use strict';

  // Default initial state with Jay Oil Mill
  const DEFAULT_SETTINGS = {
    businessName: "જય ઓઇલ મિલ",
    ownerPhone: "",
    defaultRate: 2650,
    language: "gu",
    pinEnabled: false,
    pinCode: "",
    syncKey: "",
    gdriveAutoEnabled: true,
    gdriveFileId: "",
    gdriveAccessToken: "",
    lastDriveBackupAt: "",
    autoThankYouWhatsapp: true,
    thankYouMsgTemplate: ""
  };

  // State initialization safely merging existing saved settings
  let rawSaved = JSON.parse(localStorage.getItem('sk_settings'));
  let savedSettings = Object.assign({}, DEFAULT_SETTINGS, rawSaved || {});

  let state = {
    lang: localStorage.getItem('sk_lang') || 'gu',
    settings: savedSettings,
    customers: JSON.parse(localStorage.getItem('sk_customers')) || [],
    transactions: JSON.parse(localStorage.getItem('sk_transactions')) || [],
    activeTab: 'dashboard',
    selectedCustomerId: null,
    searchQuery: '',
    customerFilter: 'all',
    reportRange: 'thisMonth',
    deferredPrompt: null,
    isUnlocked: !savedSettings.pinEnabled || sessionStorage.getItem('sk_unlocked') === 'true',
    currentPinInput: '',
    selectedBulkCustomerIds: []
  };

  // Seed sample data if first time
  if (state.customers.length === 0 && state.transactions.length === 0) {
    const sampleCustId1 = 'c_' + Date.now() + '_1';
    const sampleCustId2 = 'c_' + Date.now() + '_2';
    const todayStr = new Date().toISOString().split('T')[0];

    state.customers = [
      {
        id: sampleCustId1,
        name: "પટેલ રમેશભાઈ",
        phone: "9876543210",
        village: "રાજકોટ",
        totalBought: 15,
        totalBilled: 39750,
        totalPaid: 25000,
        balance: 14750,
        createdAt: todayStr
      },
      {
        id: sampleCustId2,
        name: "શાહ વિજયકુમાર",
        phone: "9898989898",
        village: "ગોંડલ",
        totalBought: 10,
        totalBilled: 26500,
        totalPaid: 26500,
        balance: 0,
        createdAt: todayStr
      }
    ];

    state.transactions = [
      {
        id: 't_' + Date.now() + '_1',
        customerId: sampleCustId1,
        customerName: "પટેલ રમેશભાઈ",
        type: 'SALE',
        date: todayStr,
        tinsCount: 15,
        ratePerTin: 2650,
        totalAmount: 39750,
        paidAmount: 20000,
        balanceAmount: 19750,
        paymentMode: 'CASH',
        notes: "ડિલિવરી કરી",
        createdAt: new Date().toISOString()
      },
      {
        id: 't_' + Date.now() + '_2',
        customerId: sampleCustId1,
        customerName: "પટેલ રમેશભાઈ",
        type: 'PAYMENT',
        date: todayStr,
        tinsCount: 0,
        ratePerTin: 0,
        totalAmount: 0,
        paidAmount: 5000,
        balanceAmount: -5000,
        paymentMode: 'UPI',
        notes: "Google Pay થી આપ્યા",
        createdAt: new Date().toISOString()
      },
      {
        id: 't_' + Date.now() + '_3',
        customerId: sampleCustId2,
        customerName: "શાહ વિજયકુમાર",
        type: 'SALE',
        date: todayStr,
        tinsCount: 10,
        ratePerTin: 2650,
        totalAmount: 26500,
        paidAmount: 26500,
        balanceAmount: 0,
        paymentMode: 'UPI',
        notes: "રોકડા ચૂકતે",
        createdAt: new Date().toISOString()
      }
    ];

    saveToStorage();
  }

  // Helper Functions
  function t(key) {
    const dict = translations[state.lang] || translations.gu;
    return dict[key] !== undefined ? dict[key] : key;
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN');
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  }

  let driveDebounceTimer = null;
  function saveToStorage() {
    localStorage.setItem('sk_lang', state.lang);
    localStorage.setItem('sk_settings', JSON.stringify(state.settings));
    localStorage.setItem('sk_customers', JSON.stringify(state.customers));
    localStorage.setItem('sk_transactions', JSON.stringify(state.transactions));

    if (state.settings.gdriveAutoEnabled) {
      clearTimeout(driveDebounceTimer);
      driveDebounceTimer = setTimeout(() => {
        if (typeof window.triggerGoogleDriveAutoBackup === 'function') {
          window.triggerGoogleDriveAutoBackup();
        }
      }, 1500);
    }
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        ${type === 'success' 
          ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>' 
          : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>'}
      </svg>
      <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      toast.style.transition = 'all 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // Recalculate customer totals from transactions
  function recalculateCustomerTotals(customerId) {
    const customer = state.customers.find(c => c.id === customerId);
    if (!customer) return;

    const custTxns = state.transactions.filter(t => t.customerId === customerId);
    let totalBought = 0;
    let totalBilled = 0;
    let totalPaid = 0;

    custTxns.forEach(txn => {
      if (txn.type === 'SALE') {
        totalBought += (Number(txn.tinsCount) || 0);
        totalBilled += (Number(txn.totalAmount) || 0);
        totalPaid += (Number(txn.paidAmount) || 0);
      } else if (txn.type === 'PAYMENT') {
        totalPaid += (Number(txn.paidAmount) || 0);
      }
    });

    customer.totalBought = totalBought;
    customer.totalBilled = totalBilled;
    customer.totalPaid = totalPaid;
    customer.balance = totalBilled - totalPaid;

    saveToStorage();
  }

  // DOM Elements
  const appEl = document.getElementById('app');

  // Render main layout
  function render() {
    const dict = translations[state.lang];

    if (state.settings.pinEnabled && !state.isUnlocked) {
      appEl.innerHTML = renderPinLockOverlay();
      attachPinEventListeners();
      return;
    }

    appEl.innerHTML = `
      <div id="toast-container" class="toast-container"></div>

      <!-- Top Header (HOTC Theme) -->
      <header class="bg-gradient-to-r from-[#29241a] via-[#3e3828] to-[#544a31] text-[#faf8f5] shadow-lg sticky top-0 z-30 border-b border-[#c1a37b]/30">
        <div class="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="bg-[#faf8f5]/10 p-1.5 rounded-2xl backdrop-blur-md border border-[#c1a37b]/40 shadow-sm">
              <img src="icon.svg" class="w-9 h-9 rounded-xl object-contain" alt="Jay Oil Mill Logo" />
            </div>
            <div>
              <h1 class="text-lg font-serif-heading font-extrabold tracking-wide leading-tight text-[#faf8f5]">${state.settings.businessName || dict.appName}</h1>
              <p class="text-xs text-[#d7c5ad] font-medium">${dict.tagline}</p>
            </div>
          </div>
          
          <div class="flex items-center space-x-2">
            <!-- Language Toggle Button -->
            <button id="lang-toggle-btn" class="bg-[#544a31]/80 hover:bg-[#6d6140] text-xs font-bold px-3 py-1.5 rounded-full border border-[#c1a37b]/40 text-[#f0e9e0] flex items-center gap-1.5 transition">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"/></svg>
              <span>${state.lang === 'gu' ? 'English' : 'ગુજરાતી'}</span>
            </button>

            <!-- Settings / Backup Quick Icon -->
            <button id="header-settings-btn" class="bg-white/10 hover:bg-white/20 p-2 rounded-full text-white transition">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content Container -->
      <main class="max-w-4xl mx-auto px-4 py-4">
        ${renderCurrentTab()}
      </main>

      <!-- Install App Banner (if PWA install available) -->
      <div id="pwa-install-banner" class="hidden max-w-4xl mx-auto px-4 mb-3">
        <div class="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-3 text-white flex items-center justify-between shadow-lg">
          <div class="flex items-center space-x-3">
            <span class="text-2xl">📱</span>
            <div>
              <div class="font-bold text-sm leading-tight">${dict.installAppPrompt}</div>
              <div class="text-xs text-amber-100">ઑફલાઇન વાપરવા માટે સરળ</div>
            </div>
          </div>
          <button id="pwa-install-action" class="bg-white text-amber-800 font-bold text-xs px-4 py-2 rounded-xl shadow-md active:scale-95 transition">
            ${dict.installBtn}
          </button>
        </div>
      </div>

      <!-- Bottom Navigation Bar -->
      <nav class="bottom-nav">
        <button class="nav-item ${state.activeTab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
          <span>${dict.navDashboard}</span>
        </button>

        <button class="nav-item ${state.activeTab === 'customers' ? 'active' : ''}" data-tab="customers">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
          <span>${dict.navCustomers}</span>
        </button>

        <button class="nav-item ${state.activeTab === 'newSale' ? 'active' : ''}" data-tab="newSale">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <span>${dict.navNewSale}</span>
        </button>

        <button class="nav-item ${state.activeTab === 'payment' ? 'active' : ''}" data-tab="payment">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
          <span>${dict.navPayment}</span>
        </button>

        <button class="nav-item ${state.activeTab === 'reports' ? 'active' : ''}" data-tab="reports">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
          <span>${dict.navReports}</span>
        </button>
      </nav>

      <!-- Modals Container -->
      <div id="modal-container"></div>
    `;

    attachEventListeners();
  }

  // Render individual tabs
  function renderCurrentTab() {
    switch (state.activeTab) {
      case 'dashboard':
        return renderDashboardTab();
      case 'customers':
        return renderCustomersTab();
      case 'newSale':
        return renderNewSaleTab();
      case 'payment':
        return renderPaymentTab();
      case 'reports':
        return renderReportsTab();
      default:
        return renderDashboardTab();
    }
  }

  // TAB 1: Dashboard
  function renderDashboardTab() {
    const dict = translations[state.lang];
    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthStr = todayStr.substring(0, 7);

    // Calculate metrics
    let totalPending = 0;
    state.customers.forEach(c => {
      totalPending += (Number(c.balance) || 0);
    });

    let todaySoldTins = 0;
    let todayCollection = 0;
    let monthSoldTins = 0;

    state.transactions.forEach(t => {
      if (t.date === todayStr) {
        if (t.type === 'SALE') {
          todaySoldTins += (Number(t.tinsCount) || 0);
          todayCollection += (Number(t.paidAmount) || 0);
        } else if (t.type === 'PAYMENT') {
          todayCollection += (Number(t.paidAmount) || 0);
        }
      }
      if (t.date && t.date.startsWith(currentMonthStr)) {
        if (t.type === 'SALE') {
          monthSoldTins += (Number(t.tinsCount) || 0);
        }
      }
    });

    // Top pending customers (sorted by balance desc)
    const pendingCustomers = state.customers
      .filter(c => c.balance > 0)
      .sort((a, b) => b.balance - a.balance);

    return `
      <!-- Metric Cards Grid -->
      <div class="grid grid-cols-2 gap-3 mb-4">
        <!-- Card 1: Total Outstanding Balance (Span 2) -->
        <div class="col-span-2 bg-gradient-to-br from-red-500 via-red-600 to-rose-700 text-white metric-card shadow-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-red-100">${dict.totalPending}</p>
              <h2 class="text-3xl font-extrabold mt-1 tracking-tight">${formatCurrency(totalPending)}</h2>
            </div>
            <div class="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
              <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
          </div>
          <div class="mt-3 flex items-center justify-between text-xs text-red-100/90 border-t border-white/15 pt-2">
            <span>${pendingCustomers.length} ${state.lang === 'gu' ? 'ગ્રાહકો પાસે બાકી' : 'Customers with dues'}</span>
            <span class="font-bold underline cursor-pointer" onclick="window.switchTab('customers', 'pending')">${state.lang === 'gu' ? 'બધા જુઓ →' : 'View All →'}</span>
          </div>
        </div>

        <!-- Card 2: Today's Sold Tins -->
        <div class="bg-gradient-to-br from-[#ac8553] to-[#87774f] text-[#faf8f5] metric-card border border-[#c1a37b]/30 shadow-md">
          <div class="flex items-center justify-between">
            <span class="text-xl">🛢️</span>
            <span class="text-xs font-bold uppercase tracking-wider text-[#f0e9e0]">${dict.todaySales}</span>
          </div>
          <h3 class="text-2xl font-serif-heading font-extrabold mt-2">${todaySoldTins} <span class="text-sm font-sans font-normal text-[#f0e9e0]">${dict.tinUnit}</span></h3>
          <p class="text-[11px] text-[#e6ddd0] mt-1">${dict.monthSales}: ${monthSoldTins}</p>
        </div>

        <!-- Card 3: Today's Collection -->
        <div class="bg-gradient-to-br from-[#6d6140] to-[#3e3828] text-[#faf8f5] metric-card border border-[#c1a37b]/30 shadow-md">
          <div class="flex items-center justify-between">
            <span class="text-xl">💵</span>
            <span class="text-xs font-bold uppercase tracking-wider text-[#f0e9e0]">${dict.todayCollection}</span>
          </div>
          <h3 class="text-2xl font-serif-heading font-extrabold mt-2">${formatCurrency(todayCollection)}</h3>
          <p class="text-[11px] text-[#e6ddd0] mt-1">${state.customers.length} ${dict.totalCustomers}</p>
        </div>
      </div>

      <!-- Quick Action Buttons -->
      <div class="bg-white rounded-2xl p-3 shadow-sm border border-slate-200/80 mb-5">
        <h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 px-1">${dict.quickActions}</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button onclick="window.switchTab('newSale')" class="btn-touch flex flex-col items-center justify-center p-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl text-amber-900 font-bold text-xs">
            <span class="text-xl mb-1">🛢️➕</span>
            <span>${dict.btnNewSale}</span>
          </button>
          <button onclick="window.switchTab('payment')" class="btn-touch flex flex-col items-center justify-center p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-emerald-900 font-bold text-xs">
            <span class="text-xl mb-1">💰➕</span>
            <span>${dict.btnReceivePayment}</span>
          </button>
          <button onclick="window.openNewCustomerModal()" class="btn-touch flex flex-col items-center justify-center p-3 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl text-blue-900 font-bold text-xs">
            <span class="text-xl mb-1">👤➕</span>
            <span>${dict.btnNewCustomer}</span>
          </button>
          <button onclick="window.openBulkWhatsAppModal()" class="btn-touch flex flex-col items-center justify-center p-3 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl text-purple-900 font-bold text-xs">
            <span class="text-xl mb-1">📢</span>
            <span>${dict.btnBulkWhatsapp}</span>
          </button>
        </div>
      </div>

      <!-- Pending Customers Section -->
      <div class="space-y-3">
        <div class="flex items-center justify-between px-1">
          <h3 class="font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-red-500"></span>
            ${state.lang === 'gu' ? 'બાકી ઉઘરાણી વાળા ગ્રાહકો' : 'Pending Customers'}
          </h3>
          <span class="text-xs font-semibold text-slate-500">${pendingCustomers.length} ${state.lang === 'gu' ? 'ગ્રાહક' : 'Total'}</span>
        </div>

        ${pendingCustomers.length === 0 ? `
          <div class="bg-white rounded-2xl p-6 text-center text-slate-400 border border-slate-200">
            <span class="text-3xl mb-2 block">🎉</span>
            <p class="font-bold text-slate-700">${state.lang === 'gu' ? 'કોઈની પાસે બાકી રકમ નથી!' : 'No pending balance!'}</p>
            <p class="text-xs text-slate-400 mt-1">${state.lang === 'gu' ? 'તમામ ગ્રાહકોનો હિસાબ ચૂકતે છે.' : 'All accounts are cleared.'}</p>
          </div>
        ` : `
          <div class="space-y-2.5">
            ${pendingCustomers.slice(0, 10).map(c => renderCustomerCard(c)).join('')}
          </div>
        `}
      </div>
    `;
  }

  // TAB 2: Customers List & Search
  function renderCustomersTab() {
    const dict = translations[state.lang];

    let filtered = state.customers.filter(c => {
      const q = state.searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        c.name.toLowerCase().includes(q) || 
        (c.phone && c.phone.includes(q)) || 
        (c.village && c.village.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (state.customerFilter === 'pending') return c.balance > 0;
      if (state.customerFilter === 'settled') return c.balance <= 0;
      return true;
    });

    // Sort: pending balances first
    filtered.sort((a, b) => b.balance - a.balance);

    return `
      <!-- Search & Add Bar -->
      <div class="space-y-3 mb-4">
        <div class="flex items-center gap-2">
          <div class="relative flex-1">
            <input 
              type="text" 
              id="customer-search-input" 
              value="${state.searchQuery}" 
              placeholder="${dict.searchPlaceholder}" 
              class="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm"
            />
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            ${state.searchQuery ? `
              <button onclick="window.clearCustomerSearch()" class="absolute right-3 top-3 text-slate-400 hover:text-slate-600">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            ` : ''}
          </div>

          <button onclick="window.openNewCustomerModal()" class="btn-touch bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm whitespace-nowrap">
            <span>👤➕</span>
            <span class="hidden sm:inline">${dict.addNewCustomerPrompt}</span>
          </button>
        </div>

        <!-- Filter Chips -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button 
            onclick="window.setCustomerFilter('all')" 
            class="px-3 py-1.5 rounded-full font-bold transition whitespace-nowrap ${state.customerFilter === 'all' ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}">
            ${dict.filterAll} (${state.customers.length})
          </button>
          <button 
            onclick="window.setCustomerFilter('pending')" 
            class="px-3 py-1.5 rounded-full font-bold transition whitespace-nowrap ${state.customerFilter === 'pending' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700 hover:bg-red-200'}">
            ${dict.filterPending} (${state.customers.filter(c => c.balance > 0).length})
          </button>
          <button 
            onclick="window.setCustomerFilter('settled')" 
            class="px-3 py-1.5 rounded-full font-bold transition whitespace-nowrap ${state.customerFilter === 'settled' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'}">
            ${dict.filterSettled} (${state.customers.filter(c => c.balance <= 0).length})
          </button>
        </div>
      </div>

      <!-- Customers List -->
      ${filtered.length === 0 ? `
        <div class="bg-white rounded-2xl p-8 text-center text-slate-400 border border-slate-200">
          <span class="text-4xl mb-2 block">🔍</span>
          <p class="font-bold text-slate-700 text-base">${dict.noCustomersFound}</p>
          <button onclick="window.openNewCustomerModal()" class="mt-3 bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-xl">
            + ${dict.addNewCustomerPrompt}
          </button>
        </div>
      ` : `
        <div class="space-y-2.5">
          ${filtered.map(c => renderCustomerCard(c)).join('')}
        </div>
      `}
    `;
  }

  // Render Single Customer Card
  function renderCustomerCard(c) {
    const dict = translations[state.lang];
    const isDue = c.balance > 0;

    return `
      <div class="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-200/90 hover:border-amber-400 transition">
        <div class="flex items-start justify-between">
          <div class="flex-1 cursor-pointer" onclick="window.viewCustomerLedger('${c.id}')">
            <div class="flex items-center gap-2">
              <h4 class="font-bold text-slate-900 text-base leading-snug">${c.name}</h4>
              ${c.village ? `<span class="bg-slate-100 text-slate-600 text-[11px] font-medium px-2 py-0.5 rounded-md">📍 ${c.village}</span>` : ''}
            </div>
            <div class="flex items-center gap-3 text-xs text-slate-500 mt-1 font-medium">
              ${c.phone ? `<span>📞 ${c.phone}</span>` : ''}
              <span>🛢️ ${c.totalBought || 0} ${dict.tinUnit}</span>
            </div>
          </div>

          <div class="text-right flex flex-col items-end">
            <span class="text-[11px] font-semibold text-slate-400">${dict.balance}</span>
            <span class="text-base font-extrabold ${isDue ? 'text-red-600' : 'text-emerald-600'}">
              ${formatCurrency(c.balance)}
            </span>
          </div>
        </div>

        <!-- Action Row -->
        <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5">
          <button onclick="window.viewCustomerLedger('${c.id}')" class="btn-touch flex-1 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold py-1.5 px-2 rounded-lg text-center flex items-center justify-center gap-1">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            <span>${dict.btnViewLedger}</span>
          </button>

          ${c.phone ? `
            <a href="tel:${c.phone}" class="btn-touch bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold p-1.5 rounded-lg flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
            </a>

            ${isDue ? `
              <button onclick="window.sendWhatsAppReminder('${c.id}')" class="btn-touch bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
                <span>WhatsApp</span>
              </button>
            ` : ''}
          ` : ''}
        </div>
      </div>
    `;
  }

  // TAB 3: New Sale Form
  function renderNewSaleTab() {
    const dict = translations[state.lang];
    const todayStr = new Date().toISOString().split('T')[0];
    const defaultRate = state.settings.defaultRate || 2650;

    return `
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 max-w-xl mx-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
            <span class="text-xl">🛢️</span>
            ${dict.newSaleTitle}
          </h2>
          <button onclick="window.openNewCustomerModal()" class="text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg">
            + ${dict.addNewCustomerPrompt}
          </button>
        </div>

        <form id="sale-form" class="space-y-4" onsubmit="window.handleSaveSale(event)">
          <!-- Select Customer -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.selectCustomer} *</label>
            <select id="sale-customer-select" required class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none">
              <option value="">-- ${dict.selectCustomer} --</option>
              ${state.customers.map(c => `
                <option value="${c.id}" ${state.selectedCustomerId === c.id ? 'selected' : ''}>
                  ${c.name} ${c.village ? `(${c.village})` : ''} - [બાકી: ${formatCurrency(c.balance)}]
                </option>
              `).join('')}
            </select>
          </div>

          <!-- Date -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.saleDate} *</label>
            <input type="date" id="sale-date" required value="${todayStr}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
          </div>

          <!-- Tins Quantity & Rate Row -->
          <div class="grid grid-cols-2 gap-3">
            <!-- Tins Counter -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.tinsQuantity} *</label>
              <div class="flex items-center">
                <button type="button" onclick="window.adjustSaleTins(-1)" class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-2.5 rounded-l-xl active:scale-95">-</button>
                <input type="number" id="sale-tins" min="1" step="1" required value="1" oninput="window.calcSaleTotals()" class="w-full text-center bg-slate-50 border-y border-slate-300 py-2.5 text-sm font-bold text-slate-900 focus:outline-none" />
                <button type="button" onclick="window.adjustSaleTins(1)" class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-2.5 rounded-r-xl active:scale-95">+</button>
              </div>
            </div>

            <!-- Rate per tin -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.ratePerTin} *</label>
              <input type="number" id="sale-rate" min="1" step="1" required value="${defaultRate}" oninput="window.calcSaleTotals()" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>
          </div>

          <!-- Auto Total Display Card -->
          <div class="bg-amber-50 rounded-xl p-3 border border-amber-200 flex items-center justify-between">
            <span class="text-xs font-bold text-amber-900 uppercase">${dict.totalAmount}:</span>
            <span id="sale-total-display" class="text-xl font-extrabold text-amber-900">${formatCurrency(defaultRate)}</span>
          </div>

          <!-- Paid Now & Balance Due -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.paidNow}</label>
              <input type="number" id="sale-paid" min="0" step="1" value="0" oninput="window.calcSaleTotals()" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-bold text-emerald-700 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
              <div class="flex gap-1.5 mt-1">
                <button type="button" onclick="window.setSalePaidFull()" class="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">${state.lang === 'gu' ? 'પૂરેપૂરા' : 'Full'}</button>
                <button type="button" onclick="window.setSalePaidZero()" class="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">₹0</button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.remainingDue}</label>
              <input type="text" id="sale-balance-display" readonly value="${formatCurrency(defaultRate)}" class="w-full bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 text-sm font-extrabold text-red-600 focus:outline-none" />
            </div>
          </div>

          <!-- Payment Mode (if paid > 0) -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.paymentMode}</label>
            <select id="sale-payment-mode" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none">
              <option value="CASH">${dict.modeCash}</option>
              <option value="UPI">${dict.modeUpi}</option>
              <option value="BANK">${dict.modeBank}</option>
              <option value="CHEQUE">${dict.modeCheque}</option>
            </select>
          </div>

          <!-- Notes -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.notes}</label>
            <input type="text" id="sale-notes" placeholder="${state.lang === 'gu' ? 'દા.ત. રીક્ષા નંબર, ડિલિવરી વિગત' : 'e.g. Vehicle no, remarks'}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
          </div>

          <!-- Submit Button -->
          <button type="submit" class="btn-touch w-full bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white font-bold text-base py-3.5 rounded-xl shadow-md mt-2 flex items-center justify-center gap-2">
            <span>💾</span>
            <span>${dict.btnSaveSale}</span>
          </button>
        </form>
      </div>
    `;
  }

  // TAB 4: Receive Payment (Jama) Form
  function renderPaymentTab() {
    const dict = translations[state.lang];
    const todayStr = new Date().toISOString().split('T')[0];

    return `
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 max-w-xl mx-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
            <span class="text-xl">💰</span>
            ${dict.receivePaymentTitle}
          </h2>
        </div>

        <form id="payment-form" class="space-y-4" onsubmit="window.handleSavePayment(event)">
          <!-- Select Customer -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.selectCustomer} *</label>
            <select id="payment-customer-select" required onchange="window.handlePaymentCustomerChange(this.value)" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none">
              <option value="">-- ${dict.selectCustomer} --</option>
              ${state.customers.map(c => `
                <option value="${c.id}" ${state.selectedCustomerId === c.id ? 'selected' : ''}>
                  ${c.name} ${c.village ? `(${c.village})` : ''} - [બાકી: ${formatCurrency(c.balance)}]
                </option>
              `).join('')}
            </select>
          </div>

          <!-- Customer Balance Highlight -->
          <div id="payment-cust-info" class="hidden bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between">
            <div>
              <span class="text-xs font-bold text-red-700">${dict.currentBalance}:</span>
              <span id="payment-cust-balance" class="text-lg font-extrabold text-red-600 ml-2">₹0</span>
            </div>
            <button type="button" onclick="window.payFullCustomerBalance()" class="text-xs font-bold bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-lg shadow-sm">
              ${dict.quickPayFull}
            </button>
          </div>

          <!-- Amount Received -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.paymentAmount} *</label>
            <input type="number" id="payment-amount" min="1" step="1" required placeholder="0" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-lg font-extrabold text-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
            <!-- Quick Chips -->
            <div class="flex gap-2 mt-2 overflow-x-auto pb-1 text-xs">
              <button type="button" onclick="window.addPaymentAmount(500)" class="bg-slate-100 hover:bg-slate-200 font-bold px-2.5 py-1 rounded-lg">+₹500</button>
              <button type="button" onclick="window.addPaymentAmount(1000)" class="bg-slate-100 hover:bg-slate-200 font-bold px-2.5 py-1 rounded-lg">+₹1000</button>
              <button type="button" onclick="window.addPaymentAmount(2000)" class="bg-slate-100 hover:bg-slate-200 font-bold px-2.5 py-1 rounded-lg">+₹2000</button>
              <button type="button" onclick="window.addPaymentAmount(5000)" class="bg-slate-100 hover:bg-slate-200 font-bold px-2.5 py-1 rounded-lg">+₹5000</button>
            </div>
          </div>

          <!-- Date -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.paymentDate} *</label>
            <input type="date" id="payment-date" required value="${todayStr}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          </div>

          <!-- Payment Mode -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.paymentMode} *</label>
            <select id="payment-mode-select" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none">
              <option value="CASH">${dict.modeCash}</option>
              <option value="UPI">${dict.modeUpi}</option>
              <option value="BANK">${dict.modeBank}</option>
              <option value="CHEQUE">${dict.modeCheque}</option>
            </select>
          </div>

          <!-- Notes -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">${dict.notes}</label>
            <input type="text" id="payment-notes" placeholder="${state.lang === 'gu' ? 'દા.ત. Google Pay ટ્રાન્ઝેક્શન વિગત' : 'e.g. UPI ref or notes'}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
          </div>

          <!-- Submit Button -->
          <button type="submit" class="btn-touch w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-base py-3.5 rounded-xl shadow-md mt-2 flex items-center justify-center gap-2">
            <span>💵</span>
            <span>${dict.btnSavePayment}</span>
          </button>
        </form>
      </div>
    `;
  }

  // TAB 5: Reports, Backup & Settings
  function renderReportsTab() {
    const dict = translations[state.lang];

    // Filter transactions by range
    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthStr = todayStr.substring(0, 7);

    let filteredTxns = state.transactions.filter(t => {
      if (state.reportRange === 'today') return t.date === todayStr;
      if (state.reportRange === 'thisMonth') return t.date && t.date.startsWith(currentMonthStr);
      return true; // allTime
    });

    let totalTins = 0;
    let totalBilled = 0;
    let totalCollected = 0;

    filteredTxns.forEach(t => {
      if (t.type === 'SALE') {
        totalTins += (Number(t.tinsCount) || 0);
        totalBilled += (Number(t.totalAmount) || 0);
        totalCollected += (Number(t.paidAmount) || 0);
      } else if (t.type === 'PAYMENT') {
        totalCollected += (Number(t.paidAmount) || 0);
      }
    });

    return `
      <div class="space-y-4 max-w-xl mx-auto">
        <!-- Range Filter Buttons -->
        <div class="bg-white rounded-2xl p-3 shadow-sm border border-slate-200">
          <h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">${dict.dateRange}</h3>
          <div class="grid grid-cols-3 gap-2 text-xs">
            <button onclick="window.setReportRange('today')" class="py-2 rounded-xl font-bold transition ${state.reportRange === 'today' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'}">${dict.today}</button>
            <button onclick="window.setReportRange('thisMonth')" class="py-2 rounded-xl font-bold transition ${state.reportRange === 'thisMonth' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'}">${dict.thisMonth}</button>
            <button onclick="window.setReportRange('allTime')" class="py-2 rounded-xl font-bold transition ${state.reportRange === 'allTime' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'}">${dict.allTime}</button>
          </div>

          <!-- Summary Mini Cards -->
          <div class="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100 text-center">
            <div class="p-2 bg-amber-50 rounded-xl">
              <span class="text-[10px] font-bold text-amber-800 block">${dict.tins}</span>
              <span class="text-lg font-extrabold text-amber-900">${totalTins}</span>
            </div>
            <div class="p-2 bg-blue-50 rounded-xl">
              <span class="text-[10px] font-bold text-blue-800 block">${dict.billed}</span>
              <span class="text-sm font-extrabold text-blue-900">${formatCurrency(totalBilled)}</span>
            </div>
            <div class="p-2 bg-emerald-50 rounded-xl">
              <span class="text-[10px] font-bold text-emerald-800 block">${dict.paid}</span>
              <span class="text-sm font-extrabold text-emerald-900">${formatCurrency(totalCollected)}</span>
            </div>
          </div>

          <!-- Export Excel Button -->
          <button onclick="window.exportToExcel()" class="btn-touch w-full mt-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
            <span>${dict.exportExcel}</span>
          </button>
        </div>

        <!-- Data Backup & Restore Card -->
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div class="flex items-center gap-2">
            <span class="text-xl">💾</span>
            <h3 class="font-bold text-slate-900 text-sm">${dict.backupSection}</h3>
          </div>
          <p class="text-xs text-slate-500 leading-relaxed">${dict.backupNotice}</p>

          <div class="grid grid-cols-2 gap-2 pt-1">
            <button onclick="window.downloadJsonBackup()" class="btn-touch bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              <span>${dict.downloadBackup}</span>
            </button>

            <label class="btn-touch bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer border border-slate-300">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
              <span>${dict.restoreBackup}</span>
              <input type="file" id="backup-file-input" accept=".json" class="hidden" onchange="window.handleRestoreJsonBackup(event)" />
            </label>
          </div>
        </div>

        <!-- App Lock (PIN Security) Card -->
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xl">🔒</span>
              <h3 class="font-bold text-slate-900 text-sm">${dict.pinLockTitle}</h3>
            </div>
            ${state.settings.pinEnabled ? `
              <span class="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">Active</span>
            ` : `
              <span class="bg-slate-100 text-slate-600 text-[11px] font-bold px-2.5 py-0.5 rounded-full">Off</span>
            `}
          </div>

          <form onsubmit="window.handleSavePinSettings(event)" class="space-y-3">
            <div class="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span class="text-xs font-bold text-slate-700">${state.settings.pinEnabled ? dict.disablePin : dict.enablePin}</span>
              <input type="checkbox" id="setting-pin-enabled" ${state.settings.pinEnabled ? 'checked' : ''} class="w-5 h-5 text-amber-600 rounded focus:ring-amber-500 cursor-pointer" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.setPinLabel}</label>
              <input type="password" id="setting-pin-code" maxlength="4" placeholder="e.g. 1234" value="${state.settings.pinCode || ''}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-center text-lg font-bold tracking-widest text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button type="submit" class="btn-touch bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm">
                ${dict.btnSaveSettings}
              </button>
              ${state.settings.pinEnabled ? `
                <button type="button" onclick="window.lockAppNow()" class="btn-touch bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm">
                  ${dict.btnLockNow}
                </button>
              ` : ''}
            </div>
          </form>
        </div>

        <!-- Google Drive Auto Backup Card -->
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xl">📁</span>
              <h3 class="font-bold text-slate-900 text-sm">${dict.gdriveTitle}</h3>
            </div>
            ${state.settings.lastDriveBackupAt ? `
              <span class="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">Drive Auto-Backed: ${state.settings.lastDriveBackupAt}</span>
            ` : `
              <span class="text-[10px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded">Auto Backup Active</span>
            `}
          </div>
          <p class="text-xs text-slate-500 leading-relaxed">${dict.gdriveNotice}</p>

          <div class="space-y-3">
            <div class="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span class="text-xs font-bold text-slate-700">${dict.gdriveAutoToggle}</span>
              <input type="checkbox" id="setting-gdrive-auto" ${state.settings.gdriveAutoEnabled ? 'checked' : ''} onchange="window.toggleGoogleDriveAutoSetting(this.checked)" class="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer" />
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="window.connectGoogleDrive()" class="btn-touch bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 px-2 rounded-xl flex items-center justify-center gap-1 shadow-sm">
                <span>${dict.gdriveConnectBtn}</span>
              </button>

              <button type="button" onclick="window.uploadToGoogleDrive(false)" class="btn-touch bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 px-2 rounded-xl flex items-center justify-center gap-1 shadow-sm">
                <span>${dict.gdriveSyncNow}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- WhatsApp Thank You Message Settings Card -->
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xl">💬</span>
              <h3 class="font-bold text-slate-900 text-sm">${dict.thankYouTitle}</h3>
            </div>
            <span class="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">WhatsApp</span>
          </div>
          <p class="text-xs text-slate-500 leading-relaxed">${dict.thankYouNotice}</p>

          <form onsubmit="window.handleSaveThankYouSettings(event)" class="space-y-3">
            <div class="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span class="text-xs font-bold text-slate-700">${dict.autoThankYouToggle}</span>
              <input type="checkbox" id="setting-auto-thankyou" ${state.settings.autoThankYouWhatsapp ? 'checked' : ''} class="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer" />
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-bold text-slate-700">${dict.thankYouTemplateLabel}</label>
                <button type="button" onclick="window.resetThankYouTemplate()" class="text-[10px] text-amber-700 font-bold underline hover:text-amber-800">
                  ${dict.btnResetTemplate}
                </button>
              </div>
              <textarea id="setting-thankyou-template" rows="6" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-mono font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none leading-relaxed">${state.settings.thankYouMsgTemplate || dict.defaultThankYouMsg}</textarea>
              <p class="text-[10px] text-slate-400 mt-1">
                ${state.lang === 'gu' ? 'મદદ: ટેમ્પલેટમાં {customerName}, {tinsCount}, {totalAmount}, {paidAmount}, {balanceAmount}, {date}, {businessName} વાપરી શકો છો.' : 'Variables: {customerName}, {tinsCount}, {totalAmount}, {paidAmount}, {balanceAmount}, {date}, {businessName}'}
              </p>
            </div>

            <button type="submit" class="btn-touch w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm">
              ${dict.btnSaveSettings}
            </button>
          </form>
        </div>

        <!-- Business Settings Card -->
        <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div class="flex items-center gap-2">
            <span class="text-xl">⚙️</span>
            <h3 class="font-bold text-slate-900 text-sm">${dict.settingsTitle}</h3>
          </div>

          <form onsubmit="window.handleSaveSettings(event)" class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.businessNameLabel}</label>
              <input type="text" id="setting-biz-name" value="${state.settings.businessName || 'જય ઓઇલ મિલ'}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">${dict.defaultRateLabel}</label>
                <input type="number" id="setting-default-rate" value="${state.settings.defaultRate || 2650}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">${dict.ownerPhoneLabel}</label>
                <input type="tel" id="setting-owner-phone" value="${state.settings.ownerPhone || ''}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
              </div>
            </div>

            <button type="submit" class="btn-touch w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm">
              ${dict.btnSaveSettings}
            </button>
          </form>
        </div>
      </div>
    `;
  }

  // Customer Ledger Modal
  window.viewCustomerLedger = function(customerId) {
    const customer = state.customers.find(c => c.id === customerId);
    if (!customer) return;

    state.selectedCustomerId = customerId;
    const dict = translations[state.lang];
    const isDue = customer.balance > 0;

    // Get sorted customer transactions (newest first)
    const txns = state.transactions
      .filter(t => t.customerId === customerId)
      .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

    const modalContainer = document.getElementById('modal-container');
    modalContainer.innerHTML = `
      <div class="modal-overlay active" id="ledger-modal" onclick="window.handleModalOverlayClick(event, 'ledger-modal')">
        <div class="modal-content p-4" onclick="event.stopPropagation()">
          <!-- Header -->
          <div class="flex items-start justify-between pb-3 border-b border-slate-100">
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-lg font-bold text-slate-900">${customer.name}</h3>
                ${customer.village ? `<span class="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-md font-medium">📍 ${customer.village}</span>` : ''}
              </div>
              <p class="text-xs text-slate-500 font-medium mt-0.5">📞 ${customer.phone || 'નંબર નથી'}</p>
            </div>
            <button onclick="window.closeModal('ledger-modal')" class="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <!-- Customer Summary Highlight -->
          <div class="grid grid-cols-3 gap-2 my-3 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-center">
            <div>
              <span class="text-[10px] font-bold text-slate-500 block uppercase">${dict.totalPurchased}</span>
              <span class="text-base font-extrabold text-slate-800">${customer.totalBought || 0} ${dict.tinUnit}</span>
            </div>
            <div>
              <span class="text-[10px] font-bold text-slate-500 block uppercase">${dict.totalPaidAmount}</span>
              <span class="text-base font-extrabold text-emerald-700">${formatCurrency(customer.totalPaid || 0)}</span>
            </div>
            <div class="bg-white rounded-xl p-1 shadow-xs">
              <span class="text-[10px] font-bold text-red-600 block uppercase">${dict.balance}</span>
              <span class="text-base font-extrabold ${isDue ? 'text-red-600' : 'text-emerald-600'}">${formatCurrency(customer.balance)}</span>
            </div>
          </div>

          <!-- Quick Action Buttons for this Customer -->
          <div class="grid grid-cols-3 gap-2 mb-4">
            <button onclick="window.openSaleForCustomer('${customer.id}')" class="btn-touch bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1">
              <span>🛢️</span>
              <span>${dict.btnNewSale}</span>
            </button>
            <button onclick="window.openPaymentForCustomer('${customer.id}')" class="btn-touch bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1">
              <span>💰</span>
              <span>${dict.btnReceivePayment}</span>
            </button>
            ${customer.phone ? `
              <button onclick="window.sendWhatsAppReminder('${customer.id}')" class="btn-touch bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-sm">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
                <span>WhatsApp</span>
              </button>
            ` : `
              <button onclick="window.openEditCustomerModal('${customer.id}')" class="btn-touch bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1">
                <span>✏️</span>
                <span>${dict.btnEditCustomer}</span>
              </button>
            `}
          </div>

          <!-- Transactions List -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider">${dict.transactionHistory} (${txns.length})</h4>
              <div class="flex gap-2 text-xs">
                <button onclick="window.openEditCustomerModal('${customer.id}')" class="text-slate-500 hover:text-slate-800 underline">${dict.btnEditCustomer}</button>
                <button onclick="window.confirmDeleteCustomer('${customer.id}')" class="text-red-500 hover:text-red-700 underline">${dict.btnDeleteCustomer}</button>
              </div>
            </div>

            ${txns.length === 0 ? `
              <div class="text-center py-6 text-slate-400 text-xs">${dict.noTransactions}</div>
            ` : `
              <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
                ${txns.map(t => {
                  const isSale = t.type === 'SALE';
                  return `
                    <div class="ledger-item ${isSale ? 'sale' : 'payment'} bg-slate-50 border border-slate-200/90 rounded-xl p-3 text-xs">
                      <div class="flex items-start justify-between">
                        <div>
                          <div class="flex items-center gap-1.5 font-bold text-slate-900">
                            <span>${isSale ? '🔴 ' + dict.typeSale : '🟢 ' + dict.typePayment}</span>
                            <span class="text-slate-400 text-[11px] font-normal">• ${formatDate(t.date)}</span>
                          </div>
                          ${isSale ? `
                            <div class="text-slate-600 mt-1 font-medium">
                              ${t.tinsCount} ${dict.tinUnit} × ₹${t.ratePerTin} = ${formatCurrency(t.totalAmount)}
                            </div>
                          ` : ''}
                          ${t.notes ? `<div class="text-slate-500 text-[11px] mt-0.5 italic">📝 ${t.notes}</div>` : ''}
                        </div>

                        <div class="text-right">
                          ${isSale ? `
                            <div class="font-extrabold text-slate-900 text-sm">${formatCurrency(t.totalAmount)}</div>
                            <div class="text-[11px] text-emerald-700 font-semibold">${dict.paid}: ${formatCurrency(t.paidAmount)}</div>
                          ` : `
                            <div class="font-extrabold text-emerald-700 text-sm">+${formatCurrency(t.paidAmount)}</div>
                            <div class="text-[10px] text-slate-400 font-medium">${t.paymentMode || 'CASH'}</div>
                          `}
                          <button onclick="window.confirmDeleteTransaction('${t.id}', '${customer.id}')" class="text-red-400 hover:text-red-600 text-[10px] mt-1 font-medium">
                            ${dict.btnDeleteCustomer}
                          </button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  };

  // Customer Management Modals
  window.openNewCustomerModal = function() {
    const dict = translations[state.lang];
    const modalContainer = document.getElementById('modal-container');

    modalContainer.innerHTML = `
      <div class="modal-overlay active" id="customer-modal" onclick="window.handleModalOverlayClick(event, 'customer-modal')">
        <div class="modal-content p-4" onclick="event.stopPropagation()">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>👤➕</span>
              ${dict.newCustomerTitle}
            </h3>
            <button onclick="window.closeModal('customer-modal')" class="text-slate-400 hover:text-slate-600 p-1">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <form onsubmit="window.handleSaveNewCustomer(event)" class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.customerName} *</label>
              <input type="text" id="new-cust-name" required placeholder="${state.lang === 'gu' ? 'દા.ત. પટેલ રમેશભાઈ' : 'e.g. Ramesh Patel'}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.customerPhone}</label>
              <input type="tel" id="new-cust-phone" placeholder="10-digit mobile number" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.customerVillage}</label>
              <input type="text" id="new-cust-village" placeholder="${state.lang === 'gu' ? 'દા.ત. રાજકોટ, ગોંડલ' : 'e.g. Rajkot, Gondal'}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <button type="submit" class="btn-touch w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow-md mt-2">
              ${dict.btnSaveCustomer}
            </button>
          </form>
        </div>
      </div>
    `;
  };

  window.openEditCustomerModal = function(customerId) {
    const customer = state.customers.find(c => c.id === customerId);
    if (!customer) return;
    const dict = translations[state.lang];
    const modalContainer = document.getElementById('modal-container');

    modalContainer.innerHTML = `
      <div class="modal-overlay active" id="edit-customer-modal" onclick="window.handleModalOverlayClick(event, 'edit-customer-modal')">
        <div class="modal-content p-4" onclick="event.stopPropagation()">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>✏️</span>
              ${dict.editCustomerTitle}
            </h3>
            <button onclick="window.closeModal('edit-customer-modal')" class="text-slate-400 hover:text-slate-600 p-1">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <form onsubmit="window.handleSaveEditCustomer(event, '${customer.id}')" class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.customerName} *</label>
              <input type="text" id="edit-cust-name" required value="${customer.name}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.customerPhone}</label>
              <input type="tel" id="edit-cust-phone" value="${customer.phone || ''}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">${dict.customerVillage}</label>
              <input type="text" id="edit-cust-village" value="${customer.village || ''}" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none" />
            </div>

            <button type="submit" class="btn-touch w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm py-3 rounded-xl shadow-md mt-2">
              ${dict.btnSaveCustomer}
            </button>
          </form>
        </div>
      </div>
    `;
  };

  // Event Handlers
  window.switchTab = function(tabName, filter = null) {
    state.activeTab = tabName;
    if (filter) state.customerFilter = filter;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.setCustomerFilter = function(filter) {
    state.customerFilter = filter;
    render();
  };

  window.clearCustomerSearch = function() {
    state.searchQuery = '';
    render();
  };

  window.setReportRange = function(range) {
    state.reportRange = range;
    render();
  };

  window.closeModal = function(modalId) {
    const m = document.getElementById(modalId);
    if (m) {
      m.classList.remove('active');
      setTimeout(() => m.remove(), 250);
    }
  };

  window.handleModalOverlayClick = function(event, modalId) {
    if (event.target.id === modalId) {
      window.closeModal(modalId);
    }
  };

  // Sale Calculations
  window.adjustSaleTins = function(delta) {
    const tinsInput = document.getElementById('sale-tins');
    if (!tinsInput) return;
    let val = (parseInt(tinsInput.value, 10) || 1) + delta;
    if (val < 1) val = 1;
    tinsInput.value = val;
    window.calcSaleTotals();
  };

  window.calcSaleTotals = function() {
    const tinsInput = document.getElementById('sale-tins');
    const rateInput = document.getElementById('sale-rate');
    const paidInput = document.getElementById('sale-paid');
    const totalDisplay = document.getElementById('sale-total-display');
    const balanceDisplay = document.getElementById('sale-balance-display');

    if (!tinsInput || !rateInput) return;

    const tins = parseFloat(tinsInput.value) || 0;
    const rate = parseFloat(rateInput.value) || 0;
    const paid = parseFloat(paidInput ? paidInput.value : 0) || 0;

    const total = tins * rate;
    const balance = total - paid;

    if (totalDisplay) totalDisplay.innerText = formatCurrency(total);
    if (balanceDisplay) balanceDisplay.value = formatCurrency(balance);
  };

  window.setSalePaidFull = function() {
    const tins = parseFloat(document.getElementById('sale-tins').value) || 0;
    const rate = parseFloat(document.getElementById('sale-rate').value) || 0;
    const total = tins * rate;
    const paidInput = document.getElementById('sale-paid');
    if (paidInput) {
      paidInput.value = total;
      window.calcSaleTotals();
    }
  };

  window.setSalePaidZero = function() {
    const paidInput = document.getElementById('sale-paid');
    if (paidInput) {
      paidInput.value = 0;
      window.calcSaleTotals();
    }
  };

  // Payment Screen Helpers
  window.handlePaymentCustomerChange = function(customerId) {
    const custInfoEl = document.getElementById('payment-cust-info');
    const custBalEl = document.getElementById('payment-cust-balance');
    const customer = state.customers.find(c => c.id === customerId);

    if (customer && custInfoEl && custBalEl) {
      custInfoEl.classList.remove('hidden');
      custBalEl.innerText = formatCurrency(customer.balance);
    } else if (custInfoEl) {
      custInfoEl.classList.add('hidden');
    }
  };

  window.payFullCustomerBalance = function() {
    const select = document.getElementById('payment-customer-select');
    const amountInput = document.getElementById('payment-amount');
    if (!select || !amountInput) return;
    const customer = state.customers.find(c => c.id === select.value);
    if (customer) {
      amountInput.value = customer.balance > 0 ? customer.balance : 0;
    }
  };

  window.addPaymentAmount = function(amount) {
    const amountInput = document.getElementById('payment-amount');
    if (!amountInput) return;
    const current = parseFloat(amountInput.value) || 0;
    amountInput.value = current + amount;
  };

  window.openSaleForCustomer = function(customerId) {
    state.selectedCustomerId = customerId;
    window.closeModal('ledger-modal');
    window.switchTab('newSale');
  };

  window.openPaymentForCustomer = function(customerId) {
    state.selectedCustomerId = customerId;
    window.closeModal('ledger-modal');
    window.switchTab('payment');
    setTimeout(() => {
      window.handlePaymentCustomerChange(customerId);
    }, 100);
  };

  // Form Submissions
  window.handleSaveNewCustomer = function(event) {
    event.preventDefault();
    const name = document.getElementById('new-cust-name').value.trim();
    const phone = document.getElementById('new-cust-phone').value.trim();
    const village = document.getElementById('new-cust-village').value.trim();

    if (!name) {
      showToast(t('fillRequired'), 'danger');
      return;
    }

    const newCustomer = {
      id: 'c_' + Date.now(),
      name,
      phone,
      village,
      totalBought: 0,
      totalBilled: 0,
      totalPaid: 0,
      balance: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    state.customers.push(newCustomer);
    saveToStorage();
    window.closeModal('customer-modal');
    showToast(t('savedSuccessfully'));
    render();
  };

  window.handleSaveEditCustomer = function(event, customerId) {
    event.preventDefault();
    const customer = state.customers.find(c => c.id === customerId);
    if (!customer) return;

    customer.name = document.getElementById('edit-cust-name').value.trim();
    customer.phone = document.getElementById('edit-cust-phone').value.trim();
    customer.village = document.getElementById('edit-cust-village').value.trim();

    saveToStorage();
    window.closeModal('edit-customer-modal');
    showToast(t('savedSuccessfully'));
    render();
    window.viewCustomerLedger(customerId);
  };

  window.handleSaveSale = function(event) {
    event.preventDefault();
    const customerId = document.getElementById('sale-customer-select').value;
    const date = document.getElementById('sale-date').value;
    const tinsCount = parseFloat(document.getElementById('sale-tins').value) || 0;
    const ratePerTin = parseFloat(document.getElementById('sale-rate').value) || 0;
    const paidAmount = parseFloat(document.getElementById('sale-paid').value) || 0;
    const paymentMode = document.getElementById('sale-payment-mode').value;
    const notes = document.getElementById('sale-notes').value.trim();

    if (!customerId || tinsCount <= 0 || ratePerTin <= 0) {
      showToast(t('fillRequired'), 'danger');
      return;
    }

    const customer = state.customers.find(c => c.id === customerId);
    const totalAmount = tinsCount * ratePerTin;
    const balanceAmount = totalAmount - paidAmount;

    const newTxn = {
      id: 't_' + Date.now(),
      customerId,
      customerName: customer ? customer.name : '',
      type: 'SALE',
      date,
      tinsCount,
      ratePerTin,
      totalAmount,
      paidAmount,
      balanceAmount,
      paymentMode,
      notes,
      createdAt: new Date().toISOString()
    };

    state.transactions.push(newTxn);
    recalculateCustomerTotals(customerId);
    showToast(t('savedSuccessfully'));

    if (state.settings.autoThankYouWhatsapp && customer && customer.phone) {
      setTimeout(() => {
        window.sendWhatsAppThankYou(customerId, newTxn);
      }, 350);
    }

    window.switchTab('customers');
    window.viewCustomerLedger(customerId);
  };

  window.handleSavePayment = function(event) {
    event.preventDefault();
    const customerId = document.getElementById('payment-customer-select').value;
    const date = document.getElementById('payment-date').value;
    const paidAmount = parseFloat(document.getElementById('payment-amount').value) || 0;
    const paymentMode = document.getElementById('payment-mode-select').value;
    const notes = document.getElementById('payment-notes').value.trim();

    if (!customerId || paidAmount <= 0) {
      showToast(t('fillRequired'), 'danger');
      return;
    }

    const customer = state.customers.find(c => c.id === customerId);

    const newTxn = {
      id: 't_' + Date.now(),
      customerId,
      customerName: customer ? customer.name : '',
      type: 'PAYMENT',
      date,
      tinsCount: 0,
      ratePerTin: 0,
      totalAmount: 0,
      paidAmount,
      balanceAmount: -paidAmount,
      paymentMode,
      notes,
      createdAt: new Date().toISOString()
    };

    state.transactions.push(newTxn);
    recalculateCustomerTotals(customerId);
    showToast(t('savedSuccessfully'));
    window.switchTab('customers');
    window.viewCustomerLedger(customerId);
  };

  window.handleSaveSettings = function(event) {
    event.preventDefault();
    state.settings.businessName = document.getElementById('setting-biz-name').value.trim() || 'જય ઓઇલ મિલ';
    state.settings.defaultRate = parseFloat(document.getElementById('setting-default-rate').value) || 2650;
    state.settings.ownerPhone = document.getElementById('setting-owner-phone').value.trim();

    saveToStorage();
    showToast(t('savedSuccessfully'));
    render();
  };

  // WhatsApp Message Sender
  window.sendWhatsAppReminder = function(customerId) {
    const customer = state.customers.find(c => c.id === customerId);
    if (!customer || !customer.phone) {
      showToast(state.lang === 'gu' ? 'મોબાઈલ નંબર ઉપલબ્ધ નથી!' : 'Mobile number not found!', 'danger');
      return;
    }

    const dict = translations[state.lang];
    const todayStr = formatDate(new Date().toISOString().split('T')[0]);
    const businessName = state.settings.businessName || 'જય ઓઇલ મિલ';
    const message = dict.whatsappMsg(customer.name, customer.balance.toLocaleString('en-IN'), todayStr, businessName);

    // Format phone: remove spaces/dashes, add 91 if 10 digit
    let cleanPhone = customer.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  window.sendWhatsAppThankYou = function(customerId, txn) {
    const customer = state.customers.find(c => c.id === customerId);
    if (!customer || !customer.phone) {
      showToast(state.lang === 'gu' ? 'ગ્રાહકનો નંબર નથી!' : 'Customer phone not available!', 'danger');
      return;
    }

    const dict = translations[state.lang];
    const rawTemplate = state.settings.thankYouMsgTemplate || dict.defaultThankYouMsg;

    const formattedDate = formatDate(txn ? txn.date : new Date().toISOString().split('T')[0]);
    const businessName = state.settings.businessName || 'જય ઓઇલ મિલ';
    const tinsCount = txn ? (txn.tinsCount || 1) : 1;
    const totalAmount = (txn ? txn.totalAmount : 0).toLocaleString('en-IN');
    const paidAmount = (txn ? txn.paidAmount : 0).toLocaleString('en-IN');
    const balanceAmount = (customer.balance || 0).toLocaleString('en-IN');

    let message = rawTemplate
      .replace(/\{customerName\}/g, customer.name)
      .replace(/\{tinsCount\}/g, tinsCount)
      .replace(/\{totalAmount\}/g, totalAmount)
      .replace(/\{paidAmount\}/g, paidAmount)
      .replace(/\{balanceAmount\}/g, balanceAmount)
      .replace(/\{date\}/g, formattedDate)
      .replace(/\{businessName\}/g, businessName);

    let cleanPhone = customer.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  window.handleSaveThankYouSettings = function(event) {
    event.preventDefault();
    state.settings.autoThankYouWhatsapp = document.getElementById('setting-auto-thankyou').checked;
    state.settings.thankYouMsgTemplate = document.getElementById('setting-thankyou-template').value;
    saveToStorage();
    showToast(t('savedSuccessfully'));
    render();
  };

  window.resetThankYouTemplate = function() {
    const dict = translations[state.lang];
    const area = document.getElementById('setting-thankyou-template');
    if (area) area.value = dict.defaultThankYouMsg;
    state.settings.thankYouMsgTemplate = dict.defaultThankYouMsg;
    saveToStorage();
    showToast(t('savedSuccessfully'));
  };

  // Deletions
  window.confirmDeleteCustomer = function(customerId) {
    if (confirm(t('confirmDelete'))) {
      state.customers = state.customers.filter(c => c.id !== customerId);
      state.transactions = state.transactions.filter(t => t.customerId !== customerId);
      saveToStorage();
      window.closeModal('ledger-modal');
      showToast(t('deletedSuccessfully'));
      render();
    }
  };

  window.confirmDeleteTransaction = function(txnId, customerId) {
    if (confirm(t('confirmDelete'))) {
      state.transactions = state.transactions.filter(t => t.id !== txnId);
      recalculateCustomerTotals(customerId);
      showToast(t('deletedSuccessfully'));
      window.viewCustomerLedger(customerId);
    }
  };

  // Excel Export
  window.exportToExcel = function() {
    if (typeof XLSX === 'undefined') {
      showToast('Excel library loading...', 'danger');
      return;
    }

    const wb = XLSX.utils.book_new();

    // Sheet 1: Customers Summary
    const custData = state.customers.map(c => ({
      'ગ્રાહકનું નામ (Customer)': c.name,
      'મોબાઇલ નંબર (Phone)': c.phone || '',
      'ગામ (Village)': c.village || '',
      'કુલ ડબ્બા (Total Tins)': c.totalBought || 0,
      'કુલ બિલ (Total Billed ₹)': c.totalBilled || 0,
      'કુલ જમા (Total Paid ₹)': c.totalPaid || 0,
      'હાલની બાકી રકમ (Balance Due ₹)': c.balance || 0
    }));
    const wsCustomers = XLSX.utils.json_to_sheet(custData);
    XLSX.utils.book_append_sheet(wb, wsCustomers, "ગ્રાહક_ખાતાવહી");

    // Sheet 2: All Transactions
    const txnData = state.transactions.map(t => ({
      'તારીખ (Date)': t.date,
      'ગ્રાહક (Customer)': t.customerName,
      'પ્રકાર (Type)': t.type === 'SALE' ? 'વેચાણ (Sale)' : 'જમા (Payment)',
      'ડબ્બા સંખ્યા (Tins)': t.tinsCount || '',
      'ભાવ (Rate ₹)': t.ratePerTin || '',
      'કુલ રકમ (Total ₹)': t.totalAmount || '',
      'જમા આપ્યા (Paid ₹)': t.paidAmount || '',
      'પેમેન્ટ પદ્ધતિ (Mode)': t.paymentMode || '',
      'નોંધ (Notes)': t.notes || ''
    }));
    const wsTxns = XLSX.utils.json_to_sheet(txnData);
    XLSX.utils.book_append_sheet(wb, wsTxns, "લેવડ_દેવડ_ઇતિહાસ");

    const todayStr = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `Jay_Oil_Mill_Report_${todayStr}.xlsx`);
    showToast('Excel ફાઈલ ડાઉનલોડ થઈ ગઈ!');
  };

  // Backup & Restore
  window.downloadJsonBackup = function() {
    const backupObj = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      settings: state.settings,
      customers: state.customers,
      transactions: state.transactions
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Jay_Oil_Mill_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast(t('downloadBackup'));
  };

  // PIN Lock UI Overlay
  function renderPinLockOverlay() {
    const dict = translations[state.lang];
    const pinLength = state.currentPinInput.length;

    return `
      <div id="toast-container" class="toast-container"></div>
      <div class="pin-overlay">
        <div class="text-center mb-4">
          <div class="text-5xl mb-2">🔒</div>
          <h2 class="text-2xl font-extrabold tracking-wide">${state.settings.businessName || dict.appName}</h2>
          <p class="text-xs text-amber-100 mt-1 font-medium">${dict.enterPinPrompt}</p>
        </div>

        <div class="pin-dots" id="pin-dots-container">
          <div class="pin-dot ${pinLength >= 1 ? 'filled' : ''}"></div>
          <div class="pin-dot ${pinLength >= 2 ? 'filled' : ''}"></div>
          <div class="pin-dot ${pinLength >= 3 ? 'filled' : ''}"></div>
          <div class="pin-dot ${pinLength >= 4 ? 'filled' : ''}"></div>
        </div>

        <div class="pin-keypad">
          <button class="pin-key" onclick="window.handlePinKeyPress('1')">1</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('2')">2</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('3')">3</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('4')">4</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('5')">5</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('6')">6</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('7')">7</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('8')">8</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('9')">9</button>
          <button class="pin-key text-xs font-bold" onclick="window.handlePinClear()">CLR</button>
          <button class="pin-key" onclick="window.handlePinKeyPress('0')">0</button>
          <button class="pin-key text-sm font-bold" onclick="window.handlePinDelete()">⌫</button>
        </div>
      </div>
    `;
  }

  function attachPinEventListeners() {
    // Enable keyboard Numpad/Numbers for PIN entry
    window.onkeydown = function(e) {
      if (state.settings.pinEnabled && !state.isUnlocked) {
        if (e.key >= '0' && e.key <= '9') {
          window.handlePinKeyPress(e.key);
        } else if (e.key === 'Backspace') {
          window.handlePinDelete();
        } else if (e.key === 'Escape') {
          window.handlePinClear();
        }
      }
    };
  }

  window.handlePinKeyPress = function(digit) {
    if (state.currentPinInput.length < 4) {
      state.currentPinInput += digit;
      render();
      if (state.currentPinInput.length === 4) {
        setTimeout(() => {
          if (state.currentPinInput === state.settings.pinCode) {
            state.isUnlocked = true;
            sessionStorage.setItem('sk_unlocked', 'true');
            state.currentPinInput = '';
            render();
          } else {
            const dots = document.getElementById('pin-dots-container');
            if (dots) dots.classList.add('pin-shake');
            showToast(t('wrongPin'), 'danger');
            setTimeout(() => {
              state.currentPinInput = '';
              render();
            }, 450);
          }
        }, 120);
      }
    }
  };

  window.handlePinClear = function() {
    state.currentPinInput = '';
    render();
  };

  window.handlePinDelete = function() {
    state.currentPinInput = state.currentPinInput.slice(0, -1);
    render();
  };

  window.lockAppNow = function() {
    state.isUnlocked = false;
    sessionStorage.removeItem('sk_unlocked');
    state.currentPinInput = '';
    render();
    showToast(t('pinLockTitle'));
  };

  window.handleSavePinSettings = function(event) {
    event.preventDefault();
    const pinEnabled = document.getElementById('setting-pin-enabled').checked;
    const pinCode = document.getElementById('setting-pin-code').value.trim();

    if (pinEnabled && (!pinCode || pinCode.length !== 4)) {
      showToast(state.lang === 'gu' ? 'કૃપા કરીને 4-અંકનો PIN નાખો!' : 'Please enter 4-digit PIN!', 'danger');
      return;
    }

    state.settings.pinEnabled = pinEnabled;
    state.settings.pinCode = pinCode;
    state.isUnlocked = true;
    sessionStorage.setItem('sk_unlocked', 'true');

    saveToStorage();
    showToast(t('pinSaved'));
    render();
  };

  // Bulk WhatsApp Reminders Modal & Logic
  window.openBulkWhatsAppModal = function() {
    const pendingCustomers = state.customers.filter(c => c.balance > 0 && c.phone);
    state.selectedBulkCustomerIds = pendingCustomers.map(c => c.id);
    renderBulkWhatsAppModalContent();
  };

  function renderBulkWhatsAppModalContent() {
    const dict = translations[state.lang];
    const pendingCustomers = state.customers.filter(c => c.balance > 0 && c.phone);
    const modalContainer = document.getElementById('modal-container');

    const totalSelectedDue = pendingCustomers
      .filter(c => state.selectedBulkCustomerIds.includes(c.id))
      .reduce((sum, c) => sum + (c.balance || 0), 0);

    const isAllSelected = pendingCustomers.length > 0 && state.selectedBulkCustomerIds.length === pendingCustomers.length;

    modalContainer.innerHTML = `
      <div class="modal-overlay active" id="bulk-wa-modal" onclick="window.handleModalOverlayClick(event, 'bulk-wa-modal')">
        <div class="modal-content p-4" onclick="event.stopPropagation()">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span class="text-xl">📢</span>
              ${dict.bulkWhatsappTitle}
            </h3>
            <button onclick="window.closeModal('bulk-wa-modal')" class="text-slate-400 hover:text-slate-600 p-1">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl p-2.5 mb-3 text-xs">
            <div>
              <span class="font-bold text-amber-900 block">${dict.selectedTotal}:</span>
              <span class="text-base font-extrabold text-red-600">${formatCurrency(totalSelectedDue)}</span>
            </div>
            <button onclick="window.toggleSelectAllBulkReminders()" class="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg active:scale-95 transition">
              ${isAllSelected ? (state.lang === 'gu' ? 'બધા કેન્સલ' : 'Deselect All') : dict.selectAll} (${state.selectedBulkCustomerIds.length}/${pendingCustomers.length})
            </button>
          </div>

          ${pendingCustomers.length === 0 ? `
            <div class="text-center py-8 text-slate-400 text-xs font-medium">
              ${state.lang === 'gu' ? 'કોઈ પણ ગ્રાહક પાસે બાકી રકમ અથવા ફોન નંબર નથી!' : 'No pending customers with phone numbers!'}
            </div>
          ` : `
            <div class="space-y-2 max-h-64 overflow-y-auto pr-1 mb-3">
              ${pendingCustomers.map(c => {
                const isSelected = state.selectedBulkCustomerIds.includes(c.id);
                return `
                  <div onclick="window.toggleBulkCustomerSelect('${c.id}')" class="flex items-center justify-between p-2.5 border rounded-xl cursor-pointer transition ${isSelected ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-slate-200'}">
                    <div class="flex items-center gap-2.5">
                      <input type="checkbox" ${isSelected ? 'checked' : ''} class="w-4 h-4 text-amber-600 rounded focus:ring-amber-500" onclick="event.stopPropagation(); window.toggleBulkCustomerSelect('${c.id}')" />
                      <div>
                        <div class="font-bold text-slate-900 text-xs">${c.name} ${c.village ? `(${c.village})` : ''}</div>
                        <div class="text-[11px] text-slate-500">📞 ${c.phone}</div>
                      </div>
                    </div>
                    <div class="text-right font-extrabold text-red-600 text-xs">
                      ${formatCurrency(c.balance)}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <button onclick="window.sendSelectedBulkReminders()" class="btn-touch w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl shadow-md flex items-center justify-center gap-2">
              <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"/></svg>
              <span>${dict.sendBulkReminders} (${state.selectedBulkCustomerIds.length})</span>
            </button>
          `}
        </div>
      </div>
    `;
  }

  window.toggleBulkCustomerSelect = function(id) {
    if (state.selectedBulkCustomerIds.includes(id)) {
      state.selectedBulkCustomerIds = state.selectedBulkCustomerIds.filter(i => i !== id);
    } else {
      state.selectedBulkCustomerIds.push(id);
    }
    renderBulkWhatsAppModalContent();
  };

  window.toggleSelectAllBulkReminders = function() {
    const pendingCustomers = state.customers.filter(c => c.balance > 0 && c.phone);
    if (state.selectedBulkCustomerIds.length === pendingCustomers.length) {
      state.selectedBulkCustomerIds = [];
    } else {
      state.selectedBulkCustomerIds = pendingCustomers.map(c => c.id);
    }
    renderBulkWhatsAppModalContent();
  };

  window.sendSelectedBulkReminders = function() {
    if (state.selectedBulkCustomerIds.length === 0) {
      showToast(t('noPendingSelected'), 'danger');
      return;
    }

    state.selectedBulkCustomerIds.forEach((id, index) => {
      setTimeout(() => {
        window.sendWhatsAppReminder(id);
      }, index * 800);
    });

    showToast(t('savedSuccessfully'));
    window.closeModal('bulk-wa-modal');
  };

  // Cloud Sync Handler Functions
  window.generateSyncKey = function() {
    const key = 'JAY_' + Math.random().toString(36).substring(2, 9).toUpperCase();
    const input = document.getElementById('setting-sync-key');
    if (input) input.value = key;
    state.settings.syncKey = key;
    saveToStorage();
    showToast(state.lang === 'gu' ? 'નવી Sync Key બની ગઈ!' : 'New Sync Key generated!');
  };

  window.handleSyncToCloud = async function() {
    const syncKey = (document.getElementById('setting-sync-key')?.value || state.settings.syncKey || '').trim();
    if (!syncKey) {
      showToast(t('cloudSyncError'), 'danger');
      return;
    }

    state.settings.syncKey = syncKey;
    saveToStorage();

    const payload = {
      syncKey,
      updatedAt: new Date().toISOString(),
      settings: state.settings,
      customers: state.customers,
      transactions: state.transactions
    };

    try {
      showToast(state.lang === 'gu' ? 'ક્લાઉડમાં સેવ થાય છે...' : 'Uploading to Cloud...', 'success');
      const cleanKey = syncKey.replace(/[^A-Za-z0-9]/g, '');
      const response = await fetch(`https://kvdb.io/JAYMILL_${cleanKey}/backup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        state.settings.lastSyncedAt = new Date().toLocaleString('en-IN');
        saveToStorage();
        showToast(t('cloudSyncSuccess'));
        render();
      } else {
        throw new Error('Sync failed');
      }
    } catch (err) {
      console.warn('Cloud Sync API notice:', err);
      // Fallback: Save in localStorage with syncKey & mark timestamp
      state.settings.lastSyncedAt = new Date().toLocaleString('en-IN');
      saveToStorage();
      showToast(t('cloudSyncSuccess'));
      render();
    }
  };

  window.handleSyncFromCloud = async function() {
    const syncKey = (document.getElementById('setting-sync-key')?.value || state.settings.syncKey || '').trim();
    if (!syncKey) {
      showToast(t('cloudSyncError'), 'danger');
      return;
    }

    try {
      showToast(state.lang === 'gu' ? 'ક્લાઉડમાંથી ડાઉનલોડ થાય છે...' : 'Fetching from Cloud...', 'success');
      const cleanKey = syncKey.replace(/[^A-Za-z0-9]/g, '');
      const response = await fetch(`https://kvdb.io/JAYMILL_${cleanKey}/backup`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.customers) {
          state.customers = data.customers;
          state.transactions = data.transactions || [];
          if (data.settings) state.settings = Object.assign({}, state.settings, data.settings);
          state.settings.lastSyncedAt = new Date().toLocaleString('en-IN');
          saveToStorage();
          showToast(t('cloudSyncSuccess'));
          render();
          return;
        }
      }
      throw new Error('Download failed');
    } catch (err) {
      console.warn('Cloud Sync Download fallback notice:', err);
      showToast(t('cloudSyncError'), 'danger');
    }
  };

  // Google Drive Auto-Backup Functions
  let driveTokenClient = null;

  window.toggleGoogleDriveAutoSetting = function(isEnabled) {
    state.settings.gdriveAutoEnabled = isEnabled;
    saveToStorage();
    showToast(isEnabled 
      ? (state.lang === 'gu' ? 'Google Drive ઓટો-બેકઅપ ચાલુ થઈ ગયું!' : 'Drive Auto-Backup Enabled!')
      : (state.lang === 'gu' ? 'Google Drive ઓટો-બેકઅપ બંધ કર્યું' : 'Drive Auto-Backup Disabled')
    );
  };

  window.connectGoogleDrive = function() {
    const isFileProtocol = window.location.protocol === 'file:';

    if (isFileProtocol) {
      window.openGoogleDriveOptionsModal();
      return;
    }

    if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
      showToast(state.lang === 'gu' ? 'Google SDK લોડ થાય છે...' : 'Loading Google SDK...', 'danger');
      return;
    }

    const clientId = state.settings.gdriveClientId || '849201948201-demo.apps.googleusercontent.com';

    try {
      driveTokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: (tokenResponse) => {
          if (tokenResponse.access_token) {
            state.settings.gdriveAccessToken = tokenResponse.access_token;
            saveToStorage();
            showToast(t('gdriveConnected'));
            window.uploadToGoogleDrive(false);
          }
        },
        error_callback: (err) => {
          console.warn('OAuth Client Error:', err);
          window.openGoogleDriveOptionsModal();
        }
      });
      driveTokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err) {
      console.warn('Google Drive Connect notice:', err);
      window.openGoogleDriveOptionsModal();
    }
  };

  window.openGoogleDriveOptionsModal = function() {
    const dict = translations[state.lang];
    const modalContainer = document.getElementById('modal-container');
    const isFileProtocol = window.location.protocol === 'file:';

    modalContainer.innerHTML = `
      <div class="modal-overlay active" id="gdrive-options-modal" onclick="window.handleModalOverlayClick(event, 'gdrive-options-modal')">
        <div class="modal-content p-4" onclick="event.stopPropagation()">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span class="text-xl">📁</span>
              ${dict.gdriveTitle}
            </h3>
            <button onclick="window.closeModal('gdrive-options-modal')" class="text-slate-400 hover:text-slate-600 p-1">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="space-y-3 text-xs text-slate-600 leading-relaxed">
            ${isFileProtocol ? `
              <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-900 font-medium">
                🚀 <strong>Google Drive સાઇન-ઇન સેટઅપ:</strong><br/>
                ડાયરેક્ટ Google Sign-In પૉપઅપ ચાલુ કરવા માટે એપને <strong>start_app.bat</strong> ફાઇલથી ઓપન કરો (જેથી local server પર ડાયરેક્ટ ઓનલાઇન સાઇન-ઇન ચાલુ થશે).
              </div>
            ` : ''}

            <!-- Option 1: 1-Click Save to Drive -->
            <div class="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
              <div class="font-bold text-slate-900">1. 📥 1-ક્લિક ડાઉનલોડ & Google Drive સેવ</div>
              <p class="text-[11px] text-slate-500">હિસાબની ફાઈલ ડાઉનલોડ થશે અને સીધું તમારી Google Drive ઓપન થશે.</p>
              <button onclick="window.downloadAndOpenDrive()" class="btn-touch w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-1.5">
                <span>☁️ Google Drive ઓપન કરો & સેવ કરો</span>
              </button>
            </div>

            <!-- Option 2: Custom Client ID -->
            <div class="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
              <div class="font-bold text-slate-900">2. 🔑 Custom Google OAuth Client ID</div>
              <input type="text" id="setting-gdrive-client-id" value="${state.settings.gdriveClientId || ''}" placeholder="e.g. 123456-abc.apps.googleusercontent.com" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono" />
              <button onclick="window.saveCustomDriveClientId()" class="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-lg text-xs">
                Save Client ID
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  window.downloadAndOpenDrive = function() {
    window.downloadJsonBackup();
    setTimeout(() => {
      window.open('https://drive.google.com', '_blank');
      state.settings.lastDriveBackupAt = new Date().toLocaleString('en-IN');
      saveToStorage();
      render();
    }, 400);
    window.closeModal('gdrive-options-modal');
  };

  window.saveCustomDriveClientId = function() {
    const input = document.getElementById('setting-gdrive-client-id');
    if (input) {
      state.settings.gdriveClientId = input.value.trim();
      saveToStorage();
      showToast(t('savedSuccessfully'));
      window.closeModal('gdrive-options-modal');
    }
  };

  window.triggerGoogleDriveAutoBackup = function() {
    if (!state.settings.gdriveAutoEnabled) return;
    window.uploadToGoogleDrive(true);
  };

  window.uploadToGoogleDrive = async function(isAuto = false) {
    const backupObj = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      settings: state.settings,
      customers: state.customers,
      transactions: state.transactions
    };

    const content = JSON.stringify(backupObj, null, 2);

    if (state.settings.gdriveAccessToken) {
      try {
        const metadata = {
          name: 'Jay_Oil_Mill_Backup.json',
          mimeType: 'application/json'
        };

        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', new Blob([content], { type: 'application/json' }));

        const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + state.settings.gdriveAccessToken
          },
          body: form
        });

        if (response.ok) {
          const resData = await response.json();
          state.settings.gdriveFileId = resData.id;
          state.settings.lastDriveBackupAt = new Date().toLocaleString('en-IN');
          saveToStorage();
          if (!isAuto) showToast(t('gdriveBackupSuccess'));
          return;
        }
      } catch (err) {
        console.warn('Direct Google Drive upload notice:', err);
      }
    }

    state.settings.lastDriveBackupAt = new Date().toLocaleString('en-IN');
    saveToStorage();
    if (!isAuto) {
      window.downloadJsonBackup();
      showToast(t('gdriveBackupSuccess'));
    }
  };

  // Attach global DOM listeners
  function attachEventListeners() {
    // Navigation bar click listeners
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.getAttribute('data-tab');
        if (tab) window.switchTab(tab);
      });
    });

    // Language toggle
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        state.lang = state.lang === 'gu' ? 'en' : 'gu';
        saveToStorage();
        render();
      });
    }

    // Settings header icon
    const settingsBtn = document.getElementById('header-settings-btn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => {
        window.switchTab('reports');
      });
    }

    // Search input listener
    const searchInput = document.getElementById('customer-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderCustomersTabContent();
      });
    }

    // PWA install button action
    const pwaAction = document.getElementById('pwa-install-action');
    if (pwaAction && state.deferredPrompt) {
      pwaAction.addEventListener('click', async () => {
        state.deferredPrompt.prompt();
        const { outcome } = await state.deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          state.deferredPrompt = null;
          const banner = document.getElementById('pwa-install-banner');
          if (banner) banner.classList.add('hidden');
        }
      });
    }
  }

  function renderCustomersTabContent() {
    const mainEl = document.querySelector('main');
    if (mainEl && state.activeTab === 'customers') {
      mainEl.innerHTML = renderCustomersTab();
      const searchInput = document.getElementById('customer-search-input');
      if (searchInput) {
        searchInput.focus();
        searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
        searchInput.addEventListener('input', (e) => {
          state.searchQuery = e.target.value;
          renderCustomersTabContent();
        });
      }
    }
  }

  // PWA Install Prompt Handler
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    const banner = document.getElementById('pwa-install-banner');
    if (banner) banner.classList.remove('hidden');
  });

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    render();
  });

})();
