import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiFileText, FiDownload, FiUser, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DoctorReports = () => {
  const [reports, setReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch appointments to extract patients list
      const appointmentsRes = await API.get('/appointments');
      const uniquePatientsMap = {};
      appointmentsRes.data.data.forEach((appt) => {
        if (appt.patientId) {
          uniquePatientsMap[appt.patientId._id] = appt.patientId;
        }
      });
      const patientsList = Object.values(uniquePatientsMap);
      setPatients(patientsList);

      // Fetch reports based on filter query
      const reportsUrl = selectedPatientId ? `/reports?patientId=${selectedPatientId}` : '/reports';
      const reportsRes = await API.get(reportsUrl);
      setReports(reportsRes.data.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load clinical report lists');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedPatientId]);

  const handleDownload = (id, title, fileType) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const url = `${backendUrl}/api/reports/${id}/download`;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.setAttribute('download', `${title}.${fileType}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getReportPreview = (url) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    return `${backendUrl}${url}`;
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
          Patient Reports Access
        </h1>
        <p className="text-sm text-slate-400">
          Select consultation patients to examine uploaded lab results, diagnostics, and summaries
        </p>
      </div>

      {/* Selector card */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col sm:flex-row gap-4 justify-between items-center max-w-xl">
        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="patientFilter" className="text-xs font-semibold tracking-wide text-slate-400">
            Filter by Patient
          </label>
          <select
            id="patientFilter"
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm"
          >
            <option value="">Show All Uploads</option>
            {patients.map((p) => (
              <option key={p._id} value={p._id}>
                {p.firstName} {p.lastName} ({p.email})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <Loader text="Retrieving clinical records..." />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No reports available"
          description={
            selectedPatientId
              ? 'This patient has not uploaded any medical documents yet.'
              : 'There are no uploads to list at the moment.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade">
          {reports.map((rep) => (
            <Card key={rep._id} hoverable={false} className="border border-slate-800 flex flex-col justify-between h-full relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div>
                <div className="flex gap-3.5 items-start">
                  <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400 shrink-0">
                    <FiFileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-100 text-sm leading-snug line-clamp-2">
                      {rep.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {rep.category}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900/30 border border-slate-850 p-3.5 rounded-xl text-[10px] space-y-1.5 mt-5 text-slate-400">
                  <div className="flex justify-between">
                    <span>Patient Name</span>
                    <span className="text-slate-300 font-semibold truncate max-w-[60%]">
                      {rep.patientId?.firstName} {rep.patientId?.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Uploaded on</span>
                    <span className="text-slate-300 font-semibold">
                      {new Date(rep.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>File Type</span>
                    <span className="text-slate-300 uppercase font-semibold">{rep.fileType}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 mt-6 pt-4 border-t border-slate-800/60 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-[11px]"
                  onClick={() => window.open(getReportPreview(rep.fileUrl), '_blank')}
                >
                  Preview Document
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="px-3.5"
                  onClick={() => handleDownload(rep._id, rep.title, rep.fileType)}
                  icon={FiDownload}
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorReports;
