import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent } from '../ui/card';
import { ArrowUpDown, CreditCard, Check, ArrowRight } from 'lucide-react';
import { useToast } from '../ui/notification-system';
import { DAILY_LIMIT, exceedsDailyLimit, formatUSD } from '../../lib/transfer-rules';

interface TransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const accounts = [
  { id: 'checking', name: 'Main Checking', balance: 12450.75, number: '****1234' },
  { id: 'savings', name: 'High-Yield Savings', balance: 45230.50, number: '****5678' },
  { id: 'emergency', name: 'Emergency Fund', balance: 15000.00, number: '****9012' },
];

export function TransferDialog({ open, onOpenChange }: TransferDialogProps) {
  const toast = useToast();
  const [amount, setAmount] = useState('');
  const [fromAccount, setFromAccount] = useState('');
  const [toAccount, setToAccount] = useState('');
  const [memo, setMemo] = useState('');
  const [transferType, setTransferType] = useState('immediate');
  const [isLoading, setIsLoading] = useState(false);

  const fromAccountData = accounts.find(acc => acc.id === fromAccount);
  const toAccountData = accounts.find(acc => acc.id === toAccount);

  const handleSwapAccounts = () => {
    const temp = fromAccount;
    setFromAccount(toAccount);
    setToAccount(temp);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !fromAccount || !toAccount) {
      toast.error('Missing Information', 'Please fill in all required fields');
      return;
    }

    if (fromAccount === toAccount) {
      toast.error('Invalid Transfer', 'Please select different accounts for transfer');
      return;
    }

    const transferAmount = parseFloat(amount);
    if (fromAccountData && transferAmount > fromAccountData.balance) {
      toast.error('Insufficient Funds', 'Insufficient funds in source account');
      return;
    }

    if (exceedsDailyLimit(transferAmount)) {
      toast.error('Daily Limit Exceeded', `Transfers are limited to ${formatUSD(DAILY_LIMIT)} per day`);
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast.success('Transfer Complete', `$${amount} transferred successfully!`);
    
    // Reset form
    setAmount('');
    setFromAccount('');
    setToAccount('');
    setMemo('');
    setTransferType('immediate');
    setIsLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowUpDown className="w-5 h-5" />
            Transfer Money
          </DialogTitle>
          <DialogDescription>
            Move money between your accounts instantly.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Transfer Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="from-account">From Account</Label>
                <Select value={fromAccount} onValueChange={setFromAccount}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select source account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4" />
                            <span>{account.name}</span>
                          </div>
                          <span className="text-muted-foreground text-sm">
                            ${account.balance.toLocaleString()}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleSwapAccounts}
                  disabled={!fromAccount || !toAccount}
                  className="rounded-full"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="to-account">To Account</Label>
                <Select value={toAccount} onValueChange={setToAccount}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4" />
                            <span>{account.name}</span>
                          </div>
                          <span className="text-muted-foreground text-sm">
                            ${account.balance.toLocaleString()}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {fromAccountData && toAccountData && (
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{fromAccountData.name}</span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{toAccountData.name}</span>
                    </div>
                    {amount && (
                      <span className="font-semibold text-primary">${amount}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
            
            <div className="grid gap-2">
              <Label htmlFor="transfer-type">Transfer Type</Label>
              <Select value={transferType} onValueChange={setTransferType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select transfer type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate (Free)</SelectItem>
                  <SelectItem value="scheduled">Schedule for later</SelectItem>
                  <SelectItem value="recurring">Set up recurring</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="memo">Memo (Optional)</Label>
              <Input
                id="memo"
                placeholder="What's this transfer for?"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>Processing...</>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Transfer Now
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}