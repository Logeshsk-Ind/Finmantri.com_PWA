CREATE UNIQUE INDEX IF NOT EXISTS uq_withdrawal_open_per_partner
ON withdrawal_requests(partner_actor_id)
WHERE status IN ('requested', 'approved', 'payout_pending');

CREATE INDEX IF NOT EXISTS idx_leads_owner_created
ON leads(owner_partner_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_customer_created
ON leads(customer_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_status_created
ON leads(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_lead_status_history_lead_changed
ON lead_status_history(lead_id, changed_at DESC);

CREATE INDEX IF NOT EXISTS idx_monthly_schemes_validity
ON monthly_schemes(valid_from, valid_to);

CREATE INDEX IF NOT EXISTS idx_webinars_upcoming
ON webinars(status, starts_at);

CREATE INDEX IF NOT EXISTS idx_ledger_entries_transaction
ON ledger_entries(transaction_id);

CREATE INDEX IF NOT EXISTS idx_ledger_entries_account
ON ledger_entries(account_id, created_at);
