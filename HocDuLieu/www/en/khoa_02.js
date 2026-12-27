window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k02",
 "so": 2,
 "bai": [
  {
   "id": "b06",
   "ten": "Deposits: savings and CASA",
   "the": [
    [
     "Three groups of deposit products",
     "Current accounts (salary, transfers, QR payments); demand savings; term savings (higher rates; withdrawing early usually only earns the demand rate)."
    ],
    [
     "CASA is the cheapest funding",
     "CASA (current and savings accounts) is deposits with no fixed term, mostly current accounts. CASA ratio = CASA balance / total deposit balance."
    ],
    [
     "Term deposits compete on price, CASA on convenience",
     "Term savings compete on interest rates. For CASA the rate barely matters: customers keep money there because the app is handy, transfers are free and their salary lands there – the bank must be the customer's 'main bank'."
    ],
    [
     "End of period: a one-day snapshot",
     "End-of-period balances are easy to read but easy to push up on the last day of a month or quarter. Don't use them to work out interest income or cost."
    ],
    [
     "Average = Sum of daily balances / Number of days",
     "It shows the funding the bank really had to use, so it is the one for interest. Deposit 300 million on the 21st and keep it to the end of a 30-day month: 300 × 10 / 30 = 100 million."
    ],
    [
     "Funding cost is weighted by share",
     "CASA 30% at 0.2% and term deposits 70% at 5%: funding cost = 30% × 0.2% + 70% × 5% = 3.56%. Don't take the simple average (0.2% + 5%) / 2 = 2.6%."
    ],
    [
     "Remember",
     "When reading a deposit report, look at the mix and money moving between CASA and term deposits, split by product, term, segment and channel; watch for seasons like pay days and Tết."
    ]
   ],
   "cau": [
    {
     "q": "A customer deposits 600 million on the 16th and keeps it to the end of a 30-day month. What is the monthly average balance?",
     "a": [
      "300 million",
      "600 million",
      "280 million",
      "320 million"
     ],
     "giai": "The 16th to the 30th is 15 days: 600 × 15 / 30 = 300 million. 280 million comes from missing one day; 600 million is the end-of-period balance."
    },
    {
     "q": "Deposits of 1,000 billion: CASA 400 billion at 0.2%, term deposits 600 billion at 5%. What is the average funding cost?",
     "a": [
      "3.08%",
      "2.60%",
      "3.56%",
      "5.20%"
     ],
     "giai": "(400 × 0.2% + 600 × 5%) / 1,000 = (0.8 + 30) / 1,000 = 3.08%. 2.60% is the simple average; 3.56% is for a 30% CASA mix."
    },
    {
     "q": "To work out a branch's monthly interest cost, which balance should you use?",
     "a": [
      "The average balance for the month",
      "The end-of-month balance",
      "The highest balance in the month",
      "The sum of daily balances"
     ],
     "giai": "Interest builds up with the days money stays at the bank, so use the average balance. Summing the days without dividing by the number of days inflates it many times."
    },
    {
     "q": "A high-rate campaign lifted term deposits by 500 billion while total deposits rose 200 billion. How much is really new money?",
     "a": [
      "200 billion",
      "500 billion",
      "300 billion",
      "700 billion"
     ],
     "giai": "New money is the rise in total deposits: 200 billion. The other 300 billion just moved from CASA to term deposits, raising funding cost without adding funding."
    }
   ],
   "muc_tieu": "Tell term savings and CASA apart, and use end-of-period balances, average balances and the CASA ratio correctly.",
   "vi_du": "Bank A (assumed) raised its 12-month rate to 5.5%. After 2 months, 12-month deposits rose 500 billion but total deposits rose only 200 billion: 300 billion was existing customers moving money from CASA (0.2%). Interest cost rose by about 300 × 5.3% = 15.9 billion a year for funding that was not new.",
   "so": 6,
   "sql": ""
  },
  {
   "id": "b07",
   "ten": "Retail lending",
   "the": [
    [
     "Secured and unsecured",
     "Secured: home loans, car loans, household business loans, loans against savings books. Unsecured: personal consumer loans, overdrafts, credit cards."
    ],
    [
     "Better security → lower rate",
     "The rate must cover funding, running costs, risk and profit. With an asset to sell on default, losses are lower: lower rates, longer terms and bigger limits."
    ],
    [
     "LTV = Loan / Appraised value",
     "Loan to value (LTV) uses the value set by the bank's appraisal. A flat valued at 3 billion with a 2.1 billion loan: LTV 70%, so the price can fall up to 30% and still cover the debt."
    ],
    [
     "Asset prices fall → LTV rises",
     "The lower the LTV, the thicker the safety cushion. When property prices fall, the LTV of the whole portfolio rises, so track it regularly."
    ],
    [
     "Average rate = Σ(share × rate)",
     "Or total interest income / total average loan balance. Don't take the simple average of the rates, because high-rate products (cards, unsecured) usually make up a small share."
    ],
    [
     "Classify in three ways",
     "By collateral, by purpose (housing, consumer, business) and by term. A household business loan secured on a house is still secured – avoid counting it twice."
    ],
    [
     "Remember",
     "Don't judge a product by its rate alone. Split secured and unsecured when reporting growth, rates and bad debt; track LTV and the mix."
    ]
   ],
   "cau": [
    {
     "q": "A customer borrows 1.6 billion against an asset valued at 2 billion. What is the LTV?",
     "a": [
      "80%",
      "125%",
      "20%",
      "60%"
     ],
     "giai": "LTV = 1.6 / 2 = 80%. 125% comes from dividing the wrong way round; 20% is the remaining safety cushion."
    },
    {
     "q": "A portfolio has 800 billion at 8% and 200 billion at 18%. What is the average rate?",
     "a": [
      "10%",
      "13%",
      "26%",
      "8%"
     ],
     "giai": "(800 × 8% + 200 × 18%) / 1,000 = (64 + 36) / 1,000 = 10%. 13% is the simple average, ignoring that the 8% loans are 80% of the balance."
    },
    {
     "q": "Why do unsecured loans usually have higher rates than home loans?",
     "a": [
      "There is no asset to sell on default",
      "Unsecured loans have longer terms",
      "Unsecured loans have lower funding costs",
      "Unsecured loans always have big limits"
     ],
     "giai": "If the customer can't pay, the bank has no asset to recover, so losses are higher; the risk premium in the rate is bigger as a result."
    },
    {
     "q": "A loan has an LTV of 60%. The asset price falls 20% and the loan stays the same. What is the new LTV?",
     "a": [
      "75%",
      "80%",
      "48%",
      "40%"
     ],
     "giai": "The value is now 80%, so LTV = 60% / 0.8 = 75%. 80% comes from simply adding 20 points; 48% from multiplying instead of dividing."
    }
   ],
   "muc_tieu": "Classify personal loans by collateral, work out LTV and the portfolio's weighted average rate.",
   "vi_du": "An assumed 1,000 billion portfolio: home loans 500 billion at 8%, cars 150 billion at 8.5%, household business 250 billion at 7%, unsecured 80 billion at 14%, cards 20 billion at 25%. Interest income 86.45 billion, an average rate of 8.645% a year. The simple average of the five rates gives 12.5%, out by almost 4 percentage points.",
   "so": 7,
   "sql": ""
  },
  {
   "id": "b08",
   "ten": "Cards and payments",
   "the": [
    [
     "Debit cards: the customer's own money",
     "Spending comes from the current account; the bank lends nothing. The main value: keeping money in the account (more CASA) and creating regular transactions."
    ],
    [
     "Credit cards: spend now, pay later",
     "There is an interest-free period; if the customer pays only part of the statement, the rest becomes a revolving balance charged at a high rate, because it is an unsecured loan."
    ],
    [
     "Three income sources from cards",
     "Interchange (the issuing bank's share of the fee a shop pays when the card is used), annual and other fees, and interest on revolving balances."
    ],
    [
     "Income needs card use, costs don't",
     "Almost every income source only appears when the card is used; issuing, management and system costs arise even when the card sits in a wallet."
    ],
    [
     "Active = Cards with transactions / Valid cards",
     "Count only financial transactions (spending, withdrawals), not balance checks or PIN changes. State whether it is measured over 1 or 3 months, because each gives a different figure."
    ],
    [
     "Revolve = Interest-bearing balance / Total balance",
     "A high revolve rate means good interest income, but customers paying only the minimum for months on end is a sign of financial strain – read it together with the overdue rate."
    ],
    [
     "Remember",
     "Cards issued is only an input. Track the active rate, spend per active card, revolve rate, overdue loans and net income per card. The card balance is a balance; don't add up the days."
    ]
   ],
   "cau": [
    {
     "q": "There are 80,000 valid cards and 28,000 had a transaction this month. What is the active rate?",
     "a": [
      "35%",
      "65%",
      "28%",
      "54%"
     ],
     "giai": "28,000 / 80,000 = 35%. 65% is the dormant share; 54% comes from dividing by the cards with no transactions (28,000 / 52,000)."
    },
    {
     "q": "Card balances total 400 billion, of which 120 billion bears interest. What is the revolve rate?",
     "a": [
      "30%",
      "70%",
      "43%",
      "12%"
     ],
     "giai": "120 / 400 = 30%. 70% is the part paid in full; 43% comes from dividing by the interest-free part (120 / 280)."
    },
    {
     "q": "Why do 'active cards' matter more than 'cards issued'?",
     "a": [
      "Income needs card use, costs don't",
      "Issuing cards costs nothing",
      "Active cards have no annual fee",
      "Cards issued can't be counted"
     ],
     "giai": "Interchange, fees and revolving interest all need the card to be used; issuing and management costs apply to every card. Dormant cards only cost money."
    },
    {
     "q": "To measure spend per card as a picture of real user behaviour, what should the denominator be?",
     "a": [
      "Active cards",
      "All cards ever issued",
      "Valid cards at period end",
      "All the bank's customers"
     ],
     "giai": "Dividing by valid or issued cards dilutes the metric because it includes unused cards. Dividing by active cards measures the people actually spending."
    }
   ],
   "muc_tieu": "Understand where cards make money and why active cards matter more than cards issued.",
   "vi_du": "A portfolio of 100,000 cards (assumed), 45% active. Each active card earns about 1.895 million a year; each dormant card costs 0.2 million a year. Income = 45,000 × 1.895 ≈ 85.3 billion; the 55,000 dormant cards cost 11 billion. Lifting activity to 55% adds about 19 billion without issuing a single new card.",
   "so": 8,
   "sql": ""
  },
  {
   "id": "b09",
   "ten": "Digital banking",
   "the": [
    [
     "Count people, not visits",
     "A customer who opens the app 30 times a month is still 1 active user. Always count distinct customer numbers."
    ],
    [
     "Registered users are only an input",
     "The number who signed up almost only goes up, like cards issued. Real users are measured by MAU (monthly active users) – distinct people active at least once in the month."
    ],
    [
     "Real use rate = MAU / Registered users",
     "1.2 million MAU from 2 million registered users = 60%. Registered users rising while this rate falls is a sign of sign-ups just to hit targets."
    ],
    [
     "Engagement = DAU / MAU",
     "DAU (daily active users) is the people active in a day; divide the monthly average DAU by MAU. 25% means each user opens the app about 7–8 days in a 31-day month."
    ],
    [
     "Digital transaction share",
     "Financial transactions through digital channels / all transactions across channels. Say whether it is by count or value: by value it is usually lower because large transactions often happen at the counter."
    ],
    [
     "Don't add up monthly MAU",
     "Someone active in all 3 months would be counted 3 times. Quarterly MAU must recount the distinct people across the quarter. eKYC and the online account-opening funnel are counted by person too."
    ],
    [
     "Remember",
     "MAU up but transactions per person down means user quality is falling. Separate new and existing users before concluding."
    ]
   ],
   "cau": [
    {
     "q": "An app has 1.5 million registered users, MAU of 900,000 and average DAU of 180,000. What is DAU/MAU?",
     "a": [
      "20%",
      "60%",
      "12%",
      "50%"
     ],
     "giai": "180,000 / 900,000 = 20%. 60% is MAU / registered users; 12% comes from dividing DAU by registered users."
    },
    {
     "q": "MAU for July, August and September were 1.0, 1.1 and 1.2 million. What is Q3 MAU?",
     "a": [
      "Recount the distinct people in the quarter",
      "3.3 million",
      "1.1 million",
      "1.2 million"
     ],
     "giai": "Adding the months double-counts people active in several months. Taking the highest month or the average isn't the number of distinct people in the quarter either."
    },
    {
     "q": "By count, 90% of transactions go through the app; by value only 50%. What is the most reasonable explanation?",
     "a": [
      "Large transactions are still often done at the counter",
      "The data must be wrong",
      "The app records values wrongly",
      "Counter customers make more transactions"
     ],
     "giai": "The app gets many small, frequent transactions; large ones (big withdrawals or deposits) still often go through the counter. That is why you always say whether it is by count or value."
    },
    {
     "q": "Online account funnel: 10,000 sign-ups, 8,000 pass ID checks, 7,500 open an account, 3,000 make a first transaction. Where is the biggest drop?",
     "a": [
      "From opening an account to the first transaction",
      "From sign-up to ID check",
      "From ID check to opening an account",
      "It can't be told"
     ],
     "giai": "The last step loses 4,500 people (60% of 7,500), more than the 2,000 and 500 lost earlier. Action should focus on getting the first transaction."
    }
   ],
   "muc_tieu": "Work out and read digital channel metrics correctly: registered users, MAU, DAU/MAU, digital transaction share and transactions per user.",
   "vi_du": "September (assumed): MAU 1 million, 9 million digital transactions, 9 per person. October after a gift-for-installing campaign: MAU 1.2 million (+20%), transactions 9.6 million (+6.7%), only 8 per person (–11%). Most new users logged in for the gift and haven't transacted yet.",
   "so": 9,
   "sql": ""
  },
  {
   "id": "b10",
   "ten": "Bancassurance and fee services",
   "the": [
    [
     "What non-lending income includes",
     "Payment and account fees; card fees; commission from selling insurance through the bank (bancassurance); foreign exchange and fund distribution. Free digital transactions are slowly shrinking payment fees."
    ],
    [
     "Bancassurance: the bank as an agent",
     "The bank introduces and sells life insurance (long-term, with premiums over many years) and non-life insurance (health, home, car, loan cover – usually 1 year) to earn commission."
    ],
    [
     "Commission = Σ(premium × rate)",
     "Commission rates differ by product and policy year; the first year is high and later years much lower. Average rate = total commission / total premium, not the simple average."
    ],
    [
     "A falling average is not always bad",
     "A falling average commission rate may come from the mix shifting to low-commission products, not from a worse agency contract. Separate the mix effect before concluding."
    ],
    [
     "Measuring quality: cancellations and persistency",
     "The cancellation rate in the free-look period (customers can cancel and get their premium back; the bank usually has to return the commission) and year-2 persistency (policies still paying premiums in the second year)."
    ],
    [
     "Mis-selling",
     "Selling a product that doesn't fit the need or giving poor advice, for example presenting insurance as a savings book, or tying insurance to loan approval. The law is tightening up on this more and more."
    ],
    [
     "Remember",
     "Judge bancassurance on net commission after refunds, cancellation rate, persistency and complaints – split by branch, staff and product – not just sales."
    ]
   ],
   "cau": [
    {
     "q": "Life premiums 60 billion (30% commission), non-life 40 billion (15% commission). What is the average commission rate?",
     "a": [
      "24%",
      "22.5%",
      "27%",
      "45%"
     ],
     "giai": "Commission = 18 + 6 = 24 billion on 100 billion of premiums = 24%. 22.5% is the simple average, ignoring that life is 60% of sales."
    },
    {
     "q": "Each product's commission rate is unchanged, but the average fell from 27% to 24%. Why?",
     "a": [
      "The share of low-commission products grew",
      "The insurer cut commission",
      "More customers cancelled",
      "Total premiums fell"
     ],
     "giai": "With each rate unchanged, the average can only change through the mix: low-commission non-life became a bigger part. This is the mix effect."
    },
    {
     "q": "2,000 policies issued; 120 cancelled in the free-look period; another 380 didn't pay in year 2. What is year-2 persistency?",
     "a": [
      "75%",
      "81%",
      "94%",
      "25%"
     ],
     "giai": "Still in force = 2,000 – 120 – 380 = 1,500; 1,500 / 2,000 = 75%. 81% forgets to remove the cancellations; 94% removes only the cancellations."
    },
    {
     "q": "Why does a bank need to measure insurance cancellations?",
     "a": [
      "Cancellations mean commission refunds and signal mis-selling",
      "Cancellations raise fee income",
      "Cancellations improve persistency",
      "Because customers aren't allowed to cancel"
     ],
     "giai": "Three angles: revenue (commission must be refunded), customers (they bought without understanding or needing it) and compliance (an early sign of mis-selling)."
    }
   ],
   "muc_tieu": "Work out commission and the weighted average commission rate, measure cancellation and persistency, and spot mis-selling.",
   "vi_du": "Branch X (assumed) led insurance sales for the quarter with 40 billion in premiums. But its free-look cancellation rate was 15%, 2.5 times the 6% average; most cancelled policies were sold to customers who had just had a loan paid out. Proposal: judge on net commission, review advice, and link a cancellation threshold to bonuses.",
   "so": 10,
   "sql": ""
  }
 ],
 "ten": "Retail banking products",
 "gioi_thieu": "By the end of this course you understand the structure and core metrics of deposits, lending, cards, digital banking and bancassurance, so you read product figures correctly."
});
