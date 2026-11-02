import { useState, useCallback } from 'react';

/**
 * Custom hook for managing form state with stable onChange handlers
 * Prevents input focus loss by using memoized callbacks
 * 
 * @param {Object} initialValues - Initial form values
 * @returns {Object} Form state and handlers
 */
export const useForm = (initialValues = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  // Stable onChange handler that uses input name attribute
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setValues((prev) => ({ ...prev, [name]: newValue }));
    
    // Clear error for this field when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  // Set a specific field value programmatically
  const setValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  // Set multiple values at once
  const setMultipleValues = useCallback((newValues) => {
    setValues((prev) => ({ ...prev, ...newValues }));
  }, []);

  // Set error for a specific field
  const setError = useCallback((name, error) => {
    setErrors((prev) => ({ ...prev, [name]: error }));
  }, []);

  // Set multiple errors at once
  const setMultipleErrors = useCallback((newErrors) => {
    setErrors(newErrors);
  }, []);

  // Clear all errors
  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  // Reset form to initial values
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
  }, [initialValues]);

  // Reset to new values
  const resetWith = useCallback((newValues) => {
    setValues(newValues);
    setErrors({});
  }, []);

  return {
    values,
    errors,
    handleChange,
    setValue,
    setMultipleValues,
    setError,
    setMultipleErrors,
    setErrors: setMultipleErrors,
    clearErrors,
    reset,
    resetWith,
  };
};
