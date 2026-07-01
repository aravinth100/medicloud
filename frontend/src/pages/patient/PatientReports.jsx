import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import EmptyState from '../../components/ui/EmptyState';
import { FiFileText, FiUpload, FiDownload, FiTrash2, FiPlusCircle, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const PatientReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Upload modal states
  const [uploadModal, setUploadModal] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    category: 'Lab Result',
  });
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await API.get('/reports');
      setReports(res.data.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load medical reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only PDF, JPG, JPEG, and PNG files are allowed');
        setSelectedFile(null);
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Maximum file size is 5MB');
        setSelectedFile(null);
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadForm.title || !selectedFile) {
      toast.error('Please enter a title and select a valid file');
      return;
    }

    setUploadLoading(true);
    const formData = new FormData();
    formData.append('title', uploadForm.title);
    formData.append('category', uploadForm.category);
    formData.append('file', selectedFile);

    try {
      const res = await API.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        toast.success('Medical report uploaded successfully');
        setUploadModal(false);
        setUploadForm({ title: '', category: 'Lab Result' });
        setSelectedFile(null);
        fetchReports();
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to upload report file';
      toast.error(msg);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDownload = (id, title, fileType) => {
    // We can open the file url in a new tab or trigger API download
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const url = `${backendUrl}/api/reports/${id}/download`;
    // Create hidden download link to preserve name
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.setAttribute('download', `${title}.${fileType}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this report?')) return;

    try {
      await API.delete(`/reports/${id}`);
      toast.success('Report deleted successfully');
      fetchReports();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete report');
    }
  };

  const getReportPreview = (url) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    return `${backendUrl}${url}`;
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
            Medical Reports
          </h1>
          <p className="text-sm text-slate-400">
            Store and view your lab results, imaging scans, and clinical summaries in a secure space
          </p>
        </div>
        <Button onClick={() => setUploadModal(true)} icon={FiUpload}>
          Upload Report
        </Button>
      </div>

      {/* List */}
      {loading ? (
        <Loader text="Retrieving medical files..." />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No medical reports"
          description="Keep your doctors informed. Upload your recent blood tests, prescriptions or MRI scans."
          actionText="Upload First Report"
          onAction={() => setUploadModal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                  Preview
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="px-3"
                  onClick={() => handleDownload(rep._id, rep.title, rep.fileType)}
                  icon={FiDownload}
                />
                <Button
                  variant="danger"
                  size="sm"
                  className="px-3 text-rose-400 hover:text-white"
                  onClick={() => handleDelete(rep._id)}
                  icon={FiTrash2}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={uploadModal}
        onClose={() => setUploadModal(false)}
        title="Upload Medical Document"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-5">
          <Input
            label="Document Title"
            name="title"
            placeholder="e.g. CBC Blood Test Report"
            value={uploadForm.title}
            onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="category" className="text-xs font-semibold tracking-wide text-slate-400">
              Report Category
            </label>
            <select
              id="category"
              name="category"
              value={uploadForm.category}
              onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
              className="w-full py-3 px-4 bg-slate-800/40 text-slate-100 border border-slate-700/60 rounded-xl outline-none focus:border-cyan-400 backdrop-blur-md focus:ring-2 focus:ring-cyan-400/20 text-sm"
            >
              <option value="Lab Result">Lab Result</option>
              <option value="Radiology">Radiology (X-Ray, MRI, CT)</option>
              <option value="Prescription">Prescription</option>
              <option value="Discharge Summary">Discharge Summary</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-400">
              Select Document File
            </span>
            <div className="relative border border-dashed border-slate-700/80 rounded-2xl p-6 bg-slate-900/10 hover:bg-slate-900/30 transition flex flex-col items-center justify-center gap-2 text-center">
              <FiUpload className="w-8 h-8 text-cyan-400 animate-bounce" />
              <div className="text-xs text-slate-300">
                <span className="text-cyan-400 font-semibold cursor-pointer">Click to browse</span> or drag files here
              </div>
              <p className="text-[10px] text-slate-500">PDF, PNG, JPG, or JPEG up to 5MB</p>
              <input
                type="file"
                name="file"
                onChange={handleFileChange}
                required
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept=".pdf,.png,.jpg,.jpeg"
              />
            </div>
            {selectedFile && (
              <div className="p-3 bg-cyan-950/20 border border-cyan-800/30 rounded-xl flex items-center justify-between text-xs">
                <span className="text-cyan-400 font-medium truncate max-w-[80%]">
                  {selectedFile.name}
                </span>
                <span className="text-slate-500 font-semibold shrink-0">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setUploadModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={uploadLoading}>
              Upload Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientReports;
