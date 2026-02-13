/**
 * ItemForm - Interactive React Component
 *
 * Demonstrates client-side SDK usage with React
 * - Type-safe API calls
 * - Form validation
 * - Error handling
 * - Loading states
 */

import { useState, useEffect } from 'react';
import { api } from '@shared/http';

interface FormState {
  name: string;
  description: string;
  quantity: number;
}

export default function ItemForm() {
  const [form, setForm] = useState<FormState>({
    name: '',
    description: '',
    quantity: 1,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // 🔍 DIAGNOSTIC: Lifecycle logging (disabled in production)
  // useEffect(() => {
  //   console.log('🟢 [ItemForm] MOUNTED - Component initialized');
  //   return () => {
  //     console.log('🔴 [ItemForm] UNMOUNTED - Component destroyed');
  //   };
  // }, []);

  // useEffect(() => {
  //   console.log('🔄 [ItemForm] RE-RENDERED - State changed:', { form, loading, success });
  // });

  // Debug
  // console.log('📊 [ItemForm] RENDER - State:', { form, loading, success });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // console.log('Form submitted:', form);
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Type-safe API call with SDK
      const response = await api.items.$post({
        json: {
          name: form.name,
          description: form.description || undefined,
          quantity: form.quantity,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create item');
      }

      // Success!
      setSuccess(true);

      // Trigger smooth page refresh after showing success
      setTimeout(() => {
        // Reset form for next use
        setForm({ name: '', description: '', quantity: 1 });

        // Navigate smoothly (ClientRouter will handle transition)
        window.location.href = '/items';
      }, 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Name */}
      <div>
        <label htmlFor="name" style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>
          Nom *
        </label>
        <input
          id="name"
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          disabled={loading}
          placeholder="MacBook Pro M4"
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '1rem',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#667eea')}
          onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}
        >
          Description
        </label>
        <textarea
          id="description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          disabled={loading}
          placeholder="Mon laptop de dev"
          rows={3}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '1rem',
            outline: 'none',
            transition: 'border-color 0.2s',
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#667eea')}
          onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
        />
      </div>

      {/* Quantity */}
      <div>
        <label
          htmlFor="quantity"
          style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}
        >
          Quantité
        </label>
        <input
          id="quantity"
          type="number"
          min="1"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })}
          disabled={loading}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '1rem',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#667eea')}
          onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div
          style={{
            background: '#fee2e2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            padding: '0.75rem',
            borderRadius: '8px',
            fontSize: '0.875rem',
          }}
        >
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div
          style={{
            background: '#d1fae5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            padding: '0.75rem',
            borderRadius: '8px',
            fontSize: '0.875rem',
          }}
        >
          ✓ Item créé avec succès! Refresh...
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading || !form.name}
        style={{
          background: loading || !form.name ? '#9ca3af' : '#667eea',
          color: 'white',
          padding: '0.75rem 1.5rem',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1rem',
          fontWeight: 600,
          cursor: loading || !form.name ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s',
          boxShadow: loading || !form.name ? 'none' : '0 2px 4px rgba(102, 126, 234, 0.3)',
        }}
        onMouseEnter={(e) => {
          if (!loading && form.name) {
            e.currentTarget.style.background = '#5568d3';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }
        }}
        onMouseLeave={(e) => {
          if (!loading && form.name) {
            e.currentTarget.style.background = '#667eea';
            e.currentTarget.style.transform = 'translateY(0)';
          }
        }}
      >
        {loading ? '⏳ Création...' : '✨ Créer l\'item'}
      </button>

      {/* Type Safety Demo */}
      <div
        style={{
          marginTop: '1rem',
          padding: '1rem',
          background: '#f9fafb',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          fontSize: '0.875rem',
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>🎯 Type Safety:</div>
        <code
          style={{
            display: 'block',
            background: '#1f2937',
            color: '#10b981',
            padding: '0.5rem',
            borderRadius: '4px',
            whiteSpace: 'pre-wrap',
            fontFamily: 'monospace',
          }}
        >
          {`api.items.$post({
  json: {
    name,      // ✓ type: string
    description, // ✓ type: string?
    quantity   // ✓ type: number
  }
})`}
        </code>
        <div style={{ marginTop: '0.5rem', color: '#6b7280' }}>
          Types inférés automatiquement depuis le backend Hono
        </div>
      </div>
    </form>
  );
}
