import React, { useState } from 'react';
import {
  Trees,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Calendar,
  Grid,
  Sprout,
  X,
  AlertCircle
} from 'lucide-react';
import { Farm, Field } from '../../types';

interface FarmManagementViewProps {
  farms: Farm[];
  fields: Field[];
  onAddField: (field: Partial<Field>) => void;
  onUpdateField: (fieldId: number, data: Partial<Field>) => void;
  onDeleteField: (fieldId: number) => void;
}

export const FarmManagementView: React.FC<FarmManagementViewProps> = ({
  farms,
  fields,
  onAddField,
  onUpdateField,
  onDeleteField,
}) => {
  const [showAddFieldModal, setShowAddFieldModal] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Form states
  const [fieldName, setFieldName] = useState('');
  const [zoneCode, setZoneCode] = useState('ZONE-I');
  const [cropName, setCropName] = useState('Sweet Corn');
  const [cropStage, setCropStage] = useState('Vegetative');
  const [soilType, setSoilType] = useState('Loamy Silt');
  const [areaAcres, setAreaAcres] = useState(3.0);
  const [plantingDate, setPlantingDate] = useState('2026-10-01');
  const [harvestDate, setHarvestDate] = useState('2027-02-15');

  const handleCreateField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldName) return;
    onAddField({
      farm_id: farms[0]?.id || 1,
      name: fieldName,
      zone_code: zoneCode,
      crop_name: cropName,
      crop_stage: cropStage,
      soil_type: soilType,
      area_acres: Number(areaAcres),
      health_score: 93.0,
      soil_moisture: 42.0,
      soil_temp: 21.0,
      soil_ph: 6.5,
      ndvi: 0.76,
      status: 'Healthy',
      planting_date: plantingDate,
      harvest_date: harvestDate,
      estimated_yield_tons: 14.0,
      svg_coords: '30,360,200,120',
    });
    setShowAddFieldModal(false);
    setFieldName('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingField) return;
    onUpdateField(editingField.id, {
      name: editingField.name,
      crop_name: editingField.crop_name,
      crop_stage: editingField.crop_stage,
      status: editingField.status,
    });
    setEditingField(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">
              Farm & Cultivation Sector Management
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              CRUD Database
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Define spatial sector boundaries, register seasonal cultivar rotations, and manage arable acreage.
          </p>
        </div>

        <button
          onClick={() => setShowAddFieldModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md shadow-emerald-950/20 transition flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Cultivation Field
        </button>
      </div>

      {/* Facilities Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {farms.map((farm) => (
          <div key={farm.id} className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <Trees className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{farm.name}</h3>
                  <p className="text-xs text-gray-500">{farm.location}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs">
                <span className="text-gray-600">Total Arable Area: <strong className="text-gray-900">{farm.total_acres} acres</strong></span>
                <span className="text-gray-600">Fields Assigned: <strong className="text-emerald-700">{fields.length} Sectors</strong></span>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Primary HQ
            </span>
          </div>
        ))}
      </div>

      {/* Fields Management Table */}
      <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-sm overflow-hidden">
        <h3 className="text-sm font-bold text-gray-900 mb-4">Configured Field Sectors & Crop Rotations</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-y border-gray-100">
              <tr>
                <th className="py-2.5 px-3">Zone Code</th>
                <th className="py-2.5 px-3">Sector Name</th>
                <th className="py-2.5 px-3">Assigned Cultivar</th>
                <th className="py-2.5 px-3">Growth Stage</th>
                <th className="py-2.5 px-3">Acreage</th>
                <th className="py-2.5 px-3">Soil Substrate</th>
                <th className="py-2.5 px-3">Planting Date</th>
                <th className="py-2.5 px-3">Harvest Target</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fields.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50 transition">
                  <td className="py-3 px-3 font-bold text-emerald-800">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200">
                      {f.zone_code}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-gray-900">{f.name}</td>
                  <td className="py-3 px-3 text-gray-700">{f.crop_name}</td>
                  <td className="py-3 px-3 text-gray-600">{f.crop_stage}</td>
                  <td className="py-3 px-3 text-gray-700 font-medium">{f.area_acres} ac</td>
                  <td className="py-3 px-3 text-gray-500">{f.soil_type}</td>
                  <td className="py-3 px-3 text-gray-500">{f.planting_date}</td>
                  <td className="py-3 px-3 text-emerald-700 font-semibold">{f.harvest_date}</td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setEditingField(f)}
                        className="p-1.5 rounded-lg bg-gray-100 hover:bg-emerald-50 hover:text-emerald-800 text-gray-600 transition cursor-pointer"
                        title="Edit Field"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(f.id)}
                        className="p-1.5 rounded-lg bg-gray-100 hover:bg-rose-50 hover:text-rose-700 text-gray-600 transition cursor-pointer"
                        title="Delete Field"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Field Modal */}
      {showAddFieldModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-black text-gray-900">Add Arable Field Sector</h3>
                <p className="text-xs text-gray-500">Configure sector bounds and planting schedule</p>
              </div>
              <button
                onClick={() => setShowAddFieldModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateField} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Sector Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. South Pasture — Sweet Corn"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Zone Code</label>
                  <input
                    type="text"
                    required
                    value={zoneCode}
                    onChange={(e) => setZoneCode(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Acreage (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={areaAcres}
                    onChange={(e) => setAreaAcres(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Crop Cultivar</label>
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Soil Substrate</label>
                  <input
                    type="text"
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Planting Date</label>
                  <input
                    type="date"
                    value={plantingDate}
                    onChange={(e) => setPlantingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Harvest Forecast</label>
                  <input
                    type="date"
                    value={harvestDate}
                    onChange={(e) => setHarvestDate(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFieldModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition cursor-pointer"
                >
                  Create Field
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Field Modal */}
      {editingField && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-black text-gray-900">Edit {editingField.name}</h3>
                <p className="text-xs text-gray-500">Update cultivar state & conditions</p>
              </div>
              <button
                onClick={() => setEditingField(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Field Name</label>
                <input
                  type="text"
                  value={editingField.name}
                  onChange={(e) => setEditingField({ ...editingField, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Crop Cultivar</label>
                  <input
                    type="text"
                    value={editingField.crop_name}
                    onChange={(e) => setEditingField({ ...editingField, crop_name: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-bold mb-1">Growth Stage</label>
                  <input
                    type="text"
                    value={editingField.crop_stage}
                    onChange={(e) => setEditingField({ ...editingField, crop_stage: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingField(null)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Field Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-black text-gray-900">Decommission Field Sector?</h3>
              <p className="text-xs text-gray-500 mt-1">
                This will remove the sector and unbind associated sensors. This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteField(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
