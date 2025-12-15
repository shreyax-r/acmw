import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import * as React from "react";
import {
  AttachMoneyIcon,
  AddIcon,
  EditIcon,
  DeleteIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  AccountBalanceIcon,
} from "@mui/icons-material";

// Mock data for treasury functionality
const mockTransactions = [
  {
    id: 1,
    date: "2025-10-12",
    description: "Event Budget - Orientation",
    category: "event",
    amount: -1000,
    type: "expense",
  },
  {
    id: 2,
    date: "2025-10-11",
    description: "Sponsorship - Tech Corp",
    category: "sponsorship",
    amount: 5000,
    type: "income",
  },
  {
    id: 3,
    date: "2025-10-10",
    description: "Office Supplies",
    category: "operational",
    amount: -150,
    type: "expense",
  },
  {
    id: 4,
    date: "2025-10-09",
    description: "Membership Fees",
    category: "membership",
    amount: 2000,
    type: "income",
  },
];

const mockBudget = {
  totalBudget: 15000,
  usedBudget: 3500,
  availableBudget: 11500,
  monthlyIncome: 7000,
  monthlyExpenses: 2500,
};

export default function Treasury() {
  const [transactions, setTransactions] = React.useState(mockTransactions);
  const [budget, setBudget] = React.useState(mockBudget);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [error, setError] = React.useState(null);

  // Form state for new transaction
  const [transactionForm, setTransactionForm] = React.useState({
    date: new Date().toISOString().split("T")[0],
    description: "",
    category: "operational",
    amount: "",
    type: "expense",
  });

  const handleCreateTransaction = () => {
    if (!transactionForm.description || !transactionForm.amount) {
      setError("Description and amount are required");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      ...transactionForm,
      amount: parseFloat(transactionForm.amount),
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    
    // Update budget
    if (transactionForm.type === "income") {
      setBudget((prev) => ({
        ...prev,
        monthlyIncome: prev.monthlyIncome + parseFloat(transactionForm.amount),
        availableBudget: prev.availableBudget + parseFloat(transactionForm.amount),
      }));
    } else {
      setBudget((prev) => ({
        ...prev,
        monthlyExpenses: prev.monthlyExpenses + parseFloat(transactionForm.amount),
        usedBudget: prev.usedBudget + parseFloat(transactionForm.amount),
        availableBudget: prev.availableBudget - parseFloat(transactionForm.amount),
      }));
    }

    // Reset form
    setTransactionForm({
      date: new Date().toISOString().split("T")[0],
      description: "",
      category: "operational",
      amount: "",
      type: "expense",
    });
    setCreateDialogOpen(false);
    setError(null);
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "event": return "primary";
      case "sponsorship": return "success";
      case "membership": return "info";
      case "operational": return "warning";
      default: return "default";
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <Box sx={{ p: 3, minHeight: "100vh", bgcolor: "#f5f5f5" }}>
      {/* Header */}
      <Box
        sx={{
          bgcolor: "#880e4f",
          color: "white",
          p: 3,
          borderRadius: 2,
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: "bold" }}>
          Treasury Management
        </Typography>
        <Fab
          color="secondary"
          onClick={() => setCreateDialogOpen(true)}
          sx={{
            bgcolor: "#d81b60",
            "&:hover": { bgcolor: "#9c1653" },
          }}
        >
          <AddIcon />
        </Fab>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Budget Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <AccountBalanceIcon sx={{ color: "primary.main", mr: 1 }} />
                <Typography variant="h6">Total Budget</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "primary.main" }}>
                {formatCurrency(budget.totalBudget)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <TrendingUpIcon sx={{ color: "success.main", mr: 1 }} />
                <Typography variant="h6">Available</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "success.main" }}>
                {formatCurrency(budget.availableBudget)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <TrendingDownIcon sx={{ color: "error.main", mr: 1 }} />
                <Typography variant="h6">Used</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "error.main" }}>
                {formatCurrency(budget.usedBudget)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <AttachMoneyIcon sx={{ color: "info.main", mr: 1 }} />
                <Typography variant="h6">Net Income</Typography>
              </Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: "bold", 
                  color: (budget.monthlyIncome - budget.monthlyExpenses) >= 0 ? "success.main" : "error.main" 
                }}
              >
                {formatCurrency(budget.monthlyIncome - budget.monthlyExpenses)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Transactions Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Recent Transactions
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{transaction.date}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.category}
                        color={getCategoryColor(transaction.category)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={transaction.type}
                        color={transaction.type === "income" ? "success" : "error"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{
                          color: transaction.type === "income" ? "success.main" : "error.main",
                          fontWeight: "bold",
                        }}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" color="primary">
                        <EditIcon />
                      </IconButton>
                      <IconButton size="small" color="error">
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Create Transaction Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Transaction</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date"
                type="date"
                value={transactionForm.date}
                onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={transactionForm.type}
                  label="Type"
                  onChange={(e) => setTransactionForm({ ...transactionForm, type: e.target.value })}
                >
                  <MenuItem value="income">Income</MenuItem>
                  <MenuItem value="expense">Expense</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={transactionForm.description}
                onChange={(e) => setTransactionForm({ ...transactionForm, description: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={transactionForm.category}
                  label="Category"
                  onChange={(e) => setTransactionForm({ ...transactionForm, category: e.target.value })}
                >
                  <MenuItem value="event">Event</MenuItem>
                  <MenuItem value="sponsorship">Sponsorship</MenuItem>
                  <MenuItem value="membership">Membership</MenuItem>
                  <MenuItem value="operational">Operational</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={transactionForm.amount}
                onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                InputProps={{
                  startAdornment: <AttachMoneyIcon />,
                }}
                required
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleCreateTransaction}
            variant="contained"
            sx={{
              bgcolor: "#d81b60",
              "&:hover": { bgcolor: "#9c1653" },
            }}
          >
            Add Transaction
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
