import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import { FiArrowLeft, FiPlus, FiX } from 'react-icons/fi';
import './Products.css';

const Products = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    unitPrice: '',
    supplierId: '',
    categoryId: '',
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAll();
      setProducts(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...formData,
        unitPrice: parseFloat(formData.unitPrice),
        supplierId: formData.supplierId ? parseInt(formData.supplierId) : null,
        categoryId: formData.categoryId ? parseInt(formData.categoryId) : null,
      };
      await productAPI.create(productData);
      setShowForm(false);
      setFormData({ name: '', unitPrice: '', supplierId: '', categoryId: '' });
      loadProducts();
    } catch (err) {
      setError('Failed to create product');
      console.error(err);
    }
  };

  if (loading && products.length === 0) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="products-container">
      <div className="products-header">
        <div>
          <button onClick={() => navigate('/dashboard')} className="btn-back">
            <FiArrowLeft className="back-icon" /> Back to Dashboard
          </button>
          <h2>Products</h2>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? <><FiX className="btn-icon" /> Cancel</> : <><FiPlus className="btn-icon" /> Add Product</>}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="product-form-card">
          <h3>Create New Product</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Product Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Unit Price</label>
              <input
                type="number"
                step="0.01"
                name="unitPrice"
                value={formData.unitPrice}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Supplier ID (optional)</label>
              <input
                type="number"
                name="supplierId"
                value={formData.supplierId}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Category ID (optional)</label>
              <input
                type="number"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
              />
            </div>
            <button type="submit" className="btn-primary">
              Create Product
            </button>
          </form>
        </div>
      )}

      <div className="products-grid">
        {products.length === 0 ? (
          <div className="empty-state">No products found</div>
        ) : (
          products.map((product) => (
            <div key={product.id} className="product-card">
              <h3>{product.name}</h3>
              <p className="product-price">${product.unitPrice?.toFixed(2)}</p>
              {product.supplier && (
                <p className="product-supplier">Supplier: {product.supplier.name || `ID: ${product.supplier.id}`}</p>
              )}
              {product.category && (
                <p className="product-category">Category: {product.category.name || `ID: ${product.category.id}`}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Products;

