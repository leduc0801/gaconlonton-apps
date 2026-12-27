window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k06",
 "so": 6,
 "bai": [
  {
   "id": "b26",
   "ten": "The bank's data map",
   "the": [
    [
     "Data lives in many source systems",
     "Each business process runs on its own system. A data map answers: where a metric is created, which table holds it in the warehouse, and which key joins it."
    ],
    [
     "5 main retail sources",
     "Core banking: accounts, balances, transactions. Card system: cards, spending. Digital channels: users, logins. Loan origination (LOS): applications, approvals. Customer relationship management (CRM): contacts, campaigns."
    ],
    [
     "The ledger is the official reference",
     "The general ledger (GL) holds the official figures. Numbers you build from the warehouse must match the ledger before they go out."
    ],
    [
     "Source → ETL → warehouse → data mart",
     "ETL (extract, transform, load) brings data into the integrated data warehouse (DWH), standardises codes and keeps history, then splits it into data marts by purpose."
    ],
    [
     "Warehouse data is usually T+1",
     "Today's figures arrive tomorrow morning. Every table has a data date column; always filter on the right date before aggregating and when joining tables."
    ],
    [
     "CIF is the central join key",
     "The account number links transactions to accounts; app users need a mapping table to CIF. Watch out for customers with several CIFs and users not yet mapped."
    ],
    [
     "Remember",
     "Build your own data map: for each metric you use often, note the source system, table name, join key, update frequency and data owner."
    ]
   ],
   "cau": [
    {
     "q": "20,000 borrowers have a balance; 14,000 have registered for the app; 11,000 logged in during the month. What share of borrowers use the app?",
     "a": [
      "55%",
      "70%",
      "78.6%",
      "15%"
     ],
     "giai": "11,000 / 20,000 = 55%. 70% is just the registration rate; 78.6% comes from wrongly dividing by registered users."
    },
    {
     "q": "To find out whether borrowers use the app, how should you join the two lists?",
     "a": [
      "LEFT JOIN from the borrower list by CIF",
      "INNER JOIN on phone number",
      "LEFT JOIN from the app log to the borrowers",
      "Match on customer name"
     ],
     "giai": "Keep every borrower, including those without the app, so the denominator is right. CIF is a stable key; names and phone numbers are not."
    },
    {
     "q": "Why don't analysts usually query source systems directly?",
     "a": [
      "It slows operations and the data isn't standardised",
      "Source systems have no customer data",
      "Source systems only store totals",
      "Source systems are always a day behind"
     ],
     "giai": "Source systems run real transactions; heavy queries slow them down. The warehouse has standardised codes and keeps history."
    },
    {
     "q": "What goes wrong if you join balances for 30 November with the app log for 29 November?",
     "a": [
      "The periods don't match, so the results don't line up",
      "Customer rows get multiplied",
      "All new customers are lost",
      "Nothing, it's only one day out"
     ],
     "giai": "Both sources must have the same data date or observation period, or the result doesn't reflect one point in time."
    }
   ],
   "muc_tieu": "Know which system data lives in, how it gets to the data warehouse and which keys join the systems.",
   "vi_du": "Question: do consumer loan customers use the app? Take the 20,000 customers with a balance on 30 November and LEFT JOIN to the November login log by CIF. 11,000 logged in: a rate of 55%. 6,000 don't have the app and 3,000 have it but don't use it.",
   "so": 26,
   "sql": ""
  },
  {
   "id": "b27",
   "ten": "Data model: Fact and Dimension",
   "the": [
    [
     "Fact: the measures",
     "A fact table records balances, transaction amounts and numbers of logins. It is very long, mostly keys and number columns, for example daily_balance or transactions."
    ],
    [
     "Dimension: who, what, where, when",
     "A dimension table describes customers, products, branches and time. It is much shorter, with many text columns, used to filter and group."
    ],
    [
     "Summable is fact, grouping is dimension",
     "A quick tip: columns you add up or average belong in the fact; columns you filter on or GROUP BY belong in the dimension."
    ],
    [
     "Star schema: fact in the middle, dimensions around it",
     "The fact table links to the dimensions through keys: CIF to customers, product code, branch code, and data date to the time table."
    ],
    [
     "Grain: what is one row?",
     "In the daily balance table, 1 row = 1 account × 1 day, not 1 customer. Count customers with COUNT(DISTINCT cif), not COUNT(*)."
    ],
    [
     "JOINs can multiply or drop rows",
     "If the customer table keeps history, filter to the current row or balances get multiplied. An INNER JOIN drops new customers not yet in the dimension."
    ],
    [
     "Remember",
     "After every JOIN, compare row counts and total balances before and after. Don't put measures such as balances in a dimension, because they freeze at the last update."
    ]
   ],
   "cau": [
    {
     "q": "Which type of table should account balances be in?",
     "a": [
      "Fact, because it is a measure that changes daily",
      "Dimension, because it belongs to the customer",
      "Dimension, because it is used for segmenting",
      "It makes no difference"
     ],
     "giai": "Balances add up by branch and segment and change every day. In a dimension they would freeze, which is wrong for analysis over time."
    },
    {
     "q": "The Mass segment has 3 accounts belonging to 2 customers, totalling 90 million. What is the average balance per customer?",
     "a": [
      "45 million",
      "30 million",
      "90 million",
      "15 million"
     ],
     "giai": "90 / 2 customers = 45 million. 30 million is the average per account, from counting rows with COUNT(*)."
    },
    {
     "q": "After joining to the customer table, the total balance rose from 2,000 to 4,000 million. What is the most likely cause?",
     "a": [
      "The customer table has several rows per CIF",
      "The INNER JOIN dropped rows",
      "The wrong data date was filtered",
      "Using COUNT DISTINCT"
     ],
     "giai": "The customer table keeps history and the current row wasn't filtered, so each account was doubled. Dropped rows would lower the total, not raise it."
    },
    {
     "q": "The total balance after a JOIN is below the ledger because new customers aren't in the customer table yet. How should you handle it?",
     "a": [
      "Use a LEFT JOIN and group them as \"Unsegmented\"",
      "Switch to an INNER JOIN",
      "Ignore it, as there are few new customers",
      "Use COUNT(*) instead of COUNT DISTINCT"
     ],
     "giai": "A LEFT JOIN keeps every fact row; customers without details show up in their own group, so the total still matches."
    }
   ],
   "muc_tieu": "Tell fact and dimension tables apart, understand the star schema and grain, and avoid multiplying rows when joining.",
   "vi_du": "CIF 101 (Priority) has 2 accounts of 1,200 and 800 million; CIF 102 has 30 and 20 million, and CIF 103 has 50 million (both Mass). Priority average = 2,000 / 1 = 2 billion per customer; Mass = 100 / 2 = 50 million. COUNT(*) would give 1,000 and 33.3 million.",
   "so": 27,
   "sql": ""
  },
  {
   "id": "b28",
   "ten": "Snapshot vs transactions, data over time",
   "the": [
    [
     "A snapshot is the water level, transactions are the flow",
     "A snapshot table records the state each day, such as balances and loans outstanding. A transaction table records each event, such as deposits, withdrawals and spending. Adding up the flow makes sense; adding up water levels doesn't."
    ],
    [
     "Transactions add up over time",
     "Monthly card spend, quarterly disbursements and yearly fees are all sums of the transactions in the period."
    ],
    [
     "Snapshot: take the period end or the average",
     "Balances add up across customers and branches on the same day. Over time, take the last day of the period or the average of the days."
    ],
    [
     "Average: divide by calendar days",
     "Average balance = sum of end-of-day balances / calendar days, including Saturdays and Sundays. Using AVG inflates accounts opened mid-month."
    ],
    [
     "Closing = opening + in − out",
     "The reconciliation between the two table types. A non-zero gap means missing transactions (interest, fees, reversals) or tables with different cut-off dates."
    ],
    [
     "SCD: attributes that change over time",
     "A type 2 SCD (slowly changing dimension) adds a new row each time something changes, with valid-from and valid-to dates. Join on the data date; don't use today's segment for the past."
    ],
    [
     "Remember",
     "Before each analysis ask: is the table a snapshot or transactions? Does the metric need the period end or the average? As of which date should attributes be taken?"
    ]
   ],
   "cau": [
    {
     "q": "In a 30-day month, an account has 100 million for the first 20 days and 400 million for the last 10. What is the monthly average balance?",
     "a": [
      "200 million",
      "250 million",
      "400 million",
      "6,000 million"
     ],
     "giai": "(100 × 20 + 400 × 10) / 30 = 6,000 / 30 = 200 million. 250 is the simple average of the two levels, ignoring days; 6,000 is the undivided total."
    },
    {
     "q": "A report says \"November CASA reached 15,000 billion\" from a pivot adding up 30 days, while the daily balance is about 500 billion. What is wrong?",
     "a": [
      "Snapshot balances were added up over time",
      "Weekend data is missing",
      "Billions and millions were mixed up",
      "Nothing"
     ],
     "giai": "15,000 billion is the 30-day total, counting the same money 30 times. Report the period end or the monthly average, about 500 billion."
    },
    {
     "q": "Opening 200 million, money in 300 million, money out 450 million; the snapshot shows a closing balance of 40 million. What do you conclude?",
     "a": [
      "A 10 million gap; look for missing transactions",
      "It matches, no need to check",
      "A 40 million gap",
      "Trust the snapshot and move on"
     ],
     "giai": "200 + 300 − 450 = 50 million, a 10 million gap. It may be fees taken from the account that weren't counted, or tables with different cut-off dates."
    },
    {
     "q": "A customer moved up to Priority on 15 November. What happens if you rerun the October report with today's segment?",
     "a": [
      "October balances are wrongly counted as Priority",
      "October is not affected",
      "The customer disappears from the report",
      "Balances are doubled"
     ],
     "giai": "Using today's value rewrites history. Join the dimension on a data date within the valid period."
    }
   ],
   "muc_tieu": "Tell snapshot and transaction tables apart, and know when you can add up and when to take the period end or the average.",
   "vi_du": "An account in a 30-day month: 200 million for 10 days, a 300 deposit taking it to 500 million for 15 days, then a 450 withdrawal leaving 50 million for 5 days. Average = (2,000 + 7,500 + 250) / 30 = 325 million. Period end is 50 million. Adding up the 30 days to get 9,750 million is wrong.",
   "so": 28,
   "sql": ""
  },
  {
   "id": "b29",
   "ten": "Data quality",
   "the": [
    [
     "6 dimensions of quality",
     "Complete, accurate, consistent, timely, valid, unique. Data is good quality when it is reliable enough to make decisions on."
    ],
    [
     "4 basic checks",
     "Check for missing values (NULL), check for duplicates, check for outliers, and reconcile totals with the official report."
    ],
    [
     "COUNT(*) > COUNT(DISTINCT key) means duplicates",
     "More rows than distinct accounts means repeated rows, usually from a JOIN. Find the cause before aggregating."
    ],
    [
     "Completeness rate",
     "Valid records / total records. For example, 1,000,000 customers with 85,000 missing or wrong phone numbers: 91.5% complete. A text campaign would miss 85,000 people."
    ],
    [
     "Gap against the official figure",
     "(your figure − official figure) / official figure. If the gap is above the agreed threshold, don't send the numbers. A small, stable, explainable gap, such as rounding, gets a note and can go out."
    ],
    [
     "Don't rush to delete outliers",
     "An unusual value may be a genuinely big customer. When you find an error at the source, tell the data owner instead of quietly fixing it in your own file."
    ],
    [
     "Remember",
     "Don't send numbers until they are reconciled with the official report. State the data date, scope and source right under the table."
    ]
   ],
   "cau": [
    {
     "q": "A table has 500,000 customers and 40,000 are missing a date of birth. What is the completeness rate for date of birth?",
     "a": [
      "92%",
      "8%",
      "96%",
      "92.5%"
     ],
     "giai": "(500,000 − 40,000) / 500,000 = 460,000 / 500,000 = 92%. 8% is the missing rate."
    },
    {
     "q": "Your own warehouse figure is 50,300 billion and the official report says 50,000 billion. What is the gap?",
     "a": [
      "+0.6%",
      "−0.6%",
      "+6%",
      "+0.596%"
     ],
     "giai": "(50,300 − 50,000) / 50,000 = 0.6%, positive because your figure is higher. 0.596% comes from wrongly dividing by your own figure."
    },
    {
     "q": "A query returns 1,000,000 rows but only 998,500 distinct CIFs, when the table should have 1 row per customer. What does this show?",
     "a": [
      "1,500 duplicate rows to deal with",
      "1,500 customers are missing",
      "The data passes the uniqueness check",
      "There are 1,500 NULL values"
     ],
     "giai": "More rows than distinct keys is a sign of duplicates, breaking the uniqueness dimension."
    },
    {
     "q": "A date of birth field has the year 2090. Which quality dimension does this break?",
     "a": [
      "Valid",
      "Timely",
      "Unique",
      "Consistent"
     ],
     "giai": "A value outside the allowed range (a birth date in the future) is a validity error."
    }
   ],
   "muc_tieu": "Spot and handle bad data before numbers go into a report, and always reconcile with the official figures.",
   "vi_du": "Loans from the data mart were 10,250 billion against an official 10,000 billion: a 2.5% gap. Checks: same data date; COUNT(*) was 1,200 rows above the number of distinct contracts because the customer table keeps history. Filtering to valid rows and rerunning left a 0.03% gap from rounding.",
   "so": 29,
   "sql": ""
  },
  {
   "id": "b30",
   "ten": "Data security and governance",
   "the": [
    [
     "Personal data must be protected",
     "Basic: name, date of birth, ID number, phone, address. Sensitive: accounts, balances, transactions, credit, biometrics. The law protects both groups."
    ],
    [
     "Customer data is not yours",
     "The bank has a duty to keep customer information confidential. Breaches can be punished at both the personal and the organisational level."
    ],
    [
     "Data minimisation",
     "Only take, keep and share the fields the question really needs. Analysing balances by segment doesn't need names, ID numbers or phone numbers."
    ],
    [
     "Prefer totals, and stick to the purpose",
     "If the recipient only needs figures by branch, send a summary table. Data taken for one purpose must not be used for another without approval."
    ],
    [
     "Masking, pseudonymisation, anonymisation",
     "Masking: 091****678. Pseudonymisation: replace the CIF with a substitute code. Anonymisation: only group figures remain, with very small groups (under 5 people) merged so nobody can be identified."
    ],
    [
     "Use only approved internal channels",
     "Don't send customer data through personal email or messaging apps, USB sticks, unapproved AI tools, or folders anyone with the link can open."
    ],
    [
     "Remember",
     "Before sending, ask: Who receives it? Which fields do they need? Through which channel? Delete intermediate files when you are done."
    ]
   ],
   "cau": [
    {
     "q": "A team asks for \"all credit card customer data\" to analyse credit limit usage. What is the right approach?",
     "a": [
      "Send only limits and balances, with substitute codes",
      "Send the whole table so they can choose",
      "Include names and phone numbers",
      "Refuse all data requests"
     ],
     "giai": "Limit usage only needs limits and balances. Names and ID numbers aren't needed; if a summary is enough, send that."
    },
    {
     "q": "A summary table has a cell \"1 Priority customer, aged 70, office X\". What is the risk?",
     "a": [
      "A specific person could be identified",
      "A maths error",
      "It breaks the uniqueness check",
      "No risk, because it is a summary"
     ],
     "giai": "Very small groups still reveal identity. Merge or hide groups below a threshold, for example under 5 customers."
    },
    {
     "q": "Real CIFs are replaced with substitute codes, and only the assigned team keeps the lookup table. What technique is this?",
     "a": [
      "Pseudonymisation",
      "Masking",
      "Full anonymisation",
      "Encryption in transit"
     ],
     "giai": "The recipient can still analyse each customer without knowing who they are; only the team with the lookup table can trace back."
    },
    {
     "q": "To make a meeting on time, a colleague wants to send a customer list through a personal messaging app. What should you do?",
     "a": [
      "Use an approved internal channel",
      "Send it, then delete the message",
      "Password-protect the file and send it",
      "Only send it if the file is small"
     ],
     "giai": "Personal channels carry the highest leak risk, whether or not the file has a password or the message is deleted. Use only internal channels with access control."
    }
   ],
   "muc_tieu": "Work with customer data within the rules: take the minimum, mask it when sharing, and use only approved channels.",
   "vi_du": "A branch needs a list of 2,000 customers with savings about to mature. The original file has 25 columns, including ID numbers, addresses and 12 months of transactions. Keep only the 6 columns needed for follow-up, filter to that branch's customers, send it through an internal channel, and state the purpose and when it must be deleted.",
   "so": 30,
   "sql": ""
  }
 ],
 "ten": "Banking data",
 "gioi_thieu": "By the end of this course you know where data lives, can read fact and dimension tables, aggregate correctly over time, check quality and use customer data within the rules."
});
