export interface Column { name: string; type: 'INTEGER' | 'BIGINT' | 'DOUBLE' | 'VARCHAR' | 'BOOLEAN' | 'DATE' | 'TIMESTAMP'; about: string }
export interface TableInfo { name: string; about: string; grain: string; columns: Column[] }

const c = (name: string, type: Column['type'], about: string): Column => ({ name, type, about });

export const TABLES: TableInfo[] = [
  { name: 'users', about: 'Everyone who created an account in 2026.', grain: 'One row is one account.', columns: [
    c('user_id', 'INTEGER', 'Unique number for the account.'),
    c('email', 'VARCHAR', 'Made-up email address.'),
    c('city', 'VARCHAR', 'City the user typed in. Spelling is not always tidy.'),
    c('signup_channel', 'VARCHAR', 'How the user found us. Empty when we could not tell.'),
    c('device', 'VARCHAR', 'android or ios.'),
    c('signed_up_at', 'TIMESTAMP', 'When the account was created, in UTC.'),
    c('is_test', 'BOOLEAN', 'true for accounts our own team uses for testing.'),
  ] },
  { name: 'kyc', about: 'Identity checks (KYC means "know your customer"). A user must be approved before depositing.', grain: 'One row is one submission. A user can submit more than once.', columns: [
    c('kyc_id', 'INTEGER', 'Unique number for the submission.'),
    c('user_id', 'INTEGER', 'Who submitted it.'),
    c('status', 'VARCHAR', 'approved, rejected or pending.'),
    c('submitted_at', 'TIMESTAMP', 'When it was submitted, in UTC.'),
    c('reviewed_at', 'TIMESTAMP', 'When it was reviewed, in UTC. Empty while pending.'),
    c('reject_reason', 'VARCHAR', 'Why it was rejected. Empty otherwise.'),
  ] },
  { name: 'deposits', about: 'Money users tried to add to their account.', grain: 'One row is one deposit record. A user can have many, and some were recorded twice.', columns: [
    c('deposit_id', 'INTEGER', 'Unique number for the record.'),
    c('reference', 'VARCHAR', 'Payment reference. The same reference twice means the same payment was recorded twice.'),
    c('user_id', 'INTEGER', 'Who made the deposit.'),
    c('amount', 'BIGINT', 'Amount in the currency column.'),
    c('currency', 'VARCHAR', 'IDR (rupiah) or USD.'),
    c('method', 'VARCHAR', 'bank_transfer, e_wallet or virtual_account. Sometimes empty.'),
    c('status', 'VARCHAR', 'completed, failed or pending.'),
    c('created_at', 'TIMESTAMP', 'When the deposit was made, in UTC.'),
    c('loaded_at', 'TIMESTAMP', 'When the record reached our database, in UTC. Some arrive days late.'),
  ] },
  { name: 'trades', about: 'Buys and sells.', grain: 'One row is one trade.', columns: [
    c('trade_id', 'INTEGER', 'Unique number for the trade.'),
    c('user_id', 'INTEGER', 'Who traded.'),
    c('instrument_id', 'INTEGER', 'What was traded. Matches the instruments table.'),
    c('side', 'VARCHAR', 'buy or sell.'),
    c('quantity', 'INTEGER', 'Number of units.'),
    c('price', 'DOUBLE', 'Price of one unit, in the instrument currency.'),
    c('fee_idr', 'INTEGER', 'Fee in rupiah. Sometimes empty.'),
    c('traded_at', 'TIMESTAMP', 'When the trade happened, in Jakarta time (not UTC).'),
  ] },
  { name: 'instruments', about: 'Things users can buy and sell. All names are made up.', grain: 'One row is one listing. A ticker can appear twice if it was listed again.', columns: [
    c('instrument_id', 'INTEGER', 'Unique number for the listing.'),
    c('ticker', 'VARCHAR', 'Short code.'),
    c('name', 'VARCHAR', 'Full name.'),
    c('asset_type', 'VARCHAR', 'stock or etf (a fund you can trade like a stock).'),
    c('market', 'VARCHAR', 'ID (Indonesia) or US.'),
    c('currency', 'VARCHAR', 'Currency of the price: IDR or USD.'),
    c('sector', 'VARCHAR', 'Type of business. Empty for etfs.'),
    c('is_active', 'BOOLEAN', 'false if it can no longer be traded.'),
  ] },
  { name: 'fx_rates', about: 'Exchange rates (FX means "foreign exchange").', grain: 'One row is one currency on one weekday. One day was corrected, so it appears twice.', columns: [
    c('rate_date', 'DATE', 'Day of the rate. No weekends.'),
    c('currency', 'VARCHAR', 'USD or SGD.'),
    c('rate_to_idr', 'DOUBLE', 'How many rupiah for one unit.'),
    c('published_at', 'TIMESTAMP', 'When the rate was published, in UTC.'),
  ] },
  { name: 'push_campaigns', about: 'Phone notifications we planned.', grain: 'One row is one campaign.', columns: [
    c('campaign_id', 'INTEGER', 'Unique number for the campaign.'),
    c('name', 'VARCHAR', 'Campaign name.'),
    c('goal', 'VARCHAR', 'What it should achieve.'),
    c('send_date', 'DATE', 'Day it started, in Jakarta time.'),
  ] },
  { name: 'push_sends', about: 'Notifications sent to each user.', grain: 'One row is one notification sent to one user. One campaign was sent twice to some users.', columns: [
    c('send_id', 'INTEGER', 'Unique number for the send.'),
    c('campaign_id', 'INTEGER', 'Which campaign.'),
    c('user_id', 'INTEGER', 'Who received it.'),
    c('sent_at', 'TIMESTAMP', 'When it was sent, in UTC.'),
    c('opened_at', 'TIMESTAMP', 'When it was opened, in UTC. Empty if never opened.'),
    c('opted_out', 'BOOLEAN', 'true if the user turned notifications off after it.'),
  ] },
  { name: 'experiments', about: 'Tests that compare two versions.', grain: 'One row is one experiment.', columns: [
    c('experiment_id', 'INTEGER', 'Unique number for the experiment.'),
    c('name', 'VARCHAR', 'Experiment name.'),
    c('question', 'VARCHAR', 'What the experiment should answer.'),
    c('started_on', 'DATE', 'First day, in Jakarta time.'),
    c('ended_on', 'DATE', 'Last day, in Jakarta time.'),
  ] },
  { name: 'experiment_assignments', about: 'Which version each user saw.', grain: 'One row is one user placed in one group. A few users were placed in both groups by mistake.', columns: [
    c('experiment_id', 'INTEGER', 'Which experiment.'),
    c('user_id', 'INTEGER', 'Who was assigned.'),
    c('variant', 'VARCHAR', 'control (nothing new) or treatment (the new thing).'),
    c('assigned_at', 'TIMESTAMP', 'When the user was assigned, in UTC.'),
  ] },
];
