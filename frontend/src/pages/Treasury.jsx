import { useEffect, useState } from "react";
import {
  Box, Typography, Paper, TextField, MenuItem, Button,
  Grid, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, CircularProgress,
  Alert, Snackbar, Chip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DownloadIcon from "@mui/icons-material/Download";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import axios from "../utils/axios";

const BRAND = "#9B1054";
const BRAND_LIGHT = "#f9eef4";
const BRAND_DARK = "#6e0039";

const TYPE_OPTIONS = [
  { value: "CREDIT", label: "Credit" },
  { value: "DEBIT", label: "Debit" },
];

const STATUS_COLOR = {
  PENDING:  { color: "#b45309", bg: "#fef3c7" },
  APPROVED: { color: "#2e7d32", bg: "#e8f5e9" },
  REJECTED: { color: "#c62828", bg: "#fce4ec" },
};

function normalizeListResponse(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

const emptyForm = {
  transaction_type: "CREDIT",
  amount: "",
  purpose: "",
  event: "",
  payer: "",
  notes: "",
  delete_receipt: false,
  delete_withdrawal: false,
  student_name: "",
  student_id: "",
};

const inputSx = {
  mb: 2,
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px",
    "&:hover fieldset": { borderColor: BRAND },
    "&.Mui-focused fieldset": { borderColor: BRAND },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: BRAND },
};

export default function Treasury() {
  const [transactions, setTransactions]   = useState([]);
  const [receipts, setReceipts]           = useState([]);
  const [withdrawals, setWithdrawals]     = useState([]);
  const [loading, setLoading]             = useState(false);
  const [submitting, setSubmitting]       = useState(false);
  const [editing, setEditing]             = useState(null);
  const [showForm, setShowForm]           = useState(false);
  const [form, setForm]                   = useState(emptyForm);
  const [error, setError]                 = useState("");
  const [success, setSuccess]             = useState("");

  // ── helpers ──────────────────────────────────────────────────────────────
  const getReceipt    = (txId) => receipts.find((r) => r.transaction === txId);
  const getWithdrawal = (txId) => withdrawals.find((w) => w.transaction === txId);

  // Returns true only if the row exists AND has an actual file stored
  const hasReceiptFile    = (txId) => { const r = getReceipt(txId);    return !!(r && r.receipt_file); };
  const hasWithdrawalFile = (txId) => { const w = getWithdrawal(txId); return !!(w && w.withdrawal_file); };

  // ── initial load ──────────────────────────────────────────────────────────
  useEffect(() => {
    let ignore = false;
    const fetchAll = async () => {
      setLoading(true); setError("");
      try {
        const [txRes, receiptsRes, withdrawalsRes] = await Promise.all([
          axios.get("treasury/transactions/"),
          axios.get("treasury/receipts/"),
          axios.get("treasury/withdrawals/"),
        ]);
        if (!ignore) {
          setTransactions(normalizeListResponse(txRes.data));
          setReceipts(normalizeListResponse(receiptsRes.data));
          setWithdrawals(normalizeListResponse(withdrawalsRes.data));
        }
      } catch {
        if (!ignore) setError("Failed to load treasury data.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchAll();
    return () => { ignore = true; };
  }, []);

  // ── form helpers ──────────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError(""); setSuccess("");
  };

  const resetForm = () => { setForm(emptyForm); setEditing(null); setShowForm(false); };

  const buildPayload = () => ({
    transaction_type:   form.transaction_type,
    amount:             form.amount ? parseFloat(form.amount) : 0,
    purpose:            form.purpose.trim(),
    event:              form.event.trim()  || null,
    payer:              form.payer.trim()  || null,
    notes:              form.notes.trim()  || "",
    delete_receipt:     form.delete_receipt    || false,
    delete_withdrawal:  form.delete_withdrawal || false,
    student_name: form.student_name,
    student_id: form.student_id,
  });

  // ── sync receipt/withdrawal state from PATCH response ────────────────────
  const syncFilesFromResponse = (responseData) => {
    const { _receipt, _withdrawal } = responseData;

    if (_receipt !== undefined) {
      setReceipts((prev) => {
        const exists = prev.find((r) => r.id === _receipt?.id || r.transaction === _receipt?.transaction);
        if (!_receipt) return prev; // shouldn't happen but guard
        return exists
          ? prev.map((r) => (r.id === _receipt.id ? _receipt : r))
          : [...prev, _receipt];
      });
    }

    if (_withdrawal !== undefined) {
      setWithdrawals((prev) => {
        const exists = prev.find((w) => w.id === _withdrawal?.id || w.transaction === _withdrawal?.transaction);
        if (!_withdrawal) return prev;
        return exists
          ? prev.map((w) => (w.id === _withdrawal.id ? _withdrawal : w))
          : [...prev, _withdrawal];
      });
    }
  };

  // ── submit (create / update) ──────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    const payload = buildPayload();
    try {
      if (editing) {
        const res = await axios.patch(`treasury/transactions/${editing.id}/`, payload);
        setTransactions((prev) => prev.map((tx) => (tx.id === editing.id ? res.data : tx)));
        syncFilesFromResponse(res.data);
        setSuccess("Transaction updated.");
      } else {
        const res = await axios.post("treasury/transactions/", payload);
        setTransactions((prev) => [res.data, ...prev]);
        // Backend signal auto-creates receipt + withdrawal — re-fetch both
        const [receiptsRes, withdrawalsRes] = await Promise.all([
          axios.get("treasury/receipts/"),
          axios.get("treasury/withdrawals/"),
        ]);
        setReceipts(normalizeListResponse(receiptsRes.data));
        setWithdrawals(normalizeListResponse(withdrawalsRes.data));
        setSuccess("Transaction created.");
      }
      resetForm();
    } catch {
      setError("Failed to save transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (tx) => {
    setShowForm(true);
    setEditing(tx);
    setForm({
      ...emptyForm,
      transaction_type: tx.transaction_type || "CREDIT",
      amount:           tx.amount != null ? String(tx.amount) : "",
      purpose:          tx.purpose || tx.description || "",
      event:            tx.event  || "",
      payer:            tx.payer  || "",
      notes:            tx.notes  || "",
      student_name: tx.student_name || "",
      student_id: tx.student_id || "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    setError(""); setSuccess("");
    try {
      await axios.delete(`treasury/transactions/${id}/`);
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      setReceipts((prev)     => prev.filter((r)  => r.transaction !== id));
      setWithdrawals((prev)  => prev.filter((w)  => w.transaction !== id));
      if (editing?.id === id) resetForm();
      setSuccess("Transaction deleted.");
    } catch {
      setError("Failed to delete transaction.");
    }
  };

  // ── file uploads (from table row) ─────────────────────────────────────────
  const handleUploadReceipt = async (transactionId, file) => {
    try {
      const formData = new FormData();
      formData.append("transaction", transactionId);
      formData.append("receipt_file", file);

      // If a Receipt row already exists (file was deleted), use PATCH; otherwise POST
      const existing = getReceipt(transactionId);
      const res = existing
        ? await axios.patch(`treasury/receipts/${existing.id}/`, formData, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.post("treasury/receipts/", formData, { headers: { "Content-Type": "multipart/form-data" } });

      setReceipts((prev) =>
        existing
          ? prev.map((r) => (r.transaction === transactionId ? res.data : r))
          : [...prev, res.data]
      );
      setSuccess("Receipt uploaded.");
    } catch {
      setError("Failed to upload receipt.");
    }
  };

  const handleUploadWithdrawal = async (transactionId, file) => {
    try {
      const formData = new FormData();
      formData.append("transaction", transactionId);
      formData.append("withdrawal_file", file);

      const existing = getWithdrawal(transactionId);
      const res = existing
        ? await axios.patch(`treasury/withdrawals/${existing.id}/`, formData, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.post("treasury/withdrawals/", formData, { headers: { "Content-Type": "multipart/form-data" } });

      setWithdrawals((prev) =>
        existing
          ? prev.map((w) => (w.transaction === transactionId ? res.data : w))
          : [...prev, res.data]
      );
      setSuccess("Withdrawal form uploaded.");
    } catch {
      setError("Failed to upload withdrawal form.");
    }
  };

  const handleDownload = async (url, filename) => {
    try {
      const res  = await axios.get(url, { responseType: "blob" });
      const blob = new Blob([res.data], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href     = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      setError("Failed to download file.");
    }
  };

  // ── summary numbers ───────────────────────────────────────────────────────
  const totalCredit = transactions
    .filter((tx) => tx.transaction_type === "CREDIT")
    .reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);
  const totalDebit = transactions
    .filter((tx) => tx.transaction_type === "DEBIT")
    .reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);
  const balance = totalCredit - totalDebit;

  // ── shared upload-button style ────────────────────────────────────────────
  const uploadBtnSx = { color: BRAND, bgcolor: BRAND_LIGHT, width: 28, height: 28, "&:hover": { bgcolor: BRAND, color: "#fff" } };
  const downloadBtnSx = { color: "#2e7d32", bgcolor: "#e8f5e9", width: 28, height: 28, "&:hover": { bgcolor: "#2e7d32", color: "#fff" } };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: "#fafafa", minHeight: "100vh" }}>

      {/* ── Page Header ── */}
      <Box sx={{
        mb: 4, borderRadius: 3, overflow: "hidden",
        background: `linear-gradient(135deg, ${BRAND_DARK} 0%, ${BRAND} 60%, #c4206e 100%)`,
        boxShadow: `0 8px 32px ${BRAND}40`, position: "relative",
      }}>
        <Box sx={{ px: 4, py: 3 }}>
          <Typography variant="h4" sx={{ color: "#fff", fontWeight: 800, letterSpacing: "-0.5px" }}>
            Treasury
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.75)", mt: 0.5 }}>
            Balance: AED {balance.toFixed(2)} &nbsp;|&nbsp;
            Credits: AED {totalCredit.toFixed(2)} &nbsp;|&nbsp;
            Debits: AED {totalDebit.toFixed(2)}
          </Typography>
        </Box>
        <Box sx={{ position: "absolute", right: -30, top: -30,  width: 160, height: 160, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.07)" }} />
        <Box sx={{ position: "absolute", right:  60, bottom: -40, width: 100, height: 100, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.05)" }} />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

      <Grid container spacing={3} direction="column">

        {/* ── Transactions Table ── */}
        <Grid item xs={12}>
          <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
            <Box sx={{ px: 3, py: 2, borderBottom: `3px solid ${BRAND}`, display: "flex", alignItems: "center", justifyContent: "space-between", bgcolor: "#fff" }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a1a2e" }}>Transactions</Typography>
              {loading && <CircularProgress size={20} sx={{ color: BRAND }} />}
            </Box>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    {["Date", "Type", "Amount", "Purpose", "Status", "Receipt", "Withdrawal", "Actions"].map((h, i) => (
                      <TableCell key={h} align={i === 7 ? "right" : "left"}
                        sx={{ fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#666", py: 1.5, borderBottom: "2px solid #ececec" }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((tx) => {
                    const statusStyle = STATUS_COLOR[tx.status] || STATUS_COLOR.PENDING;
                    const receipt     = getReceipt(tx.id);
                    const withdrawal  = getWithdrawal(tx.id);
                    const rFile       = hasReceiptFile(tx.id);
                    const wFile       = hasWithdrawalFile(tx.id);
                    return (
                      <TableRow key={tx.id} hover sx={{
                        "&:hover": { bgcolor: BRAND_LIGHT }, transition: "background 0.15s",
                        borderLeft: editing?.id === tx.id ? `3px solid ${BRAND}` : "3px solid transparent",
                      }}>
                        <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>
                          {tx.created_at ? new Date(tx.created_at).toLocaleDateString() : "—"}
                        </TableCell>
                        <TableCell sx={{ fontSize: "0.82rem", color: "#555" }}>{tx.transaction_type}</TableCell>
                        <TableCell sx={{ fontSize: "0.85rem", fontWeight: 600, color: tx.transaction_type === "CREDIT" ? "#2e7d32" : "#c62828" }}>
                          {tx.transaction_type === "CREDIT" ? "+" : "-"}AED {parseFloat(tx.amount).toFixed(2)}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500, color: "#555", fontSize: "0.82rem" }}>
                          {tx.purpose || tx.description || "—"}
                        </TableCell>
                        <TableCell>
                          <Chip label={tx.status || "PENDING"} size="small"
                            sx={{ fontSize: "0.7rem", fontWeight: 700, height: 20, color: statusStyle.color, bgcolor: statusStyle.bg }} />
                        </TableCell>

                        {/* Receipt cell */}
                        <TableCell>
                          {rFile ? (
                            <IconButton size="small" sx={downloadBtnSx}
                              onClick={() => handleDownload(`treasury/receipts/${receipt.id}/download/`, `receipt_${tx.id}.pdf`)}>
                              <DownloadIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          ) : (
                            <IconButton size="small" component="label" sx={uploadBtnSx}>
                              <UploadFileIcon sx={{ fontSize: 14 }} />
                              <input type="file" accept=".pdf" hidden
                                onChange={(e) => e.target.files[0] && handleUploadReceipt(tx.id, e.target.files[0])} />
                            </IconButton>
                          )}
                        </TableCell>

                        {/* Withdrawal cell */}
                        <TableCell>
                          {wFile ? (
                            <IconButton size="small" sx={downloadBtnSx}
                              onClick={() => handleDownload(`treasury/withdrawals/${withdrawal.id}/download/`, `withdrawal_${tx.id}.pdf`)}>
                              <DownloadIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          ) : (
                            <IconButton size="small" component="label" sx={uploadBtnSx}>
                              <UploadFileIcon sx={{ fontSize: 14 }} />
                              <input type="file" accept=".pdf" hidden
                                onChange={(e) => e.target.files[0] && handleUploadWithdrawal(tx.id, e.target.files[0])} />
                            </IconButton>
                          )}
                        </TableCell>

                        <TableCell align="right">
                          <IconButton size="small" onClick={() => handleEdit(tx)}
                            sx={{ color: BRAND, bgcolor: BRAND_LIGHT, mr: 0.5, width: 28, height: 28, "&:hover": { bgcolor: BRAND, color: "#fff" }, transition: "all 0.2s" }}>
                            <EditIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDelete(tx.id)}
                            sx={{ color: "#c62828", bgcolor: "#fce4ec", width: 28, height: 28, "&:hover": { bgcolor: "#c62828", color: "#fff" }, transition: "all 0.2s" }}>
                            <DeleteIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!loading && transactions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 6, color: "#aaa" }}>
                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                          <AddCircleOutlineIcon sx={{ fontSize: 40, color: "#ddd" }} />
                          <Typography variant="body2">No transactions yet. Add your first one!</Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* ── Form / Button ── */}
        <Grid item xs={12}>
          {!showForm ? (
            <Button variant="contained" startIcon={<AddCircleOutlineIcon />}
              onClick={() => setShowForm(true)}
              sx={{ bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, py: 1.5, width: "100%", "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
              New Transaction
            </Button>
          ) : (
            <Paper component="form" onSubmit={handleSubmit} elevation={0}
              sx={{ borderRadius: 3, border: "1px solid #ececec", overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
              <Box sx={{ px: 3, py: 2, background: `linear-gradient(135deg, ${BRAND_DARK}, ${BRAND})`, display: "flex", alignItems: "center", gap: 1 }}>
                <AddCircleOutlineIcon sx={{ color: "rgba(255,255,255,0.8)", fontSize: 20 }} />
                <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, fontSize: "1rem" }}>
                  {editing ? "Edit Transaction" : "New Transaction"}
                </Typography>
              </Box>
              <Box sx={{ p: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField select fullWidth label="Type" name="transaction_type"
                      value={form.transaction_type} onChange={handleChange} size="small" sx={inputSx}>
                      {TYPE_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth label="Amount" name="amount" type="number"
                      value={form.amount} onChange={handleChange} required
                      inputProps={{ min: 0, step: "0.01" }} size="small" sx={inputSx} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      label="Student Name"
                      name="student_name"
                      value={form.student_name}
                      onChange={handleChange}
                      required
                      size="small"
                      sx={inputSx}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      label="Student ID"
                      name="student_id"
                      value={form.student_id}
                      onChange={handleChange}
                      required
                      size="small"
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth label="Purpose" name="purpose"
                      value={form.purpose} onChange={handleChange} required size="small" sx={inputSx} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth label="Event (optional)" name="event"
                      value={form.event} onChange={handleChange} size="small" sx={inputSx} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth label="Payer / Payee" name="payer"
                      value={form.payer} onChange={handleChange} size="small" sx={inputSx} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <TextField fullWidth label="Notes" name="notes"
                      value={form.notes} onChange={handleChange}
                      multiline minRows={1} size="small" sx={inputSx} />
                  </Grid>
                </Grid>

                {/* ── File management inside edit form ── */}
                {editing && (
                  <Box sx={{ mt: 1, mb: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>

                    {/* Receipt row */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5, borderRadius: 2, bgcolor: "#f5f5f5", border: "1px solid #e0e0e0" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 80 }}>Receipt</Typography>
                      {form.delete_receipt ? (
                        // Marked for deletion — show undo + upload-on-save note
                        <>
                          <Chip label="Will be deleted on save" size="small" sx={{ color: "#c62828", bgcolor: "#fce4ec", fontWeight: 600 }} />
                          <Button size="small" onClick={() => setForm((p) => ({ ...p, delete_receipt: false }))}
                            sx={{ textTransform: "none", color: BRAND }}>
                            Undo
                          </Button>
                        </>
                      ) : hasReceiptFile(editing.id) ? (
                        // File exists — offer download or delete
                        <>
                          <IconButton size="small" sx={downloadBtnSx}
                            onClick={() => { const r = getReceipt(editing.id); handleDownload(`treasury/receipts/${r.id}/download/`, `receipt_${editing.id}.pdf`); }}>
                            <DownloadIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                          <Button size="small" color="error" onClick={() => setForm((p) => ({ ...p, delete_receipt: true }))}
                            sx={{ textTransform: "none" }}>
                            Delete
                          </Button>
                        </>
                      ) : (
                        // No file — offer upload
                        <Button size="small" component="label" startIcon={<UploadFileIcon sx={{ fontSize: 14 }} />}
                          sx={{ textTransform: "none", color: BRAND }}>
                          Upload PDF
                          <input type="file" accept=".pdf" hidden
                            onChange={(e) => e.target.files[0] && handleUploadReceipt(editing.id, e.target.files[0])} />
                        </Button>
                      )}
                    </Box>

                    {/* Withdrawal row */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5, borderRadius: 2, bgcolor: "#f5f5f5", border: "1px solid #e0e0e0" }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 80 }}>Withdrawal</Typography>
                      {form.delete_withdrawal ? (
                        <>
                          <Chip label="Will be deleted on save" size="small" sx={{ color: "#c62828", bgcolor: "#fce4ec", fontWeight: 600 }} />
                          <Button size="small" onClick={() => setForm((p) => ({ ...p, delete_withdrawal: false }))}
                            sx={{ textTransform: "none", color: BRAND }}>
                            Undo
                          </Button>
                        </>
                      ) : hasWithdrawalFile(editing.id) ? (
                        <>
                          <IconButton size="small" sx={downloadBtnSx}
                            onClick={() => { const w = getWithdrawal(editing.id); handleDownload(`treasury/withdrawals/${w.id}/download/`, `withdrawal_${editing.id}.pdf`); }}>
                            <DownloadIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                          <Button size="small" color="error" onClick={() => setForm((p) => ({ ...p, delete_withdrawal: true }))}
                            sx={{ textTransform: "none" }}>
                            Delete
                          </Button>
                        </>
                      ) : (
                        <Button size="small" component="label" startIcon={<UploadFileIcon sx={{ fontSize: 14 }} />}
                          sx={{ textTransform: "none", color: BRAND }}>
                          Upload PDF
                          <input type="file" accept=".pdf" hidden
                            onChange={(e) => e.target.files[0] && handleUploadWithdrawal(editing.id, e.target.files[0])} />
                        </Button>
                      )}
                    </Box>

                  </Box>
                )}

                <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                  <Button variant="outlined" onClick={resetForm} disabled={submitting}
                    sx={{ borderColor: "#ddd", color: "#666", borderRadius: 2, "&:hover": { borderColor: BRAND, color: BRAND } }}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="contained" disabled={submitting}
                    sx={{ bgcolor: BRAND, borderRadius: 2, fontWeight: 700, px: 3, "&:hover": { bgcolor: BRAND_DARK }, boxShadow: `0 4px 12px ${BRAND}50` }}>
                    {submitting ? "Saving..." : editing ? "Update" : "Create"}
                  </Button>
                </Box>
              </Box>
            </Paper>
          )}
        </Grid>
      </Grid>

      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => setSuccess("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={() => setSuccess("")} severity="success" sx={{ width: "100%", borderRadius: 2 }}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}