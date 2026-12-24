import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Send, User, CreditCard, Check, Zap, Clock, Info } from 'lucide-react';
import { useToast } from '../ui/notification-system';
import { DAILY_LIMIT, TransferSpeed, exceedsDailyLimit, feeFor, formatUSD } from '../../lib/transfer-rules';

interface SendMoneyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SendMoneyDialog({ open, onOpenChange }: SendMoneyDialogProps) {
  const toast = useToast();
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [recipientType, setRecipientType] = useState('email');
  const [fromAccount, setFromAccount] = useState('');
  const [memo, setMemo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [speed, setSpeed] = useState<TransferSpeed>('standard');

  const numericAmount = parseFloat(amount) || 0;
  const fee = feeFor(numericAmount, speed);
  const overLimit = exceedsDailyLimit(numericAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !recipient || !fromAccount) {
      toast.error('Missing Information', 'Please fill in all required fields');
      return;
    }

    if (overLimit) {
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (speed === 'instant') {
      toast.success('Transfer Complete', `${amount} sent instantly to ${recipient}! Fee: ${formatUSD(fee)}`);
    } else {
      toast.success('Transfer Complete', `${amount} sent successfully to ${recipient}!`);
    }
    
    // Reset form
    setAmount('');
    setRecipient('');
    setRecipientType('email');
    setFromAccount('');
    setMemo('');
    setSpeed('standard');
    setIsLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send Money
          </DialogTitle>
          <DialogDescription>
            Transfer money to friends, family, or businesses.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              {overLimit && (
                <p className="text-xs" style={{ color: '#fca5a5' }}>
                  Exceeds daily limit of {formatUSD(DAILY_LIMIT)}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <span className="text-sm font-medium">Transfer Speed</span>
              <div className="grid grid-cols-2 gap-2">
                <div
                  onClick={() => setSpeed('standard')}
                  data-testid="speed-standard"
                  className={`rounded-lg border p-3 cursor-pointer ${speed === 'standard' ? 'bg-slate-50' : 'border-slate-200'}`}
                  style={speed === 'standard' ? { borderColor: '#0f172a' } : undefined}
                >
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Clock className="w-4 h-4" />
                    Standard
                  </div>
                  <div className="text-xs text-slate-400 mt-1">Free · 1–3 business days</div>
                </div>
                <div
                  onClick={() => setSpeed('instant')}
                  data-testid="speed-instant"
                  className={`rounded-lg border p-3 cursor-pointer ${speed === 'instant' ? 'bg-slate-50' : 'border-slate-200'}`}
                  style={speed === 'instant' ? { borderColor: '#0f172a' } : undefined}
                >
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Zap className="w-4 h-4" />
                    Instant
                  </div>
                  <div className="text-xs text-slate-400 mt-1">1.5% fee · Arrives in minutes</div>
                </div>
              </div>
            </div>

            {numericAmount > 0 && (
              <div className="rounded-lg bg-slate-50 p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Amount</span>
                  <span data-testid="send-amount">{formatUSD(numericAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    Instant fee
                    <button type="button" className="text-slate-400" onClick={() => toast.info('Instant fee', '1.5% of the amount, minimum $0.25, maximum $15.00')}>
                      <Info className="w-3 h-3" />
                    </button>
                  </span>
                  <span data-testid="send-fee">{formatUSD(fee)}</span>
                </div>
                <div className="flex justify-between font-semibold border-t pt-1">
                  <span>Total debit</span>
                  <span data-testid="send-total">{formatUSD(numericAmount + fee)}</span>
                </div>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="from-account">From Account</Label>
              <Select value={fromAccount} onValueChange={setFromAccount}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checking">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Main Checking - $12,450.75
                    </div>
                  </SelectItem>
                  <SelectItem value="savings">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      High-Yield Savings - $45,230.50
                    </div>
                  </SelectItem>
                  <SelectItem value="emergency">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Emergency Fund - $15,000.00
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="recipient-type">Send To</Label>
              <Select value={recipientType} onValueChange={setRecipientType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email Address</SelectItem>
                  <SelectItem value="phone">Phone Number</SelectItem>
                  <SelectItem value="account">Account Number</SelectItem>
                  <SelectItem value="username">Username</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="recipient">
                {recipientType === 'email' && 'Email Address'}
                {recipientType === 'phone' && 'Phone Number'}
                {recipientType === 'account' && 'Account Number'}
                {recipientType === 'username' && 'Username'}
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="recipient"
                  placeholder={
                    recipientType === 'email' ? 'user@example.com' :
                    recipientType === 'phone' ? '+1 (555) 123-4567' :
                    recipientType === 'account' ? '1234567890' :
                    'username'
                  }
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="memo">Memo (Optional)</Label>
              <Textarea
                id="memo"
                placeholder="What's this for?"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>Sending...</>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Review &amp; Send
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}