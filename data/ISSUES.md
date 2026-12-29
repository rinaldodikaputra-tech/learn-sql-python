# Deliberate problems in the practice data

The data is fictional and always generated the same way. These problems are there on purpose, so lessons and tests can use them.
This file is written by `scripts/build-data.mjs`. To change it, edit `src/data/issues.ts`.

| ID | Table | Problem | Why it is a trap | What to do |
|---|---|---|---|---|
| M01 | deposits | The same payment is recorded twice | Totals and counts are too high. | Keep one row per reference. |
| M02 | deposits, users, trades | Empty values (NULLs) in method, signup_channel and fee_idr | Filters skip these rows silently, and counts of the column are too low. | Use IS NULL, COALESCE, and count(*) next to count(column). |
| M03 | users | Some test accounts are not flagged | Filtering on is_test alone leaves test accounts in, each with deposits of Rp999,999,999. | Also exclude emails that end in @kancil.test. |
| M04 | deposits | Failed and pending deposits sit next to completed ones | Summing every row counts money that never arrived. | Filter on status = 'completed'. |
| M05 | deposits | Some records arrive 2 to 9 days late | Recent days look weaker than they really are. | Compare loaded_at with created_at, and leave out days that are still filling up. |
| M06 | trades | trades.traded_at is in Jakarta time; other timestamps are in UTC | Comparing them directly is 7 hours wrong, so events near midnight land on the wrong day. | Convert to one timezone before comparing or grouping by day. |
| M07 | users | City names have different capitals and extra spaces | Jakarta, jakarta and "Jakarta " count as three cities. | Tidy with lower and trim before grouping. |
| M08 | fx_rates | No exchange rates at weekends | Joining on the exact date drops weekend deposits. | Use the latest rate on or before the date. |
| M09 | fx_rates | One USD rate was published wrong, then corrected | A join on 15 June duplicates rows, and one copy is ten times too small. | Keep the latest published_at per day and currency. |
| M10 | instruments | The ticker KOPI appears twice | Joining on ticker duplicates rows. | Join on instrument_id. |
| M11 | push_sends | The payday_may campaign was sent twice to some users | The open rate per user is wrong if you count sends. | Count distinct users. |
| M12 | experiment_assignments | A few users are in both the control and treatment groups | They count in both results and blur the comparison. | Find them, report them and leave them out. |
| M13 | kyc | Users can have several KYC submissions | Joining users to kyc makes extra rows. | Pick one submission per user first, such as the first approved one. |
| M14 | deposits | Amounts are in two currencies | Adding 500 USD to 500,000 IDR gives a meaningless total. | Convert with fx_rates, or filter to one currency. |

## Queries that find each problem

**M01**

```sql
SELECT count(*) FROM (SELECT reference FROM deposits GROUP BY reference HAVING count(*) > 1)
```

**M02**

```sql
SELECT (SELECT count(*) FROM deposits WHERE method IS NULL) + (SELECT count(*) FROM users WHERE signup_channel IS NULL) + (SELECT count(*) FROM trades WHERE fee_idr IS NULL)
```

**M03**

```sql
SELECT count(*) FROM users WHERE email LIKE '%@kancil.test' AND NOT is_test
```

**M04**

```sql
SELECT count(*) FROM deposits WHERE status <> 'completed'
```

**M05**

```sql
SELECT count(*) FROM deposits WHERE loaded_at >= created_at + INTERVAL 2 DAY
```

**M06**

```sql
SELECT count(*) FROM trades WHERE CAST(traded_at AS DATE) <> CAST(traded_at - INTERVAL 7 HOUR AS DATE)
```

**M07**

```sql
SELECT count(*) FROM users WHERE city <> trim(city) OR city = lower(city) OR city = upper(city)
```

**M08**

```sql
SELECT count(*) FROM deposits WHERE currency = 'USD' AND CAST(created_at AS DATE) NOT IN (SELECT rate_date FROM fx_rates)
```

**M09**

```sql
SELECT count(*) FROM (SELECT rate_date, currency FROM fx_rates GROUP BY ALL HAVING count(*) > 1)
```

**M10**

```sql
SELECT count(*) FROM (SELECT ticker FROM instruments GROUP BY ticker HAVING count(*) > 1)
```

**M11**

```sql
SELECT count(*) FROM (SELECT user_id FROM push_sends WHERE campaign_id = (SELECT campaign_id FROM push_campaigns WHERE name = 'payday_may') GROUP BY user_id HAVING count(*) > 1)
```

**M12**

```sql
SELECT count(*) FROM (SELECT experiment_id, user_id FROM experiment_assignments GROUP BY ALL HAVING count(DISTINCT variant) > 1)
```

**M13**

```sql
SELECT count(*) FROM (SELECT user_id FROM kyc GROUP BY user_id HAVING count(*) > 1)
```

**M14**

```sql
SELECT count(*) FROM deposits WHERE currency <> 'IDR'
```
