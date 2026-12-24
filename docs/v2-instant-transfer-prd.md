# PRD: Instant transfers and daily limit (FinStack v2)

## Problem
Customers sending money to friends wait 1–3 business days. Competitors offer instant delivery for a small fee.
Risk asked for a daily cap on outgoing money movement.

## Scope
1. **Transfer speed in Send Money.** Customers pick **Standard** (free, 1–3 business days) or **Instant** (arrives in minutes).
2. **Instant fee.** 1.5% of the amount, with a minimum of $0.25 and a maximum of $15.00, rounded to the cent. Standard is free.
3. **Fee summary.** Once an amount is entered, the dialog shows Amount, Instant fee and Total debit (amount + fee).
4. **Daily limit.** Amounts over $5,000.00 are blocked in both Send Money and Transfer Money.
   - Send Money shows "Exceeds daily limit of $5,000.00" under the amount and does not submit.
   - Transfer Money shows a "Daily Limit Exceeded" error: "Transfers are limited to $5,000.00 per day".
   - The existing insufficient-funds check runs first.
5. **Confirmation.** Standard keeps the existing message. Instant says "<amount> sent instantly to <recipient>! Fee: <fee>".
6. **CTA copy.** The Send Money submit button now reads **"Review & Send"**.

## Examples
| Amount | Speed | Fee | Total debit |
|---|---|---|---|
| $250.00 | Standard | $0.00 | $250.00 |
| $250.00 | Instant | $3.75 | $253.75 |
| $10.00 | Instant | $0.25 (minimum) | $10.25 |
| $2,000.00 | Instant | $15.00 (maximum) | $2,015.00 |
| $5,000.01 | Any | blocked | n/a |

## Out of scope
Per-customer limits, a fee for transfers between the customer's own accounts, and scheduled transfers.
