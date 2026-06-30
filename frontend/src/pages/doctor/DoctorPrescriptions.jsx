import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardBody } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiPlus, FiTrash2, FiFileText, FiActivity, FiUser, FiCalendar, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DoctorPrescriptions = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetPatientId = searchParams.get('patient');
  const targetApptId = searchParams.get('appointment');

  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  // Builder state
  const [isBuilding, setIsBuilding] = useState(!!targetPatientId);
  const [selectedPatientId, setSelectedPatientId] = useState(targetPatientId || '');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: 'Once daily', duration: '5 days' }]);
  const [notes, setNotes] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Detail Modal states
  const [detailModal, setDetailModal] = useState(false);
  const [activePrescription, setActivePrescription] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prescRes, appointmentsRes] = await Promise.all([
        API.get('/prescriptions'),
        API.get('/appointments'),
      ]);

      setPrescriptions(prescRes.data.data);

      // Extract unique patients from appointments to populate patient dropdown
      const uniquePatientsMap = {};
      appointmentsRes.data.data.forEach((appt) => {
        if (appt.patientId) {
          uniquePatientsMap[appt.patientId._id] = appt.patientId;
        }
      });
      setPatients(Object.values(uniquePatientsMap));
    } catch (error) {
      console.error(error);
      toast.error('Failed to load prescriptions history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update builder toggle if url search params change
  useEffect(() => {
    if (targetPatientId) {
      setSelectedPatientId(targetPatientId);
      setIsBuilding(true);
    }
  }, [targetPatientId]);

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: 'Once daily', duration: '5 days' }]);
  };

  const handleRemoveMedicine = (index) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, idx) => idx !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleBuilderSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) {
      toast.error('Please select a patient');
      return;
    }

    const invalidMed = medicines.some((m) => !m.name || !m.dosage || !m.frequency || !m.duration);
    if (invalidMed) {
      toast.error('Please fill in all medicine details');
      return;
    }

    setSubmitLoading(true);
    try {
      await API.post('/prescriptions', {
        patientId: selectedPatientId,
        appointmentId: targetApptId || undefined,
        medicines,
        notes,
      });

      toast.success('Prescription generated successfully!');
      
      // Reset builder form
      setMedicines([{ name: '', dosage: '', frequency: 'Once daily', duration: '5 days' }]);
      setNotes('');
      setSelectedPatientId('');
      setIsBuilding(false);
      
      // Clean query params
      navigate('/doctor/prescriptions', { replace: true });
      fetchData();
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to create prescription';
      toast.error(msg);
    } finally {
      setSubmitLoading(false);
    }
  };

  const openDetailModal = (pres) => {
    setActivePrescription(pres);
    setDetailModal(true);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
            {isBuilding ? 'Write Prescription' : 'Prescription Records'}
          </h1>
          <p className="text-sm text-slate-400">
            {isBuilding
              ? 'Build a pharmaceutical list, set dosage frequencies, and issue digital prescriptions'
              : 'Review clinical prescription sheets generated for consult patients'}
          </p>
        </div>
        
        {isBuilding ? (
          <Button
            variant="secondary"
            onClick={() => {
              setIsBuilding(false);
              navigate('/doctor/prescriptions', { replace: true });
            }}
            icon={FiArrowLeft}
          >
            Back to Records
          </Button>
        ) : (
          <Button onClick={() => setIsBuilding(true)} icon={FiPlus}>
            New Prescription
          </Button>
        )}
      </div>

      {loading ? (
        <Loader text="Fetching data..." />
      ) : isBuilding ? (
        /* Prescription Builder Interface */
        <Card hoverable={false} className="border border-slate-800/80">
          <form onSubmit={handleBuilderSubmit} className="space-y-6">
            
            {/* Select Patient */}
            <div className="flex flex-col gap-1.5 max-w-md">
              <label htmlFor="patientSelect" className="text-xs font-semibold tracking-wide text-slate-400">
                Select Patient
              </label>
              <select
                id="patientSelect"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                disabled={!!targetPatientId}
                required
                className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm disabled:opacity-60"
              >
                <option value="" disabled>Choose Patient...</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.firstName} {p.lastName} ({p.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Medicine Rows */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 border-b border-slate-800 pb-2 flex justify-between items-center">
                <span>Medicines & Instructions</span>
                <button
                  type="button"
                  onClick={handleAddMedicine}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold focus:outline-none"
                >
                  <FiPlus /> Add Row
                </button>
              </h3>

              {medicines.map((med, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <Input
                      label={index === 0 ? 'Medicine Name' : ''}
                      placeholder="e.g. Paracetamol"
                      value={med.name}
                      onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                      required
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <Input
                      label={index === 0 ? 'Dosage' : ''}
                      placeholder="e.g. 500 mg / 1 tab"
                      value={med.dosage}
                      onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                      required
                    />
                  </div>

                  <div className="sm:col-span-2">
                    {index === 0 && (
                      <label className="text-xs font-semibold tracking-wide text-slate-400 mb-1.5 block">
                        Frequency
                      </label>
                    )}
                    <select
                      value={med.frequency}
                      onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                      className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm"
                    >
                      <option value="Once daily">Once daily</option>
                      <option value="Twice daily">Twice daily</option>
                      <option value="Thrice daily">Thrice daily</option>
                      <option value="Before meals">Before meals</option>
                      <option value="After meals">After meals</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <Input
                      label={index === 0 ? 'Duration' : ''}
                      placeholder="e.g. 5 days"
                      value={med.duration}
                      onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                      required
                    />
                  </div>

                  <div className="sm:col-span-1 pb-1">
                    <button
                      type="button"
                      onClick={() => handleRemoveMedicine(index)}
                      disabled={medicines.length === 1}
                      className="p-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed w-full flex items-center justify-center"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Advisory notes */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="advice" className="text-xs font-semibold tracking-wide text-slate-400">
                Doctor Advisory Notes
              </label>
              <textarea
                id="advice"
                placeholder="Take rest, drink warm water, avoid heavy foods..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 placeholder-slate-500 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm h-28 resize-none"
              />
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <Button
                variant="secondary"
                onClick={() => {
                  setIsBuilding(false);
                  navigate('/doctor/prescriptions', { replace: true });
                }}
              >
                Cancel
              </Button>
              <Button type="submit" loading={submitLoading}>
                Generate Prescription
              </Button>
            </div>

          </form>
        </Card>
      ) : (
        /* Prescription Records List */
        prescriptions.length === 0 ? (
          <EmptyState
            icon={FiActivity}
            title="No prescriptions written yet"
            description="Prescriptions generated for consulting patients will appear under this list."
            actionText="Write First Prescription"
            onAction={() => setIsBuilding(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade">
            {prescriptions.map((pres) => (
              <Card
                key={pres._id}
                hoverable
                onClick={() => openDetailModal(pres)}
                className="border border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-3.5 items-center pb-4 border-b border-slate-800/60">
                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                      <FiActivity className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-100 text-sm">
                        Prescription for {pres.patientId?.firstName} {pres.patientId?.lastName}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Email: {pres.patientId?.email}
                      </p>
                    </div>
                  </div>

                  <div className="py-5 space-y-3">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>Date Issued</span>
                      <span className="text-slate-200 font-medium">
                        {new Date(pres.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>Medicines</span>
                      <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/20">
                        {pres.medicines.length} Items
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-800/40">
                  <span className="text-xs text-cyan-400 font-bold uppercase hover:underline">
                    View Details
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {/* Prescription Detail Modal */}
      <Modal
        isOpen={detailModal}
        onClose={() => setDetailModal(false)}
        title="Prescription Details"
        size="lg"
      >
        {activePrescription && (
          <div className="space-y-6 printable-area">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-100 text-left">
                  Dr. {activePrescription.doctorId?.firstName || user?.firstName} {activePrescription.doctorId?.lastName || user?.lastName}
                </h2>
                <p className="text-xs text-cyan-400 font-medium text-left">
                  {activePrescription.doctorId?.specialization || user?.specialization}
                </p>
                <p className="text-[10px] text-slate-500 mt-1 text-left">
                  License: MC-2026-{activePrescription.doctorId?._id?.substring(18) || user?._id?.substring(18)}
                </p>
              </div>

              <div className="text-right">
                <h4 className="text-xs font-semibold text-slate-400 uppercase">Patient Copy</h4>
                <p className="text-xs text-slate-200 font-medium mt-1">
                  Name: {activePrescription.patientId?.firstName} {activePrescription.patientId?.lastName}
                </p>
                <p className="text-[10px] text-slate-450 mt-0.5">
                  Date: {new Date(activePrescription.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Medicines List Table */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3 text-left">
                Prescribed Medicines
              </h4>
              
              <div className="overflow-x-auto border border-slate-800 rounded-2xl bg-slate-900/10">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-800/40 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                      <th className="p-4">Medicine Name</th>
                      <th className="p-4">Dosage</th>
                      <th className="p-4">Frequency</th>
                      <th className="p-4">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {activePrescription.medicines.map((med, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/10 text-slate-300">
                        <td className="p-4 font-semibold text-slate-100">{med.name}</td>
                        <td className="p-4">{med.dosage}</td>
                        <td className="p-4">{med.frequency}</td>
                        <td className="p-4">{med.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Advisory notes */}
            {activePrescription.notes && (
              <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl text-left">
                <h5 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-1.5">
                  Advisory Notes
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{activePrescription.notes}"
                </p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/40 no-print">
              <Button variant="secondary" onClick={() => setDetailModal(false)}>
                Close
              </Button>
              <Button onClick={() => window.print()} icon={FiFileText}>
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DoctorPrescriptions;
