import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Sparkles } from 'lucide-react';
import { Input } from '../ui/Input';
import { TextArea } from '../ui/TextArea';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';

export const ReportForm = ({ onSubmit, submitting, initialValues = {} }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'Medium',
    latitude: '',
    longitude: '',
  });

  const [errors, setErrors] = useState({});
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [locationSuccess, setLocationSuccess] = useState(false);

  // Sync initialValues for Stage 2 handoff pre-filling
  useEffect(() => {
    if (initialValues && Object.keys(initialValues).length > 0) {
      setFormData((prev) => ({
        ...prev,
        title: initialValues.title || prev.title,
        description: initialValues.description || prev.description,
        category: initialValues.category || prev.category,
        priority: initialValues.priority || prev.priority,
        latitude: initialValues.latitude || prev.latitude,
        longitude: initialValues.longitude || prev.longitude,
      }));
    }
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setErrors((prev) => ({ ...prev, location: 'Geolocation is not supported by your browser.' }));
      return;
    }

    setFetchingLocation(true);
    setLocationSuccess(false);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
        setFetchingLocation(false);
        setLocationSuccess(true);
        setErrors((prev) => ({ ...prev, location: '' }));
      },
      (error) => {
        console.error('Error fetching location:', error);
        setErrors((prev) => ({ ...prev, location: 'Failed to retrieve location. Please type manually or enable GPS.' }));
        setFetchingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      // Convert lat/lng to numbers before submission
      onSubmit({
        ...formData,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      });
    }
  };

  const categories = [
    { value: 'Roads', label: 'Roads & Potholes' },
    { value: 'Sanitation', label: 'Sanitation & Waste' },
    { value: 'Electricity', label: 'Electricity / Streetlights' },
    { value: 'Water Supply', label: 'Water Supply & Leaks' },
    { value: 'Public Safety', label: 'Public Safety / Hazards' },
    { value: 'Parks', label: 'Parks & Recreation' },
    { value: 'Disaster Management', label: 'Disaster Management' },
    { value: 'Others', label: 'Others / General' },
  ];

  const priorities = [
    { value: 'Low', label: 'Low' },
    { value: 'Medium', label: 'Medium' },
    { value: 'High', label: 'High' },
    { value: 'Critical', label: 'Critical' },
  ];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Input
        label="Issue Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="e.g. Water leak on 5th Avenue"
        error={errors.title}
        disabled={submitting}
        required
      />

      <TextArea
        label="Issue Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Describe the issue in detail to help local authorities resolve it..."
        error={errors.description}
        disabled={submitting}
        required
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          options={categories}
          placeholder="Select category"
          error={errors.category}
          disabled={submitting}
          required
        />

        <Select
          label="Priority Level"
          name="priority"
          value={formData.priority}
          onChange={handleChange}
          options={priorities}
          disabled={submitting}
        />
      </div>

      {/* Geolocation Section */}
      <div className="flex flex-col gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-semibold">Location Details (Optional)</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGetLocation}
            loading={fetchingLocation}
            disabled={submitting}
            icon={Navigation}
            type="button"
          >
            {locationSuccess ? 'Location Saved' : 'Get GPS Coordinates'}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Latitude"
            name="latitude"
            value={formData.latitude}
            onChange={handleChange}
            placeholder="e.g. 37.7749"
            disabled={submitting}
            type="number"
            step="0.000001"
          />
          <Input
            label="Longitude"
            name="longitude"
            value={formData.longitude}
            onChange={handleChange}
            placeholder="e.g. -122.4194"
            disabled={submitting}
            type="number"
            step="0.000001"
          />
        </div>
        {errors.location && (
          <span className="text-xs text-rose-400">{errors.location}</span>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={submitting}
        className="w-full"
      >
        Submit Report
      </Button>
    </form>
  );
};
