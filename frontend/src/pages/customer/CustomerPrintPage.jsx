import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Upload,
  FileText,
  Trash2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  Printer,
} from 'lucide-react';
import { CustomerLayout } from '../../layouts/CustomerLayout';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Stepper } from '../../components/Stepper';
import { saveDraft, loadDraft, clearDraft } from '../../utils/draftStorage';

const STEPS = ['Upload', 'Settings', 'Preview', 'Done'];
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE_MB = 50;
const MAX_FILES = 10;

const DEFAULT_SETTINGS = {
  colorMode: 'BW',
  paperSize: 'A4',
  copies: 1,
  pageRangeType: 'ALL',
  pageRange: '',
  printSides: 'SINGLE',
  orientation: 'AUTO',
  pagesPerSheet: 1,
  scaling: 'FIT',
  customScale: 100,
};

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CustomerPrintPage() {
  const { shopCode = 'SHOP001' } = useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [files, setFiles] = useState([]);
  const file = files[0] || null;
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsError, setSettingsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedJob, setSubmittedJob] = useState(null);
  const [shopInfo, setShopInfo] = useState(null);
  const [shopError, setShopError] = useState('');

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

  useEffect(() => {
    let active = true;
    setShopError('');
    try {
      sessionStorage.setItem('printease_last_shop', shopCode);
    } catch {}
    fetch(`${apiBase}/shops/public/${encodeURIComponent(shopCode)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Shop not found');
        if (active) setShopInfo(data.shop);
      })
      .catch((err) => {
        if (active) {
          setShopInfo(null);
          setShopError(err.message);
        }
      });
    return () => {
      active = false;
    };
  }, [apiBase, shopCode]);

  // Restore saved files & settings after mobile refresh
  useEffect(() => {
    let active = true;
    loadDraft().then((draft) => {
      if (!active || !draft || draft.shopCode !== shopCode) return;
      if (Array.isArray(draft.files) && draft.files.length) setFiles(draft.files);
      else if (draft.file) setFiles([draft.file]);
      if (draft.settings) setSettings((prev) => ({ ...prev, ...draft.settings }));
    });
    return () => {
      active = false;
    };
  }, [shopCode]);

  // Persist files & settings whenever they change
  useEffect(() => {
    if (files.length > 0) {
      saveDraft({ files, settings, shopCode });
    }
  }, [files, settings, shopCode]);

  useEffect(() => {
    if (step !== 4 || !submittedJob?.trackingToken) return;
    const timer = setTimeout(() => {
      navigate(`/track/${submittedJob.trackingToken}`);
    }, 3000);
    return () => clearTimeout(timer);
  }, [step, submittedJob, navigate]);

  const filePreviewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  const handleFilesSelect = (selectedList) => {
    setUploadError('');
    const incoming = Array.from(selectedList || []);
    if (!incoming.length) return;

    const valid = [];
    for (const f of incoming) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        setUploadError(`Unsupported file "${f.name}". Only PDF, JPG, JPEG, and PNG are allowed.`);
        return;
      }
      if (f.size > MAX_SIZE_MB * 1024 * 1024) {
        setUploadError(`"${f.name}" exceeds ${MAX_SIZE_MB} MB limit.`);
        return;
      }
      valid.push(f);
    }

    setFiles((prev) => {
      const merged = [...prev, ...valid];
      if (merged.length > MAX_FILES) {
        setUploadError(`You can upload up to ${MAX_FILES} files at once.`);
        return prev;
      }
      return merged;
    });
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) clearDraft();
      return next;
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFilesSelect(e.dataTransfer.files);
  };

  const validateSettings = () => {
    setSettingsError('');
    if (settings.copies < 1 || settings.copies > 99) {
      setSettingsError('Copies must be between 1 and 99.');
      return false;
    }
    if (settings.pageRangeType === 'CUSTOM') {
      const cleaned = settings.pageRange.trim();
      if (!/^(\d+(-\d+)?)(,\s*\d+(-\d+)?)*$/.test(cleaned)) {
        setSettingsError('Enter a valid page range, e.g. 1-5, 8, 10-12.');
        return false;
      }
    }
    if (settings.scaling === 'CUSTOM' && (settings.customScale < 25 || settings.customScale > 200)) {
      setSettingsError('Custom scale must be between 25% and 200%.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (submitting || files.length === 0) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const settingsPayload = JSON.stringify({
        colorMode: settings.colorMode,
        paperSize: settings.paperSize.toUpperCase(),
        copies: settings.copies,
        pageRange: settings.pageRangeType === 'ALL' ? 'ALL' : settings.pageRange.trim(),
        printSides: settings.printSides,
        orientation: settings.orientation,
        pagesPerSheet: settings.pagesPerSheet,
        scaling: settings.scaling,
        customScalePct: settings.scaling === 'CUSTOM' ? settings.customScale : undefined,
      });

      let lastJob = null;
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        formData.append('shopCode', shopCode);
        formData.append('settings', settingsPayload);

        const idempotencyKey = `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 10)}`;
        const res = await fetch(`${apiBase}/jobs`, {
          method: 'POST',
          headers: { 'Idempotency-Key': idempotencyKey },
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed to submit ${files[i].name}`);
        }
        lastJob = data;
      }

      clearDraft();
      setSubmittedJob({ jobCode: lastJob.jobCode, trackingToken: lastJob.trackingToken });
      navigate(`/track/${lastJob.trackingToken}`);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <CustomerLayout shopCode={shopCode} shopName={shopInfo?.name || `Print Shop (${shopCode})`}>
      {shopError && (
        <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{shopError}</span>
        </div>
      )}
      <div className="mb-6">
        <Stepper steps={STEPS} currentStep={step} />
      </div>

      {/* Step 1: Upload */}
      {step === 1 && (
        <Card className="p-5 sm:p-6">
          <div className="mb-4">
            <h1 className="text-xl font-bold text-dark">Upload Your Document</h1>
            <p className="text-sm text-slate-500 mt-1">
              Supports PDF, JPG, JPEG, and PNG (up to {MAX_FILES} files, {MAX_SIZE_MB} MB each).
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
              dragActive
                ? 'border-primary bg-primary-light'
                : 'border-slate-300 bg-slate-50/70 hover:border-primary/60'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-3 text-primary shadow-sm">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-dark">Drag and drop your file here</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">or browse from your device</p>
            <label className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-medium cursor-pointer transition-colors">
              Choose Files ({files.length}/{MAX_FILES})
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => {
                  handleFilesSelect(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {uploadError && (
            <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {files.length > 0 && (
            <div className="mt-4 space-y-2.5">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-primary-light border border-[#7FE0C2]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-dark truncate">{f.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(f.size)} &bull; {f.type === 'application/pdf' ? 'PDF Document' : 'Image File'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(idx)}
                    className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-white transition-colors"
                    aria-label="Remove file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button size="lg" disabled={files.length === 0} onClick={() => setStep(2)} className="w-full sm:w-auto">
              Continue to Print Settings
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Print Configuration */}
      {step === 2 && (
        <Card className="p-5 sm:p-6">
          <div className="mb-5">
            <h1 className="text-xl font-bold text-dark">Print Settings</h1>
            <p className="text-sm text-slate-500 mt-1">
              Customize how <span className="font-medium text-dark">{file?.name}</span> will be printed.
            </p>
          </div>

          <div className="space-y-5">
            {/* Color Mode */}
            <div>
              <label className="block text-sm font-medium text-dark mb-2">Print Color</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'BW', label: 'Black & White' },
                  { value: 'COLOR', label: 'Color' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSetting('colorMode', opt.value)}
                    className={`p-3 rounded-xl border text-sm font-medium transition-colors ${
                      settings.colorMode === opt.value
                        ? 'border-primary bg-primary-light text-primary'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Paper Size & Copies */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-1.5">Paper Size</label>
                <select
                  value={settings.paperSize}
                  onChange={(e) => updateSetting('paperSize', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {['A4', 'A3', 'A5', 'Letter', 'Legal'].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark mb-1.5">Copies</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={settings.copies}
                  onChange={(e) => updateSetting('copies', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            {/* Page Range */}
            <div>
              <label className="block text-sm font-medium text-dark mb-2">Page Range</label>
              <div className="flex gap-3 mb-2">
                {[
                  { value: 'ALL', label: 'All Pages' },
                  { value: 'CUSTOM', label: 'Custom Range' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSetting('pageRangeType', opt.value)}
                    className={`flex-1 p-2.5 rounded-xl border text-sm font-medium transition-colors ${
                      settings.pageRangeType === opt.value
                        ? 'border-primary bg-primary-light text-primary'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {settings.pageRangeType === 'CUSTOM' && (
                <input
                  type="text"
                  placeholder="e.g. 1-5, 8, 10-12"
                  value={settings.pageRange}
                  onChange={(e) => updateSetting('pageRange', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              )}
            </div>

            {/* Print Sides & Orientation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-1.5">Print Sides</label>
                <select
                  value={settings.printSides}
                  onChange={(e) => updateSetting('printSides', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="SINGLE">Single-sided</option>
                  <option value="DOUBLE">Double-sided</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark mb-1.5">Orientation</label>
                <select
                  value={settings.orientation}
                  onChange={(e) => updateSetting('orientation', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="PORTRAIT">Portrait</option>
                  <option value="LANDSCAPE">Landscape</option>
                  <option value="AUTO">Auto</option>
                </select>
              </div>
            </div>

            {/* Pages Per Sheet & Scaling */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-1.5">Pages Per Sheet</label>
                <select
                  value={settings.pagesPerSheet}
                  onChange={(e) => updateSetting('pagesPerSheet', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {[1, 2, 4, 6, 9].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'page' : 'pages'} per sheet
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark mb-1.5">Scaling</label>
                <select
                  value={settings.scaling}
                  onChange={(e) => updateSetting('scaling', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="FIT">Fit to paper</option>
                  <option value="ACTUAL">Actual size</option>
                  <option value="CUSTOM">Custom scaling</option>
                </select>
              </div>
            </div>

            {settings.scaling === 'CUSTOM' && (
              <div>
                <label className="block text-sm font-medium text-dark mb-1.5">Custom Scale (%)</label>
                <input
                  type="number"
                  min={25}
                  max={200}
                  value={settings.customScale}
                  onChange={(e) => updateSetting('customScale', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            )}
          </div>

          {settingsError && (
            <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{settingsError}</span>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 justify-between">
            <Button variant="secondary" onClick={() => setStep(1)}>
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button
              size="lg"
              onClick={() => {
                if (validateSettings()) setStep(3);
              }}
            >
              Preview Print Output
              <Eye className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 3: Preview & Submit */}
      {step === 3 && (
        <Card className="p-5 sm:p-6">
          <div className="mb-4">
            <h1 className="text-xl font-bold text-dark">Review & Submit</h1>
            <p className="text-sm text-slate-500 mt-1">
              Confirm your document preview and print settings before submitting.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 mb-5 flex items-center justify-center min-h-[200px]">
            {file?.type?.startsWith('image/') && filePreviewUrl ? (
              <img
                src={filePreviewUrl}
                alt="Document preview"
                className={`max-h-64 rounded-lg shadow-sm object-contain ${
                  settings.colorMode === 'BW' ? 'grayscale' : ''
                }`}
              />
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium text-dark">{file?.name}</p>
                <p className="text-xs text-slate-500 mt-1">
                  Document attached and ready to print with your selected settings.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm mb-5">
            {[
              ['Color', settings.colorMode === 'BW' ? 'Black & White' : 'Color'],
              ['Paper Size', settings.paperSize],
              ['Copies', settings.copies],
              ['Pages', settings.pageRangeType === 'ALL' ? 'All Pages' : settings.pageRange],
              ['Sides', settings.printSides === 'SINGLE' ? 'Single-sided' : 'Double-sided'],
              ['Orientation', settings.orientation],
              ['Per Sheet', `${settings.pagesPerSheet} / sheet`],
              ['Scaling', settings.scaling === 'CUSTOM' ? `${settings.customScale}%` : settings.scaling],
            ].map(([label, value]) => (
              <div key={label} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">{label}</div>
                <div className="font-semibold text-dark mt-0.5">{value}</div>
              </div>
            ))}
          </div>

          {submitError && (
            <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-3 justify-between">
            <Button variant="secondary" onClick={() => setStep(2)}>
              <ArrowLeft className="w-4 h-4" />
              Edit Settings
            </Button>
            <Button size="lg" disabled={submitting} onClick={handleSubmit}>
              <Printer className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'SUBMIT PRINT REQUEST'}
            </Button>
          </div>
        </Card>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && submittedJob && (
        <Card className="p-6 sm:p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-green-50 text-success flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <Badge variant="success" className="mb-3">Request Submitted</Badge>
          <h1 className="text-2xl font-bold text-dark">Print Request Sent!</h1>
          <p className="text-sm text-slate-500 mt-2">
            Show this job ID at the counter or track its live status below.
          </p>
          <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 inline-block">
            <div className="text-xs text-slate-500 uppercase tracking-wide">Job ID</div>
            <div className="text-2xl font-mono font-bold text-dark mt-0.5">{submittedJob.jobCode}</div>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" onClick={() => navigate(`/track/${submittedJob.trackingToken}`)}>
              Track Print Status
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                setFile(null);
                setSettings(DEFAULT_SETTINGS);
                setSubmittedJob(null);
                setStep(1);
              }}
            >
              Print Another Document
            </Button>
          </div>
        </Card>
      )}
    </CustomerLayout>
  );
}
