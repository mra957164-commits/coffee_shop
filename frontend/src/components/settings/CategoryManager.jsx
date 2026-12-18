import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Coffee, Tag } from 'lucide-react';

/**
 * Clean Category Management Component
 * For organizing products by category
 */
export default function CategoryManager() {
  const [categories, setCategories] = useState([
    { id: '1', name: 'Hot Coffee', nameKm: 'កាហ្វេក្តៅ', icon: '☕', color: '#D97706' },
    { id: '2', name: 'Iced Coffee', nameKm: 'កាហ្វេត្រជាក់', icon: '🧊', color: '#06B6D4' },
    { id: '3', name: 'Pastries', nameKm: 'នំ', icon: '🥐', color: '#F59E0B' },
    { id: '4', name: 'Specialty', nameKm: 'ពិសេស', icon: '⭐', color: '#8B5CF6' },
    { id: '5', name: 'Beans', nameKm: 'គ្រាប់កាហ្វេ', icon: '🫘', color: '#78350F' },
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    nameKm: '',
    icon: '☕',
    color: '#D97706'
  });

  const iconOptions = ['☕', '🧊', '🥐', '⭐', '🫘', '🍰', '🧁', '🥤', '🍵', '🥛', '🍪', '🥨'];
  const colorOptions = [
    '#D97706', // Amber
    '#06B6D4', // Cyan
    '#F59E0B', // Orange
    '#8B5CF6', // Purple
    '#78350F', // Brown
    '#10B981', // Green
    '#EF4444', // Red
    '#3B82F6', // Blue
  ];

  const handleAdd = () => {
    if (!formData.name.trim()) return;

    const newCategory = {
      id: Date.now().toString(),
      ...formData
    };

    setCategories([...categories, newCategory]);
    resetForm();
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      nameKm: category.nameKm,
      icon: category.icon,
      color: category.color
    });
  };

  const handleSaveEdit = () => {
    setCategories(categories.map(cat =>
      cat.id === editingId ? { ...cat, ...formData } : cat
    ));
    resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this category? Products will be uncategorized.')) {
      setCategories(categories.filter(cat => cat.id !== id));
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({
      name: '',
      nameKm: '',
      icon: '☕',
      color: '#D97706'
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
              <Tag className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Product Categories</h2>
              <p className="text-sm text-slate-500">Organize your menu items by category</p>
            </div>
          </div>
          
          {!isAdding && !editingId && (
            <button
              onClick={() => setIsAdding(true)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white rounded-xl font-bold shadow-md transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          )}
        </div>
      </div>

      {/* Add/Edit Form */}
      {(isAdding || editingId) && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Category' : 'New Category'}
            </h3>
            <button
              onClick={resetForm}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition"
            >
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Name Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Category Name (English) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Hot Coffee"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Category Name (Khmer)
                </label>
                <input
                  type="text"
                  value={formData.nameKm}
                  onChange={(e) => setFormData({ ...formData, nameKm: e.target.value })}
                  placeholder="កាហ្វេក្តៅ"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Icon Selection */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Icon
              </label>
              <div className="flex flex-wrap gap-2">
                {iconOptions.map(icon => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`w-12 h-12 rounded-xl border-2 text-2xl transition ${
                      formData.icon === icon
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Color Theme
              </label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-12 h-12 rounded-xl border-2 transition ${
                      formData.color === color
                        ? 'border-slate-900 ring-2 ring-slate-300'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <p className="text-xs font-bold text-slate-500 mb-2">Preview:</p>
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-bold"
                style={{
                  backgroundColor: formData.color + '20',
                  borderColor: formData.color,
                  color: formData.color
                }}
              >
                <span className="text-xl">{formData.icon}</span>
                <span>{formData.name || 'Category Name'}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={resetForm}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
              >
                Cancel
              </button>
              <button
                onClick={editingId ? handleSaveEdit : handleAdd}
                disabled={!formData.name.trim()}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white rounded-xl font-bold shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {editingId ? 'Save Changes' : 'Add Category'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Categories List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-700">
              {categories.length} Categories
            </span>
            <span className="text-xs text-slate-500">
              Drag to reorder (coming soon)
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {categories.map((category) => (
            <div
              key={category.id}
              className="p-4 hover:bg-slate-50 transition group"
            >
              <div className="flex items-center justify-between">
                {/* Category Info */}
                <div className="flex items-center gap-4">
                  {/* Icon & Color */}
                  <div
                    className="w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl"
                    style={{
                      backgroundColor: category.color + '20',
                      borderColor: category.color
                    }}
                  >
                    {category.icon}
                  </div>

                  {/* Names */}
                  <div>
                    <h4 className="font-bold text-slate-900">{category.name}</h4>
                    {category.nameKm && (
                      <p className="text-sm text-slate-500">{category.nameKm}</p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={() => handleEdit(category)}
                    className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="p-12 text-center">
            <Coffee className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-bold">No categories yet</p>
            <p className="text-xs text-slate-400 mt-1">Click "Add Category" to create your first one</p>
          </div>
        )}
      </div>
    </div>
  );
}
