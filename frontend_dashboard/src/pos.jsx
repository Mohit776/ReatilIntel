import React, { useState } from 'react';
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
console.log('[POS] API_BASE =', API_BASE);

import { ShoppingCart, Plus, Minus, Phone, Search, Star, Truck, Shield, Clock } from 'lucide-react';

export default function Pos() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [items, setItems] = useState([
    // Dairy & Eggs
    { id: 1, name: 'Milk', price: 60, quantity: 0, unit: '1L', category: 'dairy', popular: true },
    { id: 2, name: 'Eggs', price: 80, quantity: 0, unit: 'dozen', category: 'dairy', popular: true },
    { id: 3, name: 'Butter', price: 55, quantity: 0, unit: '200g', category: 'dairy' },
    { id: 4, name: 'Cheese', price: 180, quantity: 0, unit: '200g', category: 'dairy' },
    { id: 5, name: 'Yogurt', price: 45, quantity: 0, unit: '500g', category: 'dairy' },
    { id: 6, name: 'Paneer', price: 120, quantity: 0, unit: '200g', category: 'dairy' },

    // Bakery
    { id: 7, name: 'Bread', price: 40, quantity: 0, unit: 'loaf', category: 'bakery', popular: true },
    { id: 8, name: 'Buns', price: 35, quantity: 0, unit: 'pack of 6', category: 'bakery' },
    { id: 9, name: 'Croissants', price: 120, quantity: 0, unit: 'pack of 4', category: 'bakery' },
    { id: 10, name: 'Cookies', price: 85, quantity: 0, unit: '200g', category: 'bakery' },

    // Staples
    { id: 11, name: 'Rice', price: 120, quantity: 0, unit: '1kg', category: 'staples', popular: true },
    { id: 12, name: 'Wheat Flour', price: 45, quantity: 0, unit: '1kg', category: 'staples' },
    { id: 13, name: 'Sugar', price: 50, quantity: 0, unit: '1kg', category: 'staples' },
    { id: 14, name: 'Salt', price: 20, quantity: 0, unit: '1kg', category: 'staples' },
    { id: 15, name: 'Lentils', price: 90, quantity: 0, unit: '500g', category: 'staples' },
    { id: 16, name: 'Pasta', price: 75, quantity: 0, unit: '500g', category: 'staples' },

    // Beverages
    { id: 17, name: 'Tea', price: 150, quantity: 0, unit: '250g', category: 'beverages', popular: true },
    { id: 18, name: 'Coffee', price: 220, quantity: 0, unit: '200g', category: 'beverages' },
    { id: 19, name: 'Juice', price: 95, quantity: 0, unit: '1L', category: 'beverages' },
    { id: 20, name: 'Soft Drinks', price: 65, quantity: 0, unit: '750ml', category: 'beverages' },

    // Cooking Essentials
    { id: 21, name: 'Cooking Oil', price: 200, quantity: 0, unit: '1L', category: 'cooking', popular: true },
    { id: 22, name: 'Ghee', price: 350, quantity: 0, unit: '500g', category: 'cooking' },
    { id: 23, name: 'Spices', price: 45, quantity: 0, unit: '100g', category: 'cooking' },
    { id: 24, name: 'Soy Sauce', price: 85, quantity: 0, unit: '200ml', category: 'cooking' },

    // Vegetables
    { id: 25, name: 'Onions', price: 40, quantity: 0, unit: '1kg', category: 'vegetables', popular: true },
    { id: 26, name: 'Potatoes', price: 30, quantity: 0, unit: '1kg', category: 'vegetables', popular: true },
    { id: 27, name: 'Tomatoes', price: 50, quantity: 0, unit: '1kg', category: 'vegetables', popular: true },
    { id: 28, name: 'Carrots', price: 35, quantity: 0, unit: '500g', category: 'vegetables' },
    { id: 29, name: 'Capsicum', price: 60, quantity: 0, unit: '500g', category: 'vegetables' },
    { id: 30, name: 'Spinach', price: 25, quantity: 0, unit: 'bunch', category: 'vegetables' },

    // Fruits
    { id: 31, name: 'Apples', price: 120, quantity: 0, unit: '500g', category: 'fruits' },
    { id: 32, name: 'Bananas', price: 40, quantity: 0, unit: 'dozen', category: 'fruits' },
    { id: 33, name: 'Oranges', price: 80, quantity: 0, unit: '500g', category: 'fruits' },
    { id: 34, name: 'Grapes', price: 95, quantity: 0, unit: '500g', category: 'fruits' },

    // Snacks
    { id: 35, name: 'Chips', price: 30, quantity: 0, unit: 'pack', category: 'snacks' },
    { id: 36, name: 'Chocolate', price: 50, quantity: 0, unit: 'bar', category: 'snacks' },
    { id: 37, name: 'Biscuits', price: 35, quantity: 0, unit: 'pack', category: 'snacks' },

    // Frozen
    { id: 38, name: 'Ice Cream', price: 180, quantity: 0, unit: '500ml', category: 'frozen' },
    { id: 39, name: 'Frozen Peas', price: 65, quantity: 0, unit: '250g', category: 'frozen' },

    // Personal Care
    { id: 40, name: 'Soap', price: 35, quantity: 0, unit: 'piece', category: 'personal care' },
    { id: 41, name: 'Shampoo', price: 145, quantity: 0, unit: '200ml', category: 'personal care' },
    { id: 42, name: 'Toothpaste', price: 85, quantity: 0, unit: '100g', category: 'personal care' },
  ]);

  const categories = [...new Set(items.map(item => item.category))];
  const [selectedCategory, setSelectedCategory] = useState('all');

  const updateQuantity = async (id, change) => {
    const updatedItems = items.map(item => 
      item.id === id 
        ? { ...item, quantity: Math.max(0, item.quantity + change) }
        : item
    );
    
    setItems(updatedItems);

    // Send POST request if phone number is entered
    if (phoneNumber) {
      const cartItems = updatedItems.filter(item => item.quantity > 0);
      
      try {
        await fetch(`${API_BASE}/api/cart`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phoneNumber: phoneNumber,
            items: cartItems.map(item => ({
              id: item.id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              unit: item.unit,
              category: item.category,
              subtotal: item.price * item.quantity
            })),
            totalItems: cartItems.reduce((sum, item) => sum + item.quantity, 0),
            totalPrice: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            timestamp: new Date().toISOString()
          })
        });
      } catch (error) {
        console.error('Error updating cart:', error);
      }
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmit = async () => {
    const selectedItems = items.filter(item => item.quantity > 0);
    
    if (!phoneNumber || phoneNumber.length !== 10) {
      alert('Please enter a valid 10-digit phone number');
      return;
    }
    
    if (selectedItems.length === 0) {
      alert('Please select at least one item');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: phoneNumber,
          items: selectedItems.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            unit: item.unit,
            category: item.category,
            subtotal: item.price * item.quantity
          })),
          totalItems: totalItems,
          totalPrice: totalPrice,
          orderDate: new Date().toISOString(),
          status: 'pending'
        })
      });

      if (response.ok) {
        const orderDetails = selectedItems.map(item => 
          `${item.name} (${item.quantity} x ₹${item.price})`
        ).join('\n');

        alert(`Order placed successfully! 🎉\n\nPhone: ${phoneNumber}\nTotal Items: ${totalItems}\nTotal Amount: ₹${totalPrice}\n\nItems:\n${orderDetails}`);
        
        // Reset cart after successful order
        setItems(items.map(item => ({ ...item, quantity: 0 })));
      } else {
        const text = await response.text();
        alert(`Failed to place order.\nStatus: ${response.status}\nBody: ${text}`);
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert(`Network/JS error placing order: ${error?.message || error}`);
    }
  };

  const popularItems = items.filter(item => item.popular);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <div className="bg-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-lg">
                <ShoppingCart className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">FreshMart</h1>
                <p className="text-sm text-gray-600">Your Neighborhood Grocery Store</p>
              </div>
            </div>
            
            {/* Phone Input */}
            <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border-2 border-green-200">
              <Phone className="w-5 h-5 text-green-600" />
              <input
                type="tel"
                placeholder="Enter phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="flex-1 bg-transparent outline-none text-lg w-40"
                maxLength="10"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Features Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-md border border-green-100 flex items-center gap-3">
            <Truck className="w-8 h-8 text-green-500" />
            <div>
              <h3 className="font-semibold text-gray-800">Free Delivery</h3>
              <p className="text-sm text-gray-600">On orders above ₹500</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md border border-blue-100 flex items-center gap-3">
            <Clock className="w-8 h-8 text-blue-500" />
            <div>
              <h3 className="font-semibold text-gray-800">30 Min Delivery</h3>
              <p className="text-sm text-gray-600">Quick and reliable</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md border border-orange-100 flex items-center gap-3">
            <Shield className="w-8 h-8 text-orange-500" />
            <div>
              <h3 className="font-semibold text-gray-800">Quality Guarantee</h3>
              <p className="text-sm text-gray-600">Fresh products</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
              />
            </div>
            
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition-colors"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Popular Items */}
        {selectedCategory === 'all' && searchTerm === '' && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-6 h-6 text-yellow-500 fill-current" />
              <h2 className="text-2xl font-bold text-gray-800">Popular Items</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {popularItems.map(item => (
                <div key={item.id} className="bg-white rounded-xl shadow-md p-4 border-2 border-yellow-200 hover:shadow-lg transition-all duration-300">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-800">{item.name}</h3>
                      <p className="text-sm text-gray-500">{item.unit}</p>
                    </div>
                    <span className="text-lg font-bold text-green-600">₹{item.price}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-8 h-8 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                        disabled={item.quantity === 0}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-8 h-8 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    {item.quantity > 0 && (
                      <span className="text-sm font-semibold text-gray-700">
                        ₹{item.price * item.quantity}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Items */}
        <div className="mb-24">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            {selectedCategory !== 'all' ? selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1) : 'All Products'} 
            {searchTerm && ` - Search: "${searchTerm}"`}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-all duration-300 border border-gray-100">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.unit}</p>
                    <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full mt-1">
                      {item.category}
                    </span>
                  </div>
                  <span className="text-lg font-bold text-green-600">₹{item.price}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-8 h-8 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                      disabled={item.quantity === 0}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    
                    <span className="w-8 text-center font-semibold text-gray-800">
                      {item.quantity}
                    </span>
                    
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-8 h-8 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {item.quantity > 0 && (
                    <span className="text-sm font-semibold text-gray-700">
                      ₹{item.price * item.quantity}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary - Sticky Bottom */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl">
          <div className="max-w-7xl mx-auto p-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex-1">
                <p className="text-gray-600">
                  Total Items: <span className="font-semibold text-lg">{totalItems}</span>
                </p>
                <p className="text-2xl font-bold text-gray-800">
                  Total: ₹{totalPrice}
                  {totalPrice > 500 && (
                    <span className="text-sm text-green-600 ml-2">✓ Free Delivery</span>
                  )}
                </p>
              </div>
              
              <button
                onClick={handleSubmit}
                disabled={totalItems === 0 || !phoneNumber}
                className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-300 text-lg min-w-48 shadow-lg hover:shadow-xl disabled:shadow-none"
              >
                {totalItems === 0 ? 'Add Items to Cart' : !phoneNumber ? 'Enter Phone Number' : `Place Order - ₹${totalPrice}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}