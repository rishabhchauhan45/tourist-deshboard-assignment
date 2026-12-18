import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { WelcomeBanner } from '../components/common/WelcomeBanner';
import { SummaryCards } from '../components/vendors/SummaryCards';
import { VendorFilters } from '../components/vendors/VendorFilters';
import { VendorTable } from '../components/vendors/VendorTable';
import { VendorQuickPreviewDrawer } from '../components/vendors/VendorQuickPreviewDrawer';
import VendorProfile from './VendorProfile';
import { useDebounce } from '../hooks/useDebounce';
import { useLatestRequest } from '../hooks/useLatestRequest';
import { useToast } from '../context/ToastContext';
import { fetchFilteredVendorsForExport, fetchVendors } from '../services/vendorService';
import { exportVendorsToCsvAsync } from '../utils/csvExport';

export default function Vendors() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const selectedVendorId = searchParams.get('id');

  const urlSearch = searchParams.get('search') || '';
  const status = searchParams.get('status') || 'all';
  const hasTreks = searchParams.get('has_treks') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const showTest = searchParams.get('show_test') === 'true';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchInput, 400);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    if (selectedVendorId) return;
    if (debouncedSearch === urlSearch) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) {
      next.set('search', debouncedSearch.trim());
    } else {
      next.delete('search');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, selectedVendorId]);

  const [listData, setListData] = useState({
    items: [],
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
    summaryCounts: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportState, setExportState] = useState({ exporting: false, progress: 0 });
  const [previewVendor, setPreviewVendor] = useState(null);
  const { startRequest, isCurrent } = useLatestRequest();

  const loadVendors = useCallback(async () => {
    if (selectedVendorId) return;
    const { requestId, signal } = startRequest();
    setLoading(true);
    setError('');
    try {
      const res = await fetchVendors(
        {
          search: urlSearch,
          status,
          has_treks: hasTreks,
          sort,
          show_test: showTest,
          page,
          limit: 20,
        },
        signal
      );
      if (!isCurrent(requestId)) return;
      if (res.success) {
        setListData(res.data);
      } else {
        setError(res.message);
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (isCurrent(requestId)) setError('Failed to fetch vendor directory.');
    } finally {
      if (isCurrent(requestId)) setLoading(false);
    }
  }, [selectedVendorId, urlSearch, status, hasTreks, sort, showTest, page, startRequest, isCurrent]);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const updateParam = (key, value, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    if (value === undefined || value === null || value === '' || value === 'all' || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const handleOpenVendor = (id, tab) => {
    setPreviewVendor(null);
    const currentListSearch = searchParams.toString() ? `?${searchParams.toString()}` : '';
    try {
      sessionStorage.setItem('aorbo_vendor_list_search', currentListSearch);
    } catch {
      // ignore storage errors
    }
    const tabParam = tab ? `&tab=${encodeURIComponent(tab)}` : '';
    navigate(`/vendors?id=${encodeURIComponent(id)}${tabParam}`, {
      state: { listSearch: currentListSearch },
    });
  };

  const handleExportCsv = async () => {
    if (exportState.exporting) return;
    setExportState({ exporting: true, progress: 5 });
    try {
      const res = await fetchFilteredVendorsForExport({
        search: urlSearch,
        status,
        has_treks: hasTreks,
        sort,
        show_test: showTest,
      });
      if (res.success) {
        const exportedCount = await exportVendorsToCsvAsync(res.data, {
          filename: `aorbo-vendors-${status}-${new Date().toISOString().slice(0, 10)}.csv`,
          onProgress: (progress) => setExportState({ exporting: true, progress }),
        });
        showToast({
          title: 'CSV Export Ready',
          message: `Downloaded ${exportedCount} filtered partner records.`,
          type: 'success',
        });
      }
    } finally {
      setExportState({ exporting: false, progress: 0 });
    }
  };

  if (selectedVendorId) {
    return <VendorProfile vendorId={selectedVendorId} />;
  }

  return (
    <div className="space-y-6">
      <WelcomeBanner
        useVideo
        title="Vendor Management"
        subtitle="Manage Himalayan trekking partners, verify mountain safety compliance, and oversee marketplace payouts."
      />

      <SummaryCards
        counts={listData.summaryCounts}
        activeStatus={status}
        onSelectStatus={(nextStatus) => updateParam('status', nextStatus)}
        loading={loading}
      />

      <VendorFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        status={status}
        onStatusChange={(val) => updateParam('status', val)}
        hasTreks={hasTreks}
        onHasTreksChange={(val) => updateParam('has_treks', val)}
        sort={sort}
        onSortChange={(val) => updateParam('sort', val)}
        showTest={showTest}
        onShowTestChange={(checked) => updateParam('show_test', checked ? 'true' : false)}
        onResetFilters={handleResetFilters}
        onExportCsv={handleExportCsv}
        exportState={exportState}
        totalFiltered={listData.total}
      />

      <VendorTable
        vendors={listData.items}
        loading={loading}
        error={error}
        onRetry={loadVendors}
        onOpenVendor={(id) => handleOpenVendor(id)}
        onQuickPreview={(v) => setPreviewVendor(v)}
        page={listData.page}
        totalPages={listData.totalPages}
        total={listData.total}
        limit={listData.limit}
        onPageChange={(nextPage) => updateParam('page', nextPage, false)}
        onResetFilters={handleResetFilters}
      />

      <VendorQuickPreviewDrawer
        vendor={previewVendor}
        onClose={() => setPreviewVendor(null)}
        onOpenProfile={(id, tab) => handleOpenVendor(id, tab)}
      />
    </div>
  );
}
