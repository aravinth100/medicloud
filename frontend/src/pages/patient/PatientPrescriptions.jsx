import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiActivity, FiUser, FiCalendar, FiDownload, FiPrinter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const PatientPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Detail Modal states
  const [detailModal, setDetailModal] = useState(false);
  const [activePrescription, setActivePrescription] = useState(null);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await API.get('/prescriptions');
      setPrescriptions(res.data.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load prescriptions list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const openDetailModal = (pres) => {
    setActivePrescription(pres);
    setDetailModal(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
          My Prescriptions
        </h1>
        <p className="text-sm text-slate-400">
          View dosage lists, instructions, and advisory comments issued by your consulting doctors
        </p>
      </div>

      {/* List */}
      {loading ? (
        <Loader text="Loading prescription cards..." />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={FiActivity}
          title="No prescriptions found"
          description="Your medical record is empty. Consultations with active prescriptions will appear here."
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
                      Prescription by Dr. {pres.doctorId?.firstName} {pres.doctorId?.lastName}
                    </h3>
                    <p className="text-xs text-cyan-400 font-medium mt-0.5">
                      {pres.doctorId?.specialization}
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
                    <span>Medicines count</span>
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/20">
                      {pres.medicines.length} Items
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-800/40">
                <span className="text-xs text-cyan-400 font-bold uppercase hover:underline">
                  Open Prescription
                </span>
              </div>
            </Card>
          ))}
        </div>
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
            {/* Header info */}
            <div className="flex justify-between items-start border-b border-slate-800/60 pb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-100">
                  Dr. {activePrescription.doctorId?.firstName} {activePrescription.doctorId?.lastName}
                </h2>
                <p className="text-xs text-cyan-400 font-medium">
                  {activePrescription.doctorId?.specialization}
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  License: MC-2026-{activePrescription.doctorId?._id?.substring(18)}
                </p>
              </div>

              <div className="text-right">
                <h4 className="text-xs font-semibold text-slate-400 uppercase">Prescription Receipt</h4>
                <p className="text-xs text-slate-200 font-medium mt-1">
                  Date: {new Date(activePrescription.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Medicines list table */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3">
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
              <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl">
                <h5 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-1.5">
                  Doctor Advisory Notes
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{activePrescription.notes}"
                </p>
              </div>
            )}

            {/* Modal Controls */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/40 no-print">
              <Button variant="secondary" onClick={() => setDetailModal(false)}>
                Close
              </Button>
              <Button onClick={handlePrint} icon={FiPrinter}>
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientPrescriptions;
