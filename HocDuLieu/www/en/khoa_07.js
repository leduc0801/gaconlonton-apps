window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k07",
 "so": 7,
 "bai": [
  {
   "id": "b31",
   "ten": "SQL #1: SELECT, WHERE",
   "the": [
    [
     "SELECT – FROM – WHERE",
     "SQL (Structured Query Language) is the language for asking a database questions. SELECT picks columns, FROM picks the table, WHERE picks rows. Without WHERE you get the whole table, sometimes hundreds of millions of rows."
    ],
    [
     "Only take the columns you need",
     "Avoid SELECT * on big tables: it runs lighter and follows data minimisation. Give readable names with AS, for example balance / 1e9 AS balance_bn."
    ],
    [
     "=, <>, IN, BETWEEN, LIKE",
     "IN checks membership of a list; BETWEEN a AND b includes both ends; LIKE matches a text pattern, where % is any text and _ is exactly one character."
    ],
    [
     "Mixing AND with OR: always use brackets",
     "AND is evaluated before OR. Writing date = '2026-09-30' AND product = CASA OR product = savings pulls in savings for every date. Use brackets or IN."
    ],
    [
     "Snapshot tables: always filter the data date",
     "A balance table keeps one copy per day (a snapshot). Forget to filter data_date and each customer appears hundreds of times, so every sum afterwards is wrong."
    ],
    [
     "LIMIT to take a look",
     "LIMIT 100 returns only the first 100 rows, so you can see what the data looks like before running the whole thing. Depending on the system: LIMIT, TOP 100 or FETCH FIRST 100 ROWS ONLY."
    ],
    [
     "Remember",
     "Pick the table and data date first, test with LIMIT, take only the columns you need. Always use brackets when mixing AND/OR. Mind the units: balances are stored in dong, so 1 billion is 1e9."
    ]
   ],
   "cau": [
    {
     "q": "You need CASA or savings accounts as of 30 September. Which condition is right?",
     "a": [
      "Date AND (CASA OR Savings)",
      "Date AND CASA OR Savings",
      "Date OR CASA OR Savings",
      "Date OR (CASA AND Savings)"
     ],
     "giai": "AND is evaluated before OR. Without brackets, the Savings part stands alone and pulls in savings for every data date."
    },
    {
     "q": "The balance column is stored in dong. Which condition picks accounts over 1 billion?",
     "a": [
      "balance > 1000000000",
      "balance > 1",
      "balance > 1000",
      "balance > '1 billion'"
     ],
     "giai": "The condition must use the same unit as the data: 1 billion dong = 1,000,000,000 (1e9). Numbers don't go in single quotes."
    },
    {
     "q": "You run SUM(balance) on the daily balance table without filtering data_date. What happens?",
     "a": [
      "It is inflated because balances from many days are added",
      "It's right, because SUM takes the latest date itself",
      "It's too low because only the first day is taken",
      "It gives a syntax error"
     ],
     "giai": "A snapshot table keeps one copy per day. Without a date filter each account is added many times, giving a figure hundreds of times too high."
    },
    {
     "q": "Does open_date BETWEEN '2026-01-01' AND '2026-06-30' include accounts opened on 30 June 2026?",
     "a": [
      "Yes, BETWEEN includes both ends",
      "No, BETWEEN leaves out the last day",
      "No, BETWEEN leaves out both ends",
      "Only if you add LIMIT"
     ],
     "giai": "BETWEEN a AND b means >= a and <= b, so a date column with the value 30 June is included."
    }
   ],
   "muc_tieu": "Pull the right columns and rows by condition, and know how to limit results while exploring data.",
   "vi_du": "Branch X needs a list of customers with savings maturing in January 2027 and a balance of at least 500 million, to invite them to renew. The SQL takes only 4 columns and filters the latest data date, the right product, the maturity date range and the balance threshold.",
   "so": 31,
   "sql": "SELECT cust_id, account_no, balance, maturity_date\nFROM accounts\nWHERE data_date = '2026-12-13'\n  AND product_type = 'SAVINGS'\n  AND maturity_date BETWEEN '2027-01-01' AND '2027-01-31'\n  AND balance >= 500000000;"
  },
  {
   "id": "b32",
   "ten": "SQL #2: GROUP BY and aggregate functions",
   "the": [
    [
     "GROUP BY: one row per group",
     "GROUP BY gathers rows with the same value (branch, product) into groups and works out one figure for each. Millions of account rows become a few dozen."
    ],
    [
     "Non-aggregated columns must be in GROUP BY",
     "SELECT branch, product_type, SUM(balance) needs GROUP BY branch, product_type. Leave one out and you get an error, or worse, some systems return arbitrary results."
    ],
    [
     "SUM, COUNT, AVG, MIN, MAX",
     "COUNT(*) counts every row; COUNT(column) skips NULL rows; COUNT(DISTINCT column) counts distinct values. AVG divides by the number of rows with a value."
    ],
    [
     "COUNT(DISTINCT cust_id) is the customer count",
     "One customer has several accounts. COUNT(*) on the accounts table counts accounts, so it inflates the number of customers."
    ],
    [
     "Average per customer = SUM / COUNT(DISTINCT)",
     "AVG(balance) is the average per account. For the average per customer, divide the total balance by the number of distinct customers."
    ],
    [
     "WHERE filters rows, HAVING filters groups",
     "Processing order: FROM, WHERE, GROUP BY, aggregation, HAVING, SELECT, ORDER BY. Conditions on single rows go in WHERE (faster); conditions on aggregated figures go in HAVING."
    ],
    [
     "Remember",
     "Count customers with COUNT(DISTINCT). Don't use AVG for the average per customer. After GROUP BY, check that the groups add up to the whole-table total, so no rows were lost or multiplied."
    ]
   ],
   "cau": [
    {
     "q": "An accounts table has 5 rows for 3 customers. What are COUNT(*) and COUNT(DISTINCT cust_id)?",
     "a": [
      "5 and 3",
      "3 and 5",
      "5 and 5",
      "3 and 3"
     ],
     "giai": "COUNT(*) counts rows, that is accounts = 5; COUNT(DISTINCT cust_id) counts distinct customer IDs = 3."
    },
    {
     "q": "The request: branches with more than 5,000 CASA customers. Where does 'more than 5,000' go?",
     "a": [
      "HAVING COUNT(DISTINCT cust_id) > 5000",
      "WHERE COUNT(DISTINCT cust_id) > 5000",
      "WHERE product_type > 5000",
      "ORDER BY COUNT(*) > 5000"
     ],
     "giai": "The condition is on the counted figure for the whole group, so it goes in HAVING. WHERE can't use aggregate functions; the CASA product condition is what goes in WHERE."
    },
    {
     "q": "A total balance of 1,200 million across 4 accounts belonging to 2 customers. What is the average per customer?",
     "a": [
      "600 million",
      "300 million",
      "1,200 million",
      "400 million"
     ],
     "giai": "Average per customer = 1,200 / 2 = 600 million. 300 million is AVG by account (1,200 / 4)."
    },
    {
     "q": "Adding up customers by branch (GROUP BY branch) gives more than the bank's total customers. Why?",
     "a": [
      "Customers with accounts at several branches are counted more than once",
      "COUNT(DISTINCT) breaks with GROUP BY",
      "The result is wrong because ORDER BY is missing",
      "HAVING removed some customers"
     ],
     "giai": "DISTINCT only removes duplicates within each group. A customer with accounts at 2 branches is counted in both; note this when presenting."
    }
   ],
   "muc_tieu": "Aggregate data by group, count customers correctly, and tell WHERE and HAVING apart.",
   "vi_du": "5 accounts belonging to 3 customers: A has 800 and 400 million, B has 300, C has 50 and 50. Total 1,600 million. AVG = 1,600 / 5 = 320 million per account; the average per customer = 1,600 / 3 ≈ 533 million, about 67% higher.",
   "so": 32,
   "sql": "SELECT cust_id,\n       COUNT(*) AS num_accounts,\n       SUM(balance) AS total_balance\nFROM accounts\nWHERE data_date = '2026-11-30'\nGROUP BY cust_id\nHAVING SUM(balance) > 1000000000\nORDER BY total_balance DESC;"
  },
  {
   "id": "b33",
   "ten": "SQL #3: JOIN",
   "the": [
    [
     "JOIN combines tables through a key",
     "Balances are in the accounts table and segments in the customers table. JOIN combines rows from two tables when the key column (usually the customer ID) matches; the join condition goes after ON."
    ],
    [
     "INNER JOIN: keeps only the overlap",
     "Keeps only rows whose key is in both tables. Use it when you deliberately want the overlap, for example customers with both savings and a credit card."
    ],
    [
     "LEFT JOIN: keeps all of the left table",
     "Keeps every row of the left table; rows with no match get NULL in the right table's columns. Put the table whose figures must all be kept on the left when you only want to add attributes."
    ],
    [
     "Filter the right table in ON, not WHERE",
     "With a LEFT JOIN, putting a right-table condition (for example c.data_date) in WHERE removes the NULL rows, quietly turning it into an INNER JOIN."
    ],
    [
     "Multiplying rows: left × right per key",
     "One customer ID with 2 rows in each table gives 2 × 2 = 4 rows. SUM is inflated without any error. Check the right table's key is unique before joining."
    ],
    [
     "Keys in different formats",
     "A customer ID stored as a number in one table and as text with leading zeros in another won't match, even for the same person. Standardise the data type before joining."
    ],
    [
     "Remember",
     "Put the table with the figures on the left and LEFT JOIN to add attributes. Check the key is unique. Always compare row counts and total balances before and after the JOIN; any difference must be explainable."
    ]
   ],
   "cau": [
    {
     "q": "You need total savings balances by segment without losing customers who have no segment. Which do you choose?",
     "a": [
      "accounts LEFT JOIN customers",
      "accounts INNER JOIN customers",
      "customers LEFT JOIN accounts",
      "customers INNER JOIN accounts"
     ],
     "giai": "The table whose figures must all be kept is accounts, so it goes on the left. A LEFT JOIN also keeps customers with no segment found (NULL column)."
    },
    {
     "q": "Customer A has 3 accounts; the customers table, not filtered by date, has 2 rows for A. How many rows for A does an INNER JOIN give?",
     "a": [
      "6",
      "3",
      "5",
      "2"
     ],
     "giai": "Rows after a JOIN per key = left × right = 3 × 2 = 6. Each account is repeated twice, so A's balance doubles."
    },
    {
     "q": "You write LEFT JOIN customers c but add WHERE c.data_date = '2026-11-30'. What happens?",
     "a": [
      "Unmatched rows are removed, like an INNER JOIN",
      "Nothing changes, it's still a LEFT JOIN",
      "The row count doubles",
      "An error, because WHERE doesn't go with JOIN"
     ],
     "giai": "Unmatched rows have c.data_date as NULL; comparing with NULL is not true, so WHERE drops them. Right-table conditions belong in ON."
    },
    {
     "q": "After a JOIN, the total balance rose from 1,600 to 2,800 million. What is the most common cause?",
     "a": [
      "The right table's key isn't unique, multiplying rows",
      "Customers just deposited more money",
      "Using LEFT JOIN instead of INNER JOIN",
      "ORDER BY is missing"
     ],
     "giai": "A JOIN doesn't create real money. A higher total means rows were repeated because one key has several rows in the right table; a LEFT JOIN by itself doesn't raise the total."
    }
   ],
   "muc_tieu": "Join tables by customer ID, choose INNER or LEFT JOIN correctly and guard against multiplying rows.",
   "vi_du": "The customers table wasn't filtered by date, so customer A has 2 segment rows. A's two accounts of 800 and 400 million become 4 rows and the balance becomes 2,400 instead of 1,200. Adding B (300) and C (100): a total of 2,800 million against the real 1,600, inflated by 75%.",
   "so": 33,
   "sql": "SELECT COALESCE(k.segment, 'Unsegmented') AS segment,\n       COUNT(DISTINCT t.cust_id) AS num_customers,\n       SUM(t.balance) AS total_balance\nFROM accounts t\nLEFT JOIN customers k\n       ON t.cust_id = k.cust_id\n      AND k.data_date = '2026-11-30'\nWHERE t.data_date = '2026-11-30'\n  AND t.product_type = 'CASA'\nGROUP BY COALESCE(k.segment, 'Unsegmented');"
  },
  {
   "id": "b34",
   "ten": "SQL #4: CASE WHEN",
   "the": [
    [
     "CASE WHEN is SQL's 'if – then'",
     "It creates a new column whose value depends on conditions, like nested IFs in Excel but easier to read: CASE WHEN condition THEN value ... ELSE default END."
    ],
    [
     "It stops at the first true condition",
     "Conditions are checked from the top down. With 'greater than or equal' thresholds, order them from high to low; putting 100 million before 1 billion means the 'from 1 billion' group is always empty."
    ],
    [
     "No ELSE means NULL",
     "Rows matching no condition get NULL. The values after THEN and ELSE must be the same data type, both text or both numbers."
    ],
    [
     "Group by customer first, then band",
     "Balance bands are measured per customer, so SUM(balance) by customer ID first, then compare with the thresholds. Banding each account separately puts people in the wrong group."
    ],
    [
     "Conditional counts in a single pass",
     "SUM(CASE WHEN product_type = 'CASA' THEN balance ELSE 0 END) adds up CASA balances. COUNT(DISTINCT CASE WHEN ... THEN cust_id END) counts customers, deliberately with no ELSE so COUNT skips the NULLs."
    ],
    [
     "Give NULL its own WHEN at the top",
     "Customers with no age match no condition and silently fall into ELSE, swelling the last group. Write WHEN age IS NULL THEN 'No information' first."
    ],
    [
     "Remember",
     "CASE is where business definitions become code. Take thresholds from the official definition, write the boundaries clearly and use them consistently across reports so the numbers match."
    ]
   ],
   "cau": [
    {
     "q": "CASE WHEN balance >= 100000000 THEN 'Affluent' WHEN balance >= 1000000000 THEN 'Priority' ELSE 'Mass' END. Which group does a 2 billion customer go in?",
     "a": [
      "Affluent",
      "Priority",
      "Mass",
      "NULL"
     ],
     "giai": "CASE stops at the first true condition: 2 billion >= 100 million, so it returns 'Affluent'. The 1 billion threshold must come first."
    },
    {
     "q": "CASE WHEN age < 30 THEN ... WHEN age <= 55 THEN ... ELSE 'Over 55' END. Where does a customer with no age (NULL) go?",
     "a": [
      "Over 55",
      "Under 30",
      "30 to 55",
      "Dropped from the result"
     ],
     "giai": "Comparing with NULL is not true, so every WHEN is skipped and it falls into ELSE. Add WHEN age IS NULL at the top to keep them separate."
    },
    {
     "q": "To count customers who have CASA, which expression is right?",
     "a": [
      "COUNT(DISTINCT CASE WHEN product_type='CASA' THEN cust_id END)",
      "COUNT(CASE WHEN product_type='CASA' THEN cust_id END)",
      "COUNT(DISTINCT CASE WHEN product_type='CASA' THEN cust_id ELSE 0 END)",
      "SUM(CASE WHEN product_type='CASA' THEN cust_id END)"
     ],
     "giai": "DISTINCT is needed because a customer may have several CASA accounts. Leave out ELSE so other rows are NULL; ELSE 0 adds a 0 that gets counted."
    },
    {
     "q": "A branch has 400 deposit customers and 300 have CASA. How many customers are CASA cross-sell targets?",
     "a": [
      "100 customers (25%)",
      "300 customers (75%)",
      "400 customers (100%)",
      "700 customers"
     ],
     "giai": "CASA usage = 300 / 400 = 75%. Those without CASA are 400 − 300 = 100 customers, or 25%, the priority group for cross-selling."
    }
   ],
   "muc_tieu": "Use CASE WHEN to group customers and count or add conditionally within one query.",
   "vi_du": "Branch X has 4 deposit customers: A has 2 CASA accounts, C has 1, and B and D have only savings. COUNT(DISTINCT CASE ...) = 2, so the CASA usage rate = 2 / 4 = 50%. Forget DISTINCT and the numerator becomes 3, giving a wrong 75%.",
   "so": 34,
   "sql": "SELECT branch,\n       COUNT(DISTINCT cust_id) AS total_customers,\n       COUNT(DISTINCT CASE WHEN product_type = 'CASA' THEN cust_id END) AS cust_with_casa,\n       SUM(CASE WHEN product_type = 'CASA' THEN balance ELSE 0 END) AS casa_balance\nFROM accounts\nWHERE data_date = '2026-11-30'\nGROUP BY branch;"
  },
  {
   "id": "b35",
   "ten": "SQL #5: Dates and NULL",
   "the": [
    [
     "Date columns should be type DATE",
     "Dates stored as text ('20261130') or numbers must be converted before comparing or subtracting; otherwise you get wrong results or slow queries."
    ],
    [
     "EXTRACT, DATE_TRUNC, adding and subtracting days",
     "EXTRACT(MONTH FROM date) gets the month; DATE_TRUNC('month', date) goes to the first of the month; data_date - last_txn_date gives a number of days. Function names vary by database, but the meaning is the same."
    ],
    [
     "Period filters: >= start, < next period",
     "Write txn_date >= '2026-11-01' AND txn_date < '2026-12-01' instead of EXTRACT(MONTH ...) = 11: it doesn't mix in November of other years and it is faster on big tables."
    ],
    [
     "Count days from the data date",
     "Days without transactions should be data_date - last_txn_date rather than CURRENT_DATE, so rerunning an old report still gives the right figure."
    ],
    [
     "NULL means 'unknown', not 0",
     "Every comparison with NULL is undetermined, so WHERE drops the row. '= NULL' never matches: use IS NULL, IS NOT NULL. '<> value' also loses NULL rows."
    ],
    [
     "SUM, AVG and COUNT(column) skip NULL",
     "Only COUNT(*) counts every row. COALESCE(a, b) returns the first non-NULL value; only replace NULL with 0 when 0 is the right business meaning, such as having no balance."
    ],
    [
     "Remember",
     "Before analysing, count the NULLs in key columns with COUNT(*) - COUNT(column). Test for NULL with IS NULL. Use one data date across the whole report so it can be reproduced."
    ]
   ],
   "cau": [
    {
     "q": "Why does WHERE last_txn_date = NULL return no rows?",
     "a": [
      "Comparing with NULL is undetermined, so WHERE drops everything",
      "The table has no NULL values",
      "NULL must be in single quotes",
      "Date columns can't be compared"
     ],
     "giai": "NULL means 'unknown', so '= NULL' is neither true nor false, and WHERE only keeps true rows. Write last_txn_date IS NULL."
    },
    {
     "q": "Days without transactions for 3 customers are 10, 20 and NULL. What does AVG return?",
     "a": [
      "15",
      "10",
      "30",
      "NULL"
     ],
     "giai": "AVG skips NULL: (10 + 20) / 2 = 15. 10 is what you get by treating NULL as 0 (30 / 3), which is the wrong meaning."
    },
    {
     "q": "To filter November 2026 transactions, which condition is best?",
     "a": [
      "txn_date >= '2026-11-01' AND txn_date < '2026-12-01'",
      "EXTRACT(MONTH FROM txn_date) = 11",
      "txn_date BETWEEN '2026-11-01' AND '2026-11-31'",
      "txn_date LIKE '%11%'"
     ],
     "giai": "Filtering the column directly gets the right year and is fast. EXTRACT on the month mixes in November of other years; November has no 31st."
    },
    {
     "q": "10,000 customers, 500 are 'Priority'. WHERE segment <> 'Priority' returns only 9,000 rows. Why?",
     "a": [
      "500 customers with a NULL segment were dropped",
      "The query is right; nobody is missing",
      "There are 1,000 Priority customers",
      "GROUP BY is missing"
     ],
     "giai": "There should be 10,000 − 500 = 9,500 rows. The missing 500 have a NULL segment, because '<>' with NULL is not true. Add OR segment IS NULL."
    }
   ],
   "muc_tieu": "Handle date columns and missing NULL values correctly, the two most common sources of error in queries.",
   "vi_du": "As of 30 November, A last transacted on 20 November (10 days), B on 1 November (29 days), C on 1 August (121 days), and D never (NULL). AVG = 160 / 3 ≈ 53.3 days. COALESCE to 0 would give 160 / 4 = 40 days: wrong, because D would be treated as having just transacted.",
   "so": 35,
   "sql": "SELECT cust_id,\n       COALESCE(segment, 'Unsegmented') AS segment,\n       data_date - last_txn_date AS days_inactive\nFROM customers\nWHERE data_date = '2026-11-30'\n  AND (last_txn_date IS NULL OR data_date - last_txn_date > 90);"
  }
 ],
 "ten": "SQL basics",
 "gioi_thieu": "By the end of this course you can write your own SQL to pull, filter, aggregate, join and group customer data."
});
