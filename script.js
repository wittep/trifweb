// --- State Management ---
const STORAGE_KEY = 'marketplace_products_v2';
let products = [];

// Dummy data to seed if storage is empty
const dummyData = [
    {
        id: 1,
        title: "Sony WH-1000XM4 Noise Canceling",
        price: 3500000,
        category: "Elektronik",
        image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=500&q=80",
        time: "2 hours ago"
    },
    {
        id: 2,
        title: "Vintage Denim Jacket",
        price: 450000,
        category: "Fesyen",
        image: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=500&q=80",
        time: "5 hours ago"
    },
    {
        id: 3,
        title: "Monstera Deliciosa Plant",
        price: 150000,
        category: "Rumah & Tangga",
        image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=500&q=80",
        time: "1 day ago"
    }
];

// --- DOM Elements ---
const productGrid = document.getElementById('productGrid');
const emptyState = document.getElementById('emptyState');
const modal = document.getElementById('sellModal');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalBackdrop = document.getElementById('modalBackdrop');
const addProductForm = document.getElementById('addProductForm');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const productDetailContainer = document.getElementById('productDetailContainer');

// --- Functions ---

// 1. Load Data
function loadProducts() {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
        products = JSON.parse(storedData);
    } else {
        // Seed with dummy data for first-time experience
        products = dummyData;
        saveProducts();
    }
    if (productGrid) {
        renderGrid();
    }
}

// 2. Save Data
function saveProducts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// 3. Render Grid
function renderGrid() {
    if (!productGrid) return;

    productGrid.innerHTML = '';

    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const selectedCategory = categoryFilter ? categoryFilter.value : '';

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.title.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === '' || product.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    if (filteredProducts.length === 0) {
        productGrid.classList.add('hidden');
        emptyState.classList.remove('hidden');
        emptyState.classList.add('flex');
        return;
    }

    productGrid.classList.remove('hidden');
    emptyState.classList.add('hidden');
    emptyState.classList.remove('flex');

    // Render newest first
    [...filteredProducts].reverse().forEach(product => {
        const card = document.createElement('div');
        card.className = 'bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden border border-gray-100 group cursor-pointer';
        
        // Format price
        const formattedPrice = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(product.price);

        // Fallback image logic
        const imgUrl = product.image || 'https://via.placeholder.com/400x400?text=No+Image';

        // Delete button for user-created products
        let deleteBtnHtml = '';
        if (product.isUserCreated) {
            deleteBtnHtml = `
                <button class="delete-btn absolute top-2 right-2 z-10 bg-white bg-opacity-90 rounded-full p-1.5 shadow-sm hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors" title="Hapus Produk">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
            `;
        }

        card.innerHTML = `
            <div class="relative aspect-square overflow-hidden bg-gray-200">
                <img src="${imgUrl}" alt="${product.title}" class="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300" onerror="this.src='https://via.placeholder.com/400x400?text=Error'">
                <span class="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                    ${product.category}
                </span>
                ${deleteBtnHtml}
            </div>
            <div class="p-3">
                <h3 class="text-gray-800 font-medium text-sm line-clamp-2 mb-1 h-10">${product.title}</h3>
                <div class="flex items-baseline justify-between mt-2">
                    <span class="text-brand-red font-bold text-lg">${formattedPrice}</span>
                </div>
                <div class="flex items-center justify-between mt-2">
                    <div class="flex items-center gap-1">
                        <div class="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] text-gray-500">U</div>
                        <span class="text-xs text-gray-500">User123</span>
                    </div>
                    <span class="text-xs text-gray-400">${product.time || 'Just now'}</span>
                </div>
            </div>
        `;
        
        // Add click event to navigate to detail page
        card.addEventListener('click', () => {
            window.location.href = `product.html?id=${product.id}`;
        });
        
        // Add click event for delete button if it exists
        const deleteBtn = card.querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent navigation to detail page
                deleteProduct(product.id);
            });
        }

        productGrid.appendChild(card);
    });
}

// 4. Handle Form Submission
function handleAddProduct(e) {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const price = parseFloat(document.getElementById('price').value);
    const imgUrlInput = document.getElementById('imgUrl');
    const imgFileInput = document.getElementById('imgFile');
    const category = document.getElementById('category').value;

    const processProduct = (imgSrc) => {
        const newProduct = {
            id: Date.now(), // Simple unique ID
            title,
            price,
            image: imgSrc,
            category,
            time: 'Baru saja',
            isUserCreated: true // Flag to identify user products
        };

        products.push(newProduct);
        saveProducts();
        renderGrid();
        toggleModal(false);
        addProductForm.reset();
    };

    // Check if file is uploaded
    if (imgFileInput.files && imgFileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            processProduct(e.target.result); // Use Base64 string
        };
        reader.readAsDataURL(imgFileInput.files[0]);
    } else if (imgUrlInput.value) {
        // Use URL
        processProduct(imgUrlInput.value);
    } else {
        alert('Mohon masukkan URL gambar atau upload file gambar.');
    }
}

// 4.5 Delete Product
function deleteProduct(id) {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        renderGrid();
    }
}

// 5. Modal Logic
function toggleModal(show) {
    if (show) {
        modal.classList.remove('hidden');
        // Focus on first input for accessibility
        setTimeout(() => document.getElementById('imgUrl').focus(), 100);
    } else {
        modal.classList.add('hidden');
    }
}

// 6. Product Detail Logic
function loadProductDetail() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    
    if (!id) return;

    const storedData = localStorage.getItem(STORAGE_KEY);
    const currentProducts = storedData ? JSON.parse(storedData) : dummyData;
    const product = currentProducts.find(p => p.id == id);

    if (product && productDetailContainer) {
        // Format price
        const formattedPrice = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(product.price);

        const imgUrl = product.image || 'https://via.placeholder.com/400x400?text=No+Image';

        productDetailContainer.innerHTML = `
            <!-- Breadcrumbs -->
            <nav class="text-sm text-gray-500 mb-6">
                <ol class="list-none p-0 inline-flex">
                    <li class="flex items-center"><a href="index.html" class="hover:text-brand-red">Beranda</a><svg class="fill-current w-3 h-3 mx-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg></li>
                    <li class="flex items-center"><a href="#" class="hover:text-brand-red">${product.category}</a><svg class="fill-current w-3 h-3 mx-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg></li>
                    <li class="flex items-center text-gray-800 font-medium truncate">${product.title}</li>
                </ol>
            </nav>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- Left Column: Images & Info -->
                <div class="lg:col-span-2 space-y-8">
                    
                    <!-- Image Gallery -->
                    <div class="space-y-4">
                        <div class="aspect-[4/3] w-full bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                            <img src="${imgUrl}" class="w-full h-full object-contain hover:scale-105 transition-transform duration-500 cursor-zoom-in" alt="${product.title}">
                        </div>
                        <div class="grid grid-cols-4 gap-4">
                            <div class="aspect-square rounded-lg border-2 border-brand-red overflow-hidden cursor-pointer"><img src="${imgUrl}" class="w-full h-full object-cover"></div>
                            <div class="aspect-square rounded-lg border border-gray-200 overflow-hidden cursor-pointer opacity-70 hover:opacity-100"><img src="${imgUrl}" class="w-full h-full object-cover"></div>
                            <div class="aspect-square rounded-lg border border-gray-200 overflow-hidden cursor-pointer opacity-70 hover:opacity-100"><img src="${imgUrl}" class="w-full h-full object-cover"></div>
                            <div class="aspect-square rounded-lg border border-gray-200 overflow-hidden cursor-pointer opacity-70 hover:opacity-100 bg-gray-100 flex items-center justify-center text-gray-400 font-medium">+2</div>
                        </div>
                    </div>

                    <!-- Product Info -->
                    <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h1 class="text-2xl font-bold text-gray-900 mb-2">${product.title}</h1>
                        <div class="text-3xl font-bold text-gray-900 mb-6">${formattedPrice}</div>
                        
                        <!-- Quick Icons -->
                        <div class="grid grid-cols-3 gap-4 mb-6 py-4 border-t border-b border-gray-100">
                            <div class="text-center">
                                <div class="text-gray-400 mb-1">📦 Kondisi</div>
                                <div class="font-medium text-gray-900">Seperti Baru</div>
                            </div>
                            <div class="text-center border-l border-gray-100">
                                <div class="text-gray-400 mb-1">🚚 Pengiriman</div>
                                <div class="font-medium text-gray-900">Tersedia</div>
                            </div>
                            <div class="text-center border-l border-gray-100">
                                <div class="text-gray-400 mb-1">📍 Lokasi</div>
                                <div class="font-medium text-gray-900">Jakarta</div>
                            </div>
                        </div>

                        <!-- Description -->
                        <div class="space-y-4">
                            <div class="flex justify-between text-sm text-gray-500">
                                <span>Diunggah ${product.time || 'Baru saja'}</span>
                                <span>Ukuran: M</span>
                            </div>
                            <p class="text-gray-700 leading-relaxed">
                                Barang masih sangat bagus, jarang dipakai. Dijual karena sudah tidak muat. 
                                Original 100%, beli di official store. Nego tipis ya gan!
                            </p>
                        </div>
                    </div>

                    <!-- Seller & Reviews -->
                    <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 class="font-bold text-lg mb-4">Penjual & Ulasan</h3>
                        <div class="flex items-center gap-4 mb-6">
                            <div class="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-xl">👤</div>
                            <div>
                                <div class="font-bold">User123</div>
                                <div class="text-yellow-400 text-sm">★★★★★ <span class="text-gray-400">(42 reviews)</span></div>
                            </div>
                        </div>
                        <div class="space-y-4">
                            <div class="border-b border-gray-100 pb-4">
                                <div class="flex justify-between mb-1"><span class="font-medium">Budi Santoso</span><span class="text-xs text-gray-400">2 days ago</span></div>
                                <div class="text-yellow-400 text-xs mb-1">★★★★★</div>
                                <p class="text-sm text-gray-600">Barang sesuai deskripsi, pengiriman cepat!</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Right Column: Sticky Sidebar -->
                <div class="lg:col-span-1">
                    <div class="sticky top-24 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                        <div class="flex items-center gap-3 mb-6">
                            <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">👤</div>
                            <div>
                                <div class="font-bold text-sm">User123</div>
                                <div class="text-xs text-gray-500">Last active 5m ago</div>
                            </div>
                        </div>
                        
                        <button onclick="alert('Fitur Chat akan segera hadir!')" class="w-full bg-brand-red hover:bg-brand-dark text-white font-bold py-3 px-4 rounded-lg shadow-md transition-transform transform hover:-translate-y-0.5 mb-3">
                            Chat Sekarang
                        </button>
                        
                        <div class="flex gap-2">
                            <input type="text" placeholder="Rp Tawar..." class="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-brand-red focus:border-brand-red">
                            <button class="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg text-sm transition-colors">
                                Tawar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', loadProducts);

if (openModalBtn) openModalBtn.addEventListener('click', () => toggleModal(true));
if (closeModalBtn) closeModalBtn.addEventListener('click', () => toggleModal(false));
if (modalBackdrop) modalBackdrop.addEventListener('click', () => toggleModal(false));

// Close on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        toggleModal(false);
    }
});

if (addProductForm) addProductForm.addEventListener('submit', handleAddProduct);
if (searchInput) searchInput.addEventListener('input', renderGrid);
if (categoryFilter) categoryFilter.addEventListener('change', renderGrid);

// Load detail if container exists
if (productDetailContainer) {
    loadProductDetail();
}