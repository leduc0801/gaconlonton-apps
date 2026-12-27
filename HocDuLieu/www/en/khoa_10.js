window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k10",
 "so": 10,
 "bai": [
  {
   "id": "b46",
   "ten": "Cohort analysis",
   "the": [
    [
     "A cohort = a group that joined at the same time",
     "Group customers by the month they opened an account (or took a loan, or activated). Each group is tracked separately over time."
    ],
    [
     "The cohort table: rows, columns, cells",
     "Rows are the joining month, columns are months since joining (month 0, 1, 2…), and cells are the share still active or an average value."
    ],
    [
     "Read across a row: one group ageing",
     "Going across a row shows whether that group drops off fast or slowly. The biggest drop is usually in the first 1–3 months."
    ],
    [
     "Read down a column: compare intakes",
     "The same 'month 3' column shows which group kept customers better at the same age. This is the fair way to compare campaign quality."
    ],
    [
     "Don't mix old and new customers",
     "The overall active rate can look stable because good old customers make up for weak new ones. Split into cohorts to see problems early."
    ],
    [
     "Remember",
     "Cohorts answer 'which intake of customers is better?'. Always compare at the same age, never 12-month customers against 2-month customers."
    ]
   ],
   "cau": [
    {
     "q": "In a retention cohort table, what are the rows and columns usually?",
     "a": [
      "Rows: joining month; columns: months since joining",
      "Rows: branches; columns: products",
      "Rows: customers; columns: balance",
      "Rows: calendar month; columns: segment"
     ],
     "giai": "Cohorts group by when customers joined and measure by age, so groups are compared at the same point."
    },
    {
     "q": "The March cohort has 5,000 customers and 1,500 are still active by month 2. What is the retention rate?",
     "a": [
      "30%",
      "70%",
      "15%",
      "33%"
     ],
     "giai": "1,500 / 5,000 = 30%. 70% is the share that dropped off."
    },
    {
     "q": "To know whether the June campaign brought in low-quality customers, how should you compare?",
     "a": [
      "Compare active rates at the same age with other cohorts",
      "Compare total active customers in June with May",
      "Compare new accounts opened in June against plan",
      "Compare the whole bank's year-end balance"
     ],
     "giai": "Comparing at the same age is fair. Total active customers are masked by old customers; new openings measure quantity, not quality."
    },
    {
     "q": "The bank-wide active rate is steady at 50%, but new cohorts retain worse and worse. Why doesn't the overall rate show it?",
     "a": [
      "Stable old customers mask weak new ones",
      "The cohort table was worked out wrong",
      "New customers don't affect the overall rate",
      "The overall rate always equals the average of cohorts"
     ],
     "giai": "Old customers are the majority, so they dominate the overall rate. The problem in new groups only shows when you split by cohort."
    }
   ],
   "muc_tieu": "Track and compare the quality of customer groups by when they joined.",
   "vi_du": "The June account-opening cohort from a cash-gift campaign has 10,000 customers; by month 3 only 2,000 still transact (20%). Normal cohorts keep 45% at month 3. The campaign drew many people but of low quality.",
   "so": 46,
   "sql": ""
  },
  {
   "id": "b47",
   "ten": "Funnel analysis",
   "the": [
    [
     "A funnel = a sequence of steps",
     "For example, opening an account online: download the app → register → electronic identity check (eKYC) → open the account → first transaction. People leave at every step."
    ],
    [
     "Step rate = next step / previous step",
     "A step's conversion rate = people passing this step / people at the previous step. The whole-funnel rate = people at the end / people at the start."
    ],
    [
     "Find the step with the biggest drop",
     "The step with the lowest conversion is usually where improvements pay off most. Don't look only at the whole-funnel rate."
    ],
    [
     "Split by group to find the cause",
     "Split by operating system, channel, age and time of day. A drop concentrated in one group usually points to a specific fault."
    ],
    [
     "Set a clear time window",
     "Define how long users have to reach the next step, for example 7 days. Without a window, the rate changes depending on the day you pull the figures."
    ],
    [
     "Remember",
     "A funnel answers 'where do customers drop off?'. Fix the biggest drop first, then measure the whole funnel again to be sure the problem hasn't just moved to the next step."
    ]
   ],
   "cau": [
    {
     "q": "1,000 people reach the online loan screen, 400 fill in the application, 300 are approved, 240 are disbursed. What is the whole-funnel conversion?",
     "a": [
      "24%",
      "80%",
      "60%",
      "40%"
     ],
     "giai": "Whole funnel = 240 / 1,000 = 24%. 80% is just the approval → disbursement step (240 / 300)."
    },
    {
     "q": "In the same funnel, which step loses the most?",
     "a": [
      "Reach screen → fill in application",
      "Fill in application → approved",
      "Approved → disbursed",
      "All steps lose the same"
     ],
     "giai": "Step rates: 40%, 75%, 80%. The first step keeps only 40%, the biggest drop, so look for the cause there first."
    },
    {
     "q": "eKYC pass rates on Android are far lower than on iOS. What is a sensible next step?",
     "a": [
      "Split by device model and app version to pin down the fault",
      "Remove the eKYC step entirely",
      "Spend more on ads to attract users",
      "Conclude Android users are low quality"
     ],
     "giai": "A drop concentrated in one group suggests a technical fault. Split further to narrow it down before fixing."
    },
    {
     "q": "Why set a time window (for example 7 days) for a funnel?",
     "a": [
      "So the rate doesn't change with the day the figures are pulled",
      "So the funnel has more steps",
      "To raise the conversion rate",
      "Because the law requires it"
     ],
     "giai": "Without a window, someone midway today counts as dropped but passes the step next week, making figures impossible to compare."
    }
   ],
   "muc_tieu": "Measure conversion at each step to find where most customers drop off.",
   "vi_du": "10,000 people register, 6,000 pass eKYC (60%), 5,400 open an account (90%), 2,700 make a first transaction (50%). Whole funnel: 2,700 / 10,000 = 27%. The eKYC step loses 40%, mostly from blurry ID photos, so improving the photo instructions comes first.",
   "so": 47,
   "sql": ""
  },
  {
   "id": "b48",
   "ten": "RFM and behavioural grouping",
   "the": [
    [
     "R – Recency: the latest time",
     "Days since the last transaction. The more recent the better; customers who haven't transacted for a long time churn easily."
    ],
    [
     "F – Frequency: how often",
     "Number of transactions in a period, for example 6 months. High frequency shows the bank is part of the customer's daily habits."
    ],
    [
     "M – Monetary: value",
     "Total transaction value or spending in the period. It shows how much the customer brings in."
    ],
    [
     "Score each dimension 1–5",
     "Split customers into 5 equal groups on each dimension. For R, fewer days means a higher score; for F and M, a larger value means a higher score."
    ],
    [
     "Combine scores into behaviour groups",
     "555 is loyal and high value; low R but high F and M is 'at risk'; all three low is 'dormant'. Each group gets its own action."
    ],
    [
     "Remember",
     "RFM is simple, easy to explain and needs only transaction data. Prioritise once-valuable groups whose R is worsening: keeping them is cheaper than finding new customers."
    ]
   ],
   "cau": [
    {
     "q": "For credit card customers, what does 'Frequency' measure?",
     "a": [
      "Number of card swipes in the period",
      "Days since the last swipe",
      "Total spending",
      "Credit limit"
     ],
     "giai": "F is transaction frequency. Days since the last one is R, total spending is M; the credit limit isn't part of RFM."
    },
    {
     "q": "Which group does a customer with R=1, F=5, M=5 belong to?",
     "a": [
      "At risk of churning",
      "Loyal, high value",
      "Dormant",
      "New customer"
     ],
     "giai": "Used to transact a lot at high value but hasn't come back for a while: a sign they're about to leave and need keeping."
    },
    {
     "q": "When scoring R, how does a customer who transacted 3 days ago compare with one 90 days ago?",
     "a": [
      "The 3-day customer scores higher",
      "The 90-day customer scores higher",
      "Both score the same",
      "R isn't scored by days"
     ],
     "giai": "R is scored in reverse: the fewer days since the last transaction, the better, so the higher the score."
    },
    {
     "q": "Which group should get retention resources first?",
     "a": [
      "High F and M but falling R",
      "High R, F and M",
      "Low R, F and M",
      "High R, low F and M"
     ],
     "giai": "This group is high value and showing signs of leaving, so keeping it pays most. The 555 group is fine; the dormant group is low value."
    }
   ],
   "muc_tieu": "Group customers by transaction behaviour on three dimensions: R, F and M.",
   "vi_du": "Credit card customer A spent 20 million a month all year (high F and M) but hasn't used the card for 60 days (low R), scoring R=1, F=5, M=5: 'at risk'. Add them to a call list to find out why and offer a retention deal.",
   "so": 48,
   "sql": ""
  },
  {
   "id": "b49",
   "ten": "Churn analysis",
   "the": [
    [
     "Define churn before counting",
     "Churn can be closing an account, a balance falling to near 0, or no transactions for N days. Write down the threshold and the period."
    ],
    [
     "'Soft' churn is more common than closing",
     "Retail customers rarely close accounts; they leave them and move to another bank. Counting only closed accounts underestimates the problem."
    ],
    [
     "Churn rate = churned / start of period",
     "Take the customers at the start of the period, count those who churned during it and divide by the starting number. Don't add new customers to the denominator."
    ],
    [
     "Early signals",
     "Steadily falling balances, fewer and fewer transactions, salary no longer paid into the account, savings closed and not renewed. Spotting them early leaves time to keep the customer."
    ],
    [
     "Measure by segment",
     "The overall rate hides hot spots. Losing a priority customer costs far more than losing a mass customer with a small balance."
    ],
    [
     "Remember",
     "Define clearly, measure by segment, watch early signals. The goal isn't to count those who left but to keep those about to leave."
    ]
   ],
   "cau": [
    {
     "q": "At the start of the year there are 50,000 customers; during the year 4,000 churn and 10,000 new customers join. What is the annual churn rate?",
     "a": [
      "8%",
      "6.7%",
      "20%",
      "12%"
     ],
     "giai": "Rate = 4,000 / 50,000 = 8%. Adding new customers to the denominator (4,000 / 60,000 ≈ 6.7%) is wrong."
    },
    {
     "q": "Which churn definition suits savings customers?",
     "a": [
      "All deposits closed and not renewed within 60 days",
      "At least one deposit reaches maturity",
      "Withdrawing part of the principal",
      "The balance falls 1% in the month"
     ],
     "giai": "A good definition states a clear behaviour and time window. A deposit maturing or a partial withdrawal is normal, not churn."
    },
    {
     "q": "Which signal predicts churn most strongly for individual customers?",
     "a": [
      "Salary no longer paid into the account",
      "Logging into the app in the evening",
      "Opening another debit card",
      "Adding to savings"
     ],
     "giai": "The salary account is the main relationship. When salary moves, the cash flow moves elsewhere and other transactions usually follow."
    },
    {
     "q": "What bias comes from counting only closed accounts to measure churn?",
     "a": [
      "It underestimates, because many people just stop using their account",
      "It overestimates the churn rate",
      "No bias",
      "The churn rate is always 0"
     ],
     "giai": "Most customers churn 'softly': they don't close the account, they stop using it. Counting only closures misses them."
    }
   ],
   "muc_tieu": "Define, measure and spot churning customers early.",
   "vi_du": "At the start of the quarter, 20,000 customers have their salary paid into their account. During the quarter, 1,000 stop receiving salary and their balance falls by over 80%, a quarterly churn rate of 5%. Those with similar signs who haven't fully left are added to a retention contact list.",
   "so": 49,
   "sql": ""
  },
  {
   "id": "b50",
   "ten": "Cross-selling and next product suggestions",
   "the": [
    [
     "The product holding matrix",
     "Each row is a customer, each column a product, each cell yes or no. One look shows the gaps: what customers have and what they lack."
    ],
    [
     "Basket analysis: products that go together",
     "Measure which products are often held together. A lift above 1 means two products go together more than chance would suggest."
    ],
    [
     "Similar profiles → suggestions",
     "Customers similar in age, income and behaviour usually need similar products. A product popular in a similar group that the customer doesn't have is a candidate."
    ],
    [
     "Next Best Offer: the single best suggestion",
     "Instead of offering everything, pick the one product with the highest acceptance chance and value, at the right time and through the right channel."
    ],
    [
     "Fit the need, avoid mis-selling",
     "Suggestions must fit the customer's needs and means. Pushy cross-selling raises cancellations and loses trust."
    ],
    [
     "Remember",
     "Good cross-selling = data to find the gaps + the right timing + measuring results against a control group."
    ]
   ],
   "cau": [
    {
     "q": "A customer has just received their first salary into their account. What is the most sensible next suggestion?",
     "a": [
      "A debit card and automatic online savings",
      "A 20-year home loan",
      "High-premium life insurance",
      "A high-limit credit card straight away"
     ],
     "giai": "A new worker needs everyday spending and small savings. A home loan or high-premium insurance doesn't fit their means yet and risks mis-selling."
    },
    {
     "q": "10,000 customers: 20% have a credit card, 30% have insurance, 12% have both. What is the lift of this product pair?",
     "a": [
      "2",
      "0.6",
      "1.2",
      "0.4"
     ],
     "giai": "If independent, the share with both would be 20% × 30% = 6%. It is actually 12%, so lift = 12% / 6% = 2: the two products often go together."
    },
    {
     "q": "Which question does a product holding matrix help answer?",
     "a": [
      "Which customers lack which products",
      "Which customers will default",
      "Which product has the highest interest rate",
      "Which branch has the lowest cost"
     ],
     "giai": "The matrix shows who has and hasn't each product, that is, the gaps for cross-selling."
    },
    {
     "q": "How do you correctly measure a cross-selling campaign's effect?",
     "a": [
      "Compare purchase rates between the offered group and a control group",
      "Count products sold in the month",
      "Compare sales with last month",
      "Ask relationship managers whether they're satisfied"
     ],
     "giai": "Some customers buy without being offered. Only the difference from the control group is the real effect."
    }
   ],
   "muc_tieu": "Find the right product to suggest next to each customer.",
   "vi_du": "Of 1,000 home loan customers, 600 have insurance and 500 have a credit card. The 500 without a card go on a card suggestion list for relationship managers, with an instalment offer for furniture.",
   "so": 50,
   "sql": ""
  }
 ],
 "ten": "Retail banking topic analyses",
 "gioi_thieu": "By the end, you can do the 5 most-used retail analyses yourself: cohort, funnel, RFM, churn and cross-selling."
});
