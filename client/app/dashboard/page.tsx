'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Document, Page, pdfjs } from 'react-pdf';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';

import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type Party = { role: string; rawNameTamil: string; translatedNameEnglish: string | null };
type Property = { surveyNo: string; plotNo: string | null; extent: string | null; villageName: string | null };
type TransactionRow = {
  id: string;
  documentNo: string;
  executionDate: string;
  registrationDate: string;
  natureOfDeed: string | null;
  parties: Party[];
  properties: Property[];
};

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [searchSurvey, setSearchSurvey] = useState('');
  const [searchBuyer, setSearchBuyer] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);

  useEffect(() => {
    const t = localStorage.getItem('token');
    setToken(t);
    if (!t) {
      router.push('/');
      return;
    }
  }, [router]);

  const fetchTransactions = useMemo(
    () => async () => {
      const params = new URLSearchParams();
      if (searchSurvey) params.set('surveyNo', searchSurvey);
      if (searchBuyer) params.set('buyerName', searchBuyer);
      const url = `${API_URL}/transactions?${params.toString()}`;
      const res = await fetch(url, { headers: getAuthHeaders() });
      if (res.status === 401) {
        router.push('/');
        return;
      }
      const data = await res.json();
      setTransactions(Array.isArray(data) ? data : []);
    },
    [searchSurvey, searchBuyer, router]
  );

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetchTransactions().finally(() => setLoading(false));
  }, [token, fetchTransactions]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadFile || !token) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', uploadFile);
      const res = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (res.status === 401) {
        router.push('/');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setPdfUrl(URL.createObjectURL(uploadFile));
        await fetchTransactions();
      }
    } finally {
      setUploading(false);
    }
  }

  const sellers = (row: TransactionRow) =>
    row.parties?.filter((p) => p.role === 'EXECUTANT').map((p) => p.translatedNameEnglish || p.rawNameTamil).join(', ') || '';
  const buyers = (row: TransactionRow) =>
    row.parties?.filter((p) => p.role === 'CLAIMANT').map((p) => p.translatedNameEnglish || p.rawNameTamil).join(', ') || '';
  const surveyNos = (row: TransactionRow) =>
    row.properties?.map((p) => p.surveyNo).filter(Boolean).join(', ') || '';

  const columnHelper = createColumnHelper<TransactionRow>();
  const columns = [
    columnHelper.accessor('documentNo', { header: 'Doc No', cell: (c) => c.getValue() }),
    columnHelper.accessor('executionDate', { header: 'Date', cell: (c) => c.getValue() }),
    columnHelper.accessor(row => sellers(row), { id: 'seller', header: 'Seller (Eng)', cell: (c) => c.getValue() }),
    columnHelper.accessor(row => buyers(row), { id: 'buyer', header: 'Buyer (Eng)', cell: (c) => c.getValue() }),
    columnHelper.accessor(row => surveyNos(row), { id: 'surveyNo', header: 'Survey No', cell: (c) => c.getValue() }),
  ];

  const table = useReactTable({
    data: transactions,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border)] bg-[var(--card)] px-4 py-3 flex items-center justify-between">
        <h1 className="font-semibold">EC Transaction Viewer</h1>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            router.push('/');
          }}
          className="text-sm text-[var(--muted)] hover:text-[var(--text)]"
        >
          Logout
        </button>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 overflow-hidden">
        {/* Left: PDF viewer */}
        <div className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="px-4 py-2 border-b border-[var(--border)] flex items-center gap-2">
            <form onSubmit={handleUpload} className="flex items-center gap-2 flex-1">
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="text-sm text-[var(--muted)]"
              />
              <button
                type="submit"
                disabled={!uploadFile || uploading}
                className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                {uploading ? 'Uploading…' : 'Upload PDF'}
              </button>
            </form>
          </div>
          <div className="flex-1 overflow-auto p-2 min-h-[400px] flex justify-center">
            {pdfUrl ? (
              <Document file={pdfUrl} onLoadError={(e) => console.error(e)}>
                <Page pageNumber={1} width={Math.min(400, typeof window !== 'undefined' ? window.innerWidth / 2 : 400)} />
              </Document>
            ) : (
              <p className="text-[var(--muted)] self-center">Upload a PDF to preview</p>
            )}
          </div>
        </div>

        {/* Right: Data table */}
        <div className="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="px-4 py-2 border-b border-[var(--border)] flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Survey No"
              value={searchSurvey}
              onChange={(e) => setSearchSurvey(e.target.value)}
              className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-sm w-28"
            />
            <input
              type="text"
              placeholder="Buyer name"
              value={searchBuyer}
              onChange={(e) => setSearchBuyer(e.target.value)}
              className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-sm w-36"
            />
            <button
              onClick={() => fetchTransactions()}
              className="rounded bg-[var(--accent)] px-3 py-1 text-sm text-white hover:bg-[var(--accent-hover)]"
            >
              Search
            </button>
          </div>
          <div className="flex-1 overflow-auto">
            {loading ? (
              <p className="p-4 text-[var(--muted)]">Loading…</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  {table.getHeaderGroups().map((hg) => (
                    <tr key={hg.id} className="border-b border-[var(--border)]">
                      {hg.headers.map((h) => (
                        <th key={h.id} className="text-left p-2 text-[var(--muted)] font-medium">
                          {flexRender(h.column.columnDef.header, h.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="border-b border-[var(--border)] hover:bg-[var(--border)]/30">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="p-2">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!loading && transactions.length === 0 && (
              <p className="p-4 text-[var(--muted)]">No transactions. Upload an EC PDF to populate data.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
