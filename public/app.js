const API_BASE = '';

// DOM Elements
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const productForm = document.getElementById('productForm');
const productsList = document.getElementById('productsList');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const closeModal = document.getElementById('closeModal');
const cancelEdit = document.getElementById('cancelEdit');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkHealthStatus();
    loadProducts();
    setupEventListeners();
});

function setupEventListeners() {
    productForm.addEventListener('submit', handleCreateProduct);
    editForm.addEventListener('submit', handleUpdateProduct);
    closeModal.addEventListener('click', closeEditModal);
    cancelEdit.addEventListener('click', closeEditModal);
    
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
}

// Health Status Check
async function checkHealthStatus() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        
        if (data.redis === 'connected') {
            statusDot.className = 'status-dot connected';
            statusText.textContent = 'Redis Connected';
        } else {
            statusDot.className = 'status-dot disconnected';
            statusText.textContent = 'Redis Disconnected';
        }
    } catch (error) {
        statusDot.className = 'status-dot disconnected';
        statusText.textContent = 'Server Unreachable';
    }
    
    setTimeout(checkHealthStatus, 10000);
}

// Load all products
async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE}/items`);
        const products = await response.json();
        
        renderProducts(products);
    } catch (error) {
        console.error('Failed to load products:', error);
        productsList.innerHTML = `
            <div class="empty-state">
                <p>⚠️ Failed to load products. Check server connection.</p>
            </div>
        `;
    }
}

// Render products
function renderProducts(products) {
    if (products.length === 0) {
        productsList.innerHTML = `
            <div class="empty-state">
                <p>No products found. Add your first product above!</p>
            </div>
        `;
        return;
    }

    productsList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-header">
                <span class="product-id">${product.id}</span>
                <span class="product-value">$${product.value.toFixed(2)}</span>
            </div>
            <div class="product-name">${escapeHtml(product.name)}</div>
            <div class="product-description">${escapeHtml(product.description || 'No description')}</div>
            <div class="product-meta">
                Created: ${formatDate(product.createdAt)}
                ${product.updatedAt ? `<br>Updated: ${formatDate(product.updatedAt)}` : ''}
            </div>
            <div class="product-actions">
                <button class="btn btn-secondary btn-small" onclick="openEditModal('${product.id}')">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteProduct('${product.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Create Product
async function handleCreateProduct(e) {
    e.preventDefault();
    
    const productData = {
        id: document.getElementById('productId').value.trim(),
        name: document.getElementById('productName').value.trim(),
        description: document.getElementById('productDescription').value.trim(),
        value: parseFloat(document.getElementById('productValue').value)
    };

    try {
        const response = await fetch(`${API_BASE}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error}`);
            return;
        }

        productForm.reset();
        loadProducts();
    } catch (error) {
        console.error('Create product error:', error);
        alert('Failed to create product');
    }
}

// Open Edit Modal
async function openEditModal(id) {
    try {
        const response = await fetch(`${API_BASE}/items/${id}`);
        const product = await response.json();
        
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editName').value = product.name;
        document.getElementById('editDescription').value = product.description || '';
        document.getElementById('editValue').value = product.value;
        
        editModal.classList.add('active');
    } catch (error) {
        console.error('Failed to load product:', error);
        alert('Failed to load product details');
    }
}

// Close Edit Modal
function closeEditModal() {
    editModal.classList.remove('active');
    editForm.reset();
}

// Update Product
async function handleUpdateProduct(e) {
    e.preventDefault();
    
    const id = document.getElementById('editProductId').value;
    const productData = {
        name: document.getElementById('editName').value.trim(),
        description: document.getElementById('editDescription').value.trim(),
        value: parseFloat(document.getElementById('editValue').value)
    };

    try {
        const response = await fetch(`${API_BASE}/items/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error}`);
            return;
        }

        closeEditModal();
        loadProducts();
    } catch (error) {
        console.error('Update product error:', error);
        alert('Failed to update product');
    }
}

// Delete Product
async function deleteProduct(id) {
    if (!confirm(`Are you sure you want to delete product ${id}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/items/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            alert(`Error: ${error.error}`);
            return;
        }

        loadProducts();
    } catch (error) {
        console.error('Delete product error:', error);
        alert('Failed to delete product');
    }
}

// Helper Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(isoString) {
    return new Date(isoString).toLocaleString();
}

// Make functions globally accessible
window.openEditModal = openEditModal;
window.deleteProduct = deleteProduct;