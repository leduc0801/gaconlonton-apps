window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k08",
 "so": 8,
 "bai": [
  {
   "id": "b36",
   "ten": "SQL #6: Subqueries and CTEs",
   "the": [
    [
     "A subquery: a query inside a query",
     "The result of a SELECT can be a source table (FROM (...) x) or a list to filter on (WHERE cust_id IN (SELECT ...)). Use it when you need to aggregate first and then work further."
    ],
    [
     "CTE: WITH name AS (...)",
     "A CTE (common table expression) names each step at the top of the statement, and the final SELECT reuses it like a table. It reads top to bottom like steps done by hand."
    ],
    [
     "One step, one job",
     "For example: step 1 gets September's active customers, step 2 gets October's, and the final step joins them. Small steps make errors quick to find."
    ],
    [
     "Check each step",
     "Run each CTE on its own and count rows and distinct customers before moving on. A multiplied-rows error caught at step 1 costs far less than one found in the final report."
    ],
    [
     "Finding the difference: LEFT JOIN + IS NULL",
     "Take last period's set, LEFT JOIN this period's, and keep rows where the right-hand key is NULL: these are customers present last period but gone this period. Flip it to find new customers."
    ],
    [
     "Remember",
     "For multi-step problems, write CTEs with meaningful step names and run and check each step. Use LEFT JOIN with IS NULL, or NOT EXISTS, to find the difference between two sets."
    ]
   ],
   "cau": [
    {
     "q": "There are two CTEs, t9 and t10 (active customers each month). How do you find new customers in October?",
     "a": [
      "t10 LEFT JOIN t9, keep rows where t9.cust_id IS NULL",
      "t9 LEFT JOIN t10, keep rows where t10.cust_id IS NULL",
      "t9 INNER JOIN t10",
      "t10 INNER JOIN t9, keep rows where t9.cust_id IS NULL"
     ],
     "giai": "The base set is October, so it goes on the left. Rows not found in September have t9.cust_id as NULL: these are the new customers. The other way round gives the lost customers."
    },
    {
     "q": "What is the main advantage of CTEs over nesting many subqueries?",
     "a": [
      "Easy to read, run and check step by step",
      "Always many times faster",
      "No need to filter the data date",
      "Automatically removes duplicate rows"
     ],
     "giai": "CTEs mainly help organise the logic clearly. Speed depends on the database; CTEs don't filter or remove duplicates on their own."
    },
    {
     "q": "Active in September: 20,000; in October: 22,000; in both: 18,000. How many customers became newly active in October?",
     "a": [
      "4,000",
      "2,000",
      "22,000",
      "40,000"
     ],
     "giai": "New = in October but not September = 22,000 − 18,000 = 4,000. 2,000 is only the net change, after taking off 2,000 lost customers."
    },
    {
     "q": "Step 1 of a CTE gives 1.2 million rows but only 1 million customer IDs. What should you do?",
     "a": [
      "Stop and check for duplicates before joining further",
      "Ignore it; the final step will sort itself out",
      "Add ORDER BY to remove duplicates",
      "Switch to INNER JOIN in the last step"
     ],
     "giai": "More rows than customers means duplicates. Carrying on will multiply rows in later joins; fix it at the step where it starts."
    }
   ],
   "muc_tieu": "Break a complex query into readable, checkable steps with subqueries and CTEs.",
   "vi_du": "September had 50,000 active customers and October 48,000; 45,000 were active in both months. So 50,000 − 45,000 = 5,000 customers stopped being active, and 48,000 − 45,000 = 3,000 became newly active in October.",
   "so": 36,
   "sql": "WITH t9 AS (\n  SELECT DISTINCT cust_id FROM transactions\n  WHERE txn_date >= '2026-09-01' AND txn_date < '2026-10-01'\n),\nt10 AS (\n  SELECT DISTINCT cust_id FROM transactions\n  WHERE txn_date >= '2026-10-01' AND txn_date < '2026-11-01'\n)\nSELECT COUNT(*) AS lost_active\nFROM t9\nLEFT JOIN t10 ON t9.cust_id = t10.cust_id\nWHERE t10.cust_id IS NULL;"
  },
  {
   "id": "b37",
   "ten": "SQL #7: Window functions",
   "the": [
    [
     "OVER (PARTITION BY ... ORDER BY ...)",
     "A window function works across a group of related rows but keeps every row, unlike GROUP BY, which collapses them into one. PARTITION BY splits the groups and ORDER BY sorts within each group."
    ],
    [
     "ROW_NUMBER: numbering 1, 2, 3",
     "ROW_NUMBER() OVER (PARTITION BY cust_id ORDER BY txn_date DESC) = 1 is each customer's latest transaction. The number is always unique, even when values tie."
    ],
    [
     "RANK and DENSE_RANK for ties",
     "Two equal rows get the same rank. RANK skips (1, 1, 3), DENSE_RANK doesn't (1, 1, 2). Use them to rank branches by balance."
    ],
    [
     "LAG/LEAD: the previous and next period",
     "LAG(balance) OVER (PARTITION BY cust_id ORDER BY month) returns that same customer's balance last month, so you can work out growth on a single row."
    ],
    [
     "SUM() OVER: running totals and shares",
     "SUM(sales) OVER (PARTITION BY branch ORDER BY month) gives running sales across months; without ORDER BY it gives the group total, used to work out each row's share."
    ],
    [
     "Filter window functions in an outer step",
     "You can't write WHERE ROW_NUMBER() ... = 1 directly, because WHERE runs before window functions. Work it out in a CTE or subquery, then filter in the outer step."
    ],
    [
     "Remember",
     "When you need to keep detail rows while comparing within a group, use a window function. Check that PARTITION BY is at the right level (customer, branch) and ORDER BY runs the right way in time."
    ]
   ],
   "cau": [
    {
     "q": "To get each customer's latest transaction, which approach do you use?",
     "a": [
      "ROW_NUMBER by cust_id, date descending, take number 1",
      "MAX(amount) GROUP BY cust_id",
      "LAG(txn_date) by cust_id",
      "ROW_NUMBER by cust_id, date ascending, take number 1"
     ],
     "giai": "Numbering within each customer by date descending makes number 1 the newest transaction. Date ascending gives the first; MAX amount gives the biggest."
    },
    {
     "q": "Balances for 3 branches: 500, 500 and 300. What RANK by balance descending does the 300 branch get?",
     "a": [
      "3",
      "2",
      "1",
      "4"
     ],
     "giai": "The two 500 branches share rank 1, and RANK skips rank 2, so the 300 branch is rank 3. DENSE_RANK would give 2."
    },
    {
     "q": "What is the main difference between SUM() OVER (PARTITION BY branch) and SUM() with GROUP BY branch?",
     "a": [
      "OVER keeps every row; GROUP BY collapses each group to one row",
      "OVER is always faster",
      "GROUP BY can't work out totals",
      "Both give the same number of rows"
     ],
     "giai": "The window function attaches the group total to each detail row, handy for each customer's share; GROUP BY returns one row per branch."
    },
    {
     "q": "From LAG: last month's balance 400 million, this month 300 million. What is the growth?",
     "a": [
      "−25%",
      "−33.3%",
      "+33.3%",
      "+25%"
     ],
     "giai": "(300 − 400) / 400 = −25%. Divide by the previous period; dividing by this period (−100 / 300 ≈ −33.3%) is a common mistake."
    }
   ],
   "muc_tieu": "Rank, work out running totals and compare periods for each customer without losing the detail rows.",
   "vi_du": "Customer A had a balance of 200 million in September and 250 million in October. LAG returns 200 on the October row, so growth = (250 − 200) / 200 = 25%. The September row has no previous period, so LAG gives NULL.",
   "so": 37,
   "sql": "SELECT cust_id, month, balance,\n       LAG(balance) OVER (PARTITION BY cust_id ORDER BY month) AS prev_month_balance,\n       balance - LAG(balance) OVER (PARTITION BY cust_id ORDER BY month) AS change\nFROM month_balance;"
  },
  {
   "id": "b38",
   "ten": "SQL #8: Performance on a big warehouse",
   "the": [
    [
     "Filter early by date and partition",
     "Big tables are usually split into partitions by date. Filtering data_date or txn_date right at the start lets the system read only what it needs instead of scanning the whole table."
    ],
    [
     "Select only the columns you need, avoid SELECT *",
     "Analytics warehouses usually store data by column: every extra column is more data to read and send over the network. List exactly the columns you need."
    ],
    [
     "Shrink before you JOIN",
     "Filter and aggregate the transactions table to customer–month level first, then join to the customers table. Joining billions of detail rows and filtering afterwards is the slowest way."
    ],
    [
     "Temporary tables for intermediate steps",
     "If an intermediate result is used several times, save it in a temporary table instead of recomputing it in every query. It is easier to check and lighter on the system."
    ],
    [
     "Don't wrap filter columns in functions",
     "WHERE EXTRACT(YEAR FROM txn_date) = 2026 makes it hard for the system to skip data it doesn't need. Write txn_date >= '2026-01-01' AND txn_date < '2027-01-01'."
    ],
    [
     "Understand how the data is distributed",
     "A parallel warehouse spreads rows across many machines by a distribution key. Joining on that key is fast; joining on another column means moving data between machines."
    ],
    [
     "Remember",
     "Filter early, select few columns, shrink before joining, save intermediate steps. Test on one day or with LIMIT first, then run the full period, and avoid peak hours."
    ]
   ],
   "cau": [
    {
     "q": "On a transactions table with billions of rows, which approach runs faster?",
     "a": [
      "Filter the month, aggregate by customer, then JOIN",
      "JOIN all transactions to customers, then filter the month",
      "SELECT * and filter in Excel",
      "JOIN first and add ORDER BY to speed it up"
     ],
     "giai": "Filtering and aggregating first makes the table hundreds of times smaller before the expensive join. ORDER BY only adds sorting work."
    },
    {
     "q": "Why avoid WHERE EXTRACT(YEAR FROM txn_date) = 2026 on a big table?",
     "a": [
      "It makes it hard for the system to skip data it doesn't need",
      "The syntax is wrong on every system",
      "EXTRACT returns the wrong year",
      "It pulls in 2025 data too"
     ],
     "giai": "Wrapping the column in a function loses the benefit of date partitions or indexes. Comparing a date range directly gives the same result faster."
    },
    {
     "q": "A table has 500 columns and you need 5. What harm does SELECT * do on a column-store warehouse?",
     "a": [
      "It reads and sends many times more data",
      "None, the speed is the same",
      "It makes SUM wrong",
      "It drops NULL rows automatically"
     ],
     "giai": "A column store only reads the columns asked for. Asking for 500 instead of 5 reads about 100 times more, plus sending it over the network."
    },
    {
     "q": "An intermediate step is used in 4 different reports every morning. What is the best approach?",
     "a": [
      "Work it out once, save a temporary table, and have the reports read it",
      "Rewrite the step in all 4 queries",
      "Run all 4 queries at once at peak time",
      "Remove the date filter to share it"
     ],
     "giai": "Saving the intermediate result means working it out once instead of four times, lighter on the system, and the reports use the same figure."
    }
   ],
   "muc_tieu": "Write queries that run fast on tables with billions of rows without clogging a shared system.",
   "vi_du": "The transactions table has 3 billion rows over 3 years, about 2.7 million rows a day. Filtering to one month before the JOIN leaves only about 82 million rows, under 3% of the data to read.",
   "so": 38,
   "sql": "WITH monthly_txn AS (\n  SELECT cust_id, COUNT(*) AS num_txn, SUM(amount) AS total_amount\n  FROM transactions\n  WHERE txn_date >= '2026-11-01' AND txn_date < '2026-12-01'\n  GROUP BY cust_id\n)\nSELECT k.segment, SUM(g.num_txn) AS num_txn, SUM(g.total_amount) AS total_amount\nFROM monthly_txn g\nLEFT JOIN customers k\n       ON g.cust_id = k.cust_id AND k.data_date = '2026-11-30'\nGROUP BY k.segment;"
  },
  {
   "id": "b39",
   "ten": "Excel for analysis",
   "the": [
    [
     "Separate data, calculations and presentation",
     "The data sheet holds only the raw table, the calculation sheet holds formulas, and the presentation sheet holds tables and charts. Swapping in new data doesn't break formulas."
    ],
    [
     "PivotTable: drag-and-drop summaries",
     "Drag branch to rows, product to columns and loans to values and you have a cross-table in seconds. Add a slicer to filter quickly by month."
    ],
    [
     "XLOOKUP or INDEX-MATCH instead of VLOOKUP",
     "Lookups that don't depend on a column number don't break when columns are inserted and can look to the left. Always handle the not-found case instead of leaving a #N/A error."
    ],
    [
     "SUMIFS, COUNTIFS: conditional sums",
     "=SUMIFS(Balance, Branch, \"X\", Product, \"CASA\") adds up branch X's CASA balance. It is like SUM(CASE WHEN ...) in SQL."
    ],
    [
     "Power Query: clean and refresh",
     "Record the steps to import, filter, change types and merge tables once; next time just click Refresh. It replaces error-prone manual copy-paste."
    ],
    [
     "Know when to move to SQL/Python",
     "When data passes the limit of about 1 million rows per sheet, the file is slow, you need to join several big tables or it repeats daily, process it in SQL or Python and use Excel to present."
    ],
    [
     "Remember",
     "Separate data, calculations and presentation. Pivot to explore, SUMIFS and XLOOKUP to calculate, Power Query to refresh. Big or repeated data goes to SQL or Python."
    ]
   ],
   "cau": [
    {
     "q": "A column was inserted into a lookup table and VLOOKUP(..., 3, FALSE) now returns the wrong value. What is more robust?",
     "a": [
      "XLOOKUP or INDEX-MATCH pointing straight at the result column",
      "Change 3 to 4 every time a column is inserted",
      "Change FALSE to TRUE",
      "Copy and paste values by hand"
     ],
     "giai": "VLOOKUP uses a column number, so it breaks when columns are inserted. XLOOKUP and INDEX-MATCH point directly at the result column. TRUE is an approximate match and more error-prone."
    },
    {
     "q": "A weekly report needs 3 files imported, filtered and merged in exactly the same way each time. Which Excel tool fits?",
     "a": [
      "Power Query",
      "PivotTable",
      "Conditional formatting",
      "Charts"
     ],
     "giai": "Power Query records the import, cleaning and merge steps; next time just Refresh. PivotTables summarise once the data is clean."
    },
    {
     "q": "To add up branch X's CASA balance, which formula is right?",
     "a": [
      "=SUMIFS(Balance, Branch, \"X\", Product, \"CASA\")",
      "=SUMIF(Balance, \"X\", \"CASA\")",
      "=COUNTIFS(Branch, \"X\", Product, \"CASA\")",
      "=SUM(Balance, \"X\", \"CASA\")"
     ],
     "giai": "SUMIFS takes the range to add first, then each pair of condition range and value. COUNTIFS only counts rows and doesn't add balances."
    },
    {
     "q": "When should you move from Excel to SQL/Python?",
     "a": [
      "Several million rows that must be redone every day",
      "A 200-row table that needs one chart",
      "Colouring cells above a threshold",
      "Presenting a summary table"
     ],
     "giai": "An Excel sheet holds at most about 1.05 million rows and slows down as it grows. Big, repeated data belongs in SQL/Python; Excel is for presentation."
    }
   ],
   "muc_tieu": "Use PivotTables, lookup functions, SUMIFS and Power Query to analyse quickly and refresh easily.",
   "vi_du": "A November pivot of loans by branch × product: branch X has 1,200 billion, made up of home loans 720 billion (60%), consumer 300 billion (25%) and household business 180 billion (15%). Switch the slicer to October to compare straight away.",
   "so": 39,
   "sql": ""
  },
  {
   "id": "b40",
   "ten": "Python and automation (overview)",
   "the": [
    [
     "Done by hand 3 times? Automate it",
     "Regular, repeated work with the same steps and the same data source is the top candidate. The third time you do it by hand is the time to write a script."
    ],
    [
     "pandas: Excel in code",
     "Python's pandas library reads CSV, Excel and SQL results into a table (DataFrame), then filters, groups, joins and pivots like Excel, but handles millions of rows and reruns with one command."
    ],
    [
     "Get – process – export – send",
     "An automated report: get data with SQL, process it with pandas, export Excel or charts, then send it. Each step is a piece of code that runs on a schedule."
    ],
    [
     "Count the benefit in hours saved",
     "A weekly report taking 2 hours of copy-paste, done by a script in 2 minutes: about 100 hours saved a year, plus fewer manual errors."
    ],
    [
     "Automation needs controls too",
     "Add automatic checks: row counts, totals against last period, missing values. Log and alert when something is off; don't let a script quietly send wrong figures."
    ],
    [
     "Start small",
     "Pick one simple repeated report and automate the most time-consuming part first (usually merging files and cleaning). Keep the code with comments so others can carry on."
    ],
    [
     "Remember",
     "Automate work that is repeated, stable and time-consuming. SQL gets the data, pandas processes it, Excel presents it. Always include a check on the figures before sending."
    ]
   ],
   "cau": [
    {
     "q": "Which job should be automated first?",
     "a": [
      "A repeated weekly report with the same steps, taking 2 hours",
      "A one-off analysis for a new proposal",
      "Writing comments for management",
      "A meeting to agree metric definitions"
     ],
     "giai": "Automation pays most for regular work with fixed steps. One-off work or work needing judgement stays manual."
    },
    {
     "q": "A report takes 3 hours a week; a script runs in 5 minutes but takes 20 hours to write. Roughly when does it pay for itself?",
     "a": [
      "About 7 weeks",
      "About 20 weeks",
      "About 1 week",
      "It never pays off"
     ],
     "giai": "Each week saves 3 hours − 5 minutes ≈ 2.9 hours. 20 / 2.9 ≈ 7 weeks to recover the time spent writing the script."
    },
    {
     "q": "A script sends a report automatically every morning. Which step should never be missing?",
     "a": [
      "Checking row counts and totals against last period before sending",
      "Turning off all error messages to keep it tidy",
      "Running SELECT * to get all the data",
      "Deleting the log after each run"
     ],
     "giai": "Automation can send wrong figures in bulk if the source has errors. Automatic checks and alerts keep the figures reliable."
    },
    {
     "q": "5 million transaction rows must be aggregated by customer every day and a summary exported. What is a sensible split?",
     "a": [
      "SQL or pandas aggregates, Excel holds only the summary",
      "Open all 5 million rows in Excel and pivot",
      "Aggregate by hand with copy-paste every morning",
      "Send all 5 million rows to readers"
     ],
     "giai": "Processing big volumes in SQL or pandas is fast and repeatable; Excel is limited to about 1.05 million rows per sheet and is best kept for presentation."
    }
   ],
   "muc_tieu": "Recognise work that should be automated and understand Python's role in analysis.",
   "vi_du": "Every Monday an analyst downloads 12 branch files, merges and cleans them and builds a summary in 2 hours. A pandas script reads all 12 files, merges them, checks the totals and exports Excel in 2 minutes, saving about 100 hours a year.",
   "so": 40,
   "sql": ""
  }
 ],
 "ten": "Advanced SQL and Excel",
 "gioi_thieu": "By the end of this course you can write multi-step queries, rank and compare periods, run fast on a big warehouse, use Excel well and know when to automate."
});
