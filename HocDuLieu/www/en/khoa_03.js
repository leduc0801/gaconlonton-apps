window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k03",
 "so": 3,
 "bai": [
  {
   "id": "b11",
   "ten": "Net interest income (NII) and NIM",
   "the": [
    [
     "NII = Interest income – Interest expense",
     "Net interest income (NII) is interest earned on loans and other earning assets minus interest paid to depositors and on borrowed funds. Always work it out on average balances."
    ],
    [
     "NIM = NII / Average earning assets",
     "Net interest margin (NIM) shows how much net interest each 100 of earning assets makes a year – it lets you compare different sizes."
    ],
    [
     "What earning assets include",
     "Customer loans, interbank deposits and loans, and debt securities. Not cash, fixed assets or assets that earn no interest."
    ],
    [
     "A monthly NIM must be annualised",
     "Annual NIM = (monthly NII / average earning assets for the month) × 365 / days in the month. Comparing 0.41% for one month with 4.95% for a year is wrong."
    ],
    [
     "NIM can be higher than the spread",
     "Part of the assets is funded by equity, which pays no interest, so NIM is usually higher than the asset yield minus the funding cost."
    ],
    [
     "Retail NIM is usually higher",
     "Personal loans earn more than loans to large companies; personal deposits and CASA cost little. In return, running costs and risk are higher."
    ],
    [
     "Remember",
     "Read NII and NIM together: NII gives size, NIM gives margin quality. Rising NII is not necessarily good if NIM is falling."
    ]
   ],
   "cau": [
    {
     "q": "NII is 40 billion a year and average earning assets are 1,000 billion. What is NIM?",
     "a": [
      "4%",
      "40%",
      "0.4%",
      "2.5%"
     ],
     "giai": "40 / 1,000 = 0.04 = 4% a year. Every 100 of earning assets makes 4 of net interest a year."
    },
    {
     "q": "February (28 days): NII 3 billion, average earning assets 1,000 billion. What is the annualised NIM?",
     "a": [
      "About 3.91%",
      "3.6%",
      "0.3%",
      "4%"
     ],
     "giai": "3 / 1,000 = 0.3% for the month; × 365 / 28 ≈ 3.91%. Multiplying by 12 gives 3.6%, ignoring that February is shorter; 0.3% is not annualised."
    },
    {
     "q": "Interest income 100 billion, interest expense 40.6 billion, average earning assets 1,200 billion, interest-bearing funding 1,100 billion. What is NIM?",
     "a": [
      "4.95%",
      "8.33%",
      "5.40%",
      "3.69%"
     ],
     "giai": "NII = 59.4 billion; 59.4 / 1,200 = 4.95%. 5.40% comes from dividing by interest-bearing funding; 8.33% is the asset yield; 3.69% is the funding cost."
    },
    {
     "q": "NII rose 11% but NIM fell. What is the right conclusion?",
     "a": [
      "Growth came from size while the margin is shrinking",
      "The margin improved sharply",
      "The bank cut its funding cost",
      "Earning assets fell"
     ],
     "giai": "NII rising while NIM falls means earning assets grew faster. Find out why the margin shrank: lower loan rates, higher funding costs or a changed mix."
    }
   ],
   "muc_tieu": "Work out and read NII and NIM; annualise a monthly NIM and avoid simple averages of rates.",
   "vi_du": "This year (assumed) NII rose from 40 to 44.4 billion, which sounds great. But average earning assets grew from 1,000 to 1,200 billion, so NIM fell from 4.0% to 3.7%. Had NIM stayed at 4.0%, NII would have been 48 billion: the shrinking margin cost 3.6 billion.",
   "so": 11,
   "sql": ""
  },
  {
   "id": "b12",
   "ten": "FTP – Funds transfer pricing",
   "the": [
    [
     "FTP: buying and selling funds internally",
     "Funds transfer pricing (FTP): units that take deposits 'sell' funds to head office at the FTP buy rate; units that lend 'buy' funds from head office at the FTP sell rate."
    ],
    [
     "Head office takes the risk and keeps the spread",
     "The asset–liability management (ALM) team at head office keeps the gap between the sell and buy rates and in return carries interest rate and liquidity risk. FTP rates usually differ by term."
    ],
    [
     "Deposits earn when the FTP buy rate > the rate paid",
     "Deposit income = average balance × (FTP buy rate – rate paid to customers) × days / 365. Example for a full year: 1,000 billion × (6% – 5%) = 10 billion."
    ],
    [
     "Loans earn when the loan rate > the FTP sell rate",
     "Loan income = average balance × (loan rate – FTP sell rate) × days / 365. Example for a full year: 1,000 billion × (9% – 6.5%) = 25 billion."
    ],
    [
     "The parts add up to the bank's NII",
     "FTP creates no extra profit; it just splits net interest income (NII) fairly among those who made it. Always check that the parts add up to the bank's total NII."
    ],
    [
     "Take care when the FTP rates change",
     "Comparing two periods with different FTP rates: the difference may come from head office changing rates, not the branch doing better. Separate the rate effect from the business effect."
    ],
    [
     "Remember",
     "FTP underpins performance reporting by branch, product and customer. The average FTP margin is weighted by balance. The FTP spread is not yet the final profit."
    ]
   ],
   "cau": [
    {
     "q": "Average deposits 500 billion, 4.8% paid to customers, FTP buy rate 5.5%. What is the full-year FTP income?",
     "a": [
      "3.5 billion",
      "27.5 billion",
      "24 billion",
      "0.35 billion"
     ],
     "giai": "Margin = 5.5% – 4.8% = 0.7%; 500 × 0.7% = 3.5 billion. 27.5 billion and 24 billion come from multiplying by the whole FTP rate or customer rate instead of the gap."
    },
    {
     "q": "Without FTP, how would a branch that only takes deposits be judged?",
     "a": [
      "Always loss-making, even though it brings cheap funding",
      "Always the most profitable",
      "Not affected at all",
      "Credited with interest on loans"
     ],
     "giai": "The branch only has interest costs and no income to offset them. The result: wrong evaluations, targets and rewards, and no reason to gather deposits."
    },
    {
     "q": "A branch has CASA of 300 billion (FTP margin 4.3%) and term deposits of 700 billion (margin 1%). What is the average deposit FTP margin?",
     "a": [
      "1.99%",
      "2.65%",
      "5.30%",
      "1.00%"
     ],
     "giai": "(300 × 4.3% + 700 × 1%) / 1,000 = (12.9 + 7) / 1,000 = 1.99%. 2.65% is the simple average, treating CASA as heavy as term deposits."
    },
    {
     "q": "A branch's FTP income rose sharply on last year. What should you ask first?",
     "a": [
      "Did the FTP rate table change between the two years?",
      "How many staff the branch has",
      "How many more cards were issued",
      "What the bank's total assets are"
     ],
     "giai": "If FTP rates changed, the rise may come from price, not business. Separate the rate effect and the business effect before giving praise."
    }
   ],
   "muc_tieu": "Understand why FTP is needed to judge performance fairly, and work out the FTP spread for deposits and loans.",
   "vi_du": "Assume a full year: branch A only takes deposits, 1,000 billion at 5% paid, FTP buy rate 6%: earns 10 billion. Branch B only lends, 1,000 billion at 9%, FTP sell rate 6.5%: earns 25 billion. Head office keeps 0.5% = 5 billion. Together that is 40 billion, exactly the bank's NII of 1,000 × (9% – 5%).",
   "so": 12,
   "sql": ""
  },
  {
   "id": "b13",
   "ten": "Non-interest income and the income mix",
   "the": [
    [
     "TOI = NII + Non-interest income",
     "Total operating income (TOI) is net interest income (NII) plus non-interest income, before operating costs and provisions."
    ],
    [
     "What non-interest income includes",
     "Net fee income (payments, cards, insurance, digital banking fees minus fee expenses), foreign exchange, securities and other items such as recoveries of written-off debt."
    ],
    [
     "Always use net figures",
     "Cards bring in big fees, but the cost paid to card schemes and for cashback is big too. Net fee income = fee income – fee expense."
    ],
    [
     "Non-interest share = (TOI – NII) / TOI",
     "NII 40 billion, non-interest 15 billion: TOI 55 billion, non-interest share 15 / 55 ≈ 27.3%. The higher it is, the more varied the income."
    ],
    [
     "Fees are a shock absorber",
     "When the net interest margin (NIM) shrinks, banks with a higher non-interest share are hit less. Fees use almost no capital and carry little credit risk."
    ],
    [
     "Lasting or one-off?",
     "Payments, cards and digital banking are lasting sources. Recoveries of written-off debt, gains on selling securities and one-off upfront fees may not come back next year."
    ],
    [
     "Remember",
     "A rising non-interest share may just mean NII fell, making the denominator smaller. Always read the share with the absolute figures and watch for seasonality."
    ]
   ],
   "cau": [
    {
     "q": "NII 60 billion, net fee income 12 billion, foreign exchange 4 billion, other 4 billion. What is the non-interest share?",
     "a": [
      "25%",
      "33%",
      "20%",
      "75%"
     ],
     "giai": "Non-interest = 20 billion, TOI = 80 billion; 20 / 80 = 25%. 33% comes from dividing by NII (20 / 60); 75% is the NII share."
    },
    {
     "q": "Fee income 15 billion, fee expense 5 billion, NII 40 billion, no other income. What is TOI?",
     "a": [
      "50 billion",
      "55 billion",
      "60 billion",
      "45 billion"
     ],
     "giai": "Net fee income = 15 – 5 = 10 billion; TOI = 40 + 10 = 50 billion. 55 billion comes from using gross fees."
    },
    {
     "q": "The non-interest share rose from 25% to 30% while fees were flat. What happened?",
     "a": [
      "NII fell, making the denominator smaller",
      "Fees rose sharply",
      "The bank diversified successfully",
      "Operating costs fell"
     ],
     "giai": "With fees flat and the share up, TOI must have fallen, which means NII fell. This is not good news about diversification."
    },
    {
     "q": "Which item of non-interest income is the least lasting?",
     "a": [
      "Recovering a large written-off loan",
      "Monthly payment fees",
      "Fees from customers using cards regularly",
      "Recurring digital banking fees"
     ],
     "giai": "Recovering written-off debt is a one-off that is hard to repeat. Payment, card and digital banking fees come from regular customer behaviour."
    }
   ],
   "muc_tieu": "Know what TOI includes, work out the non-interest share and understand why banks want it higher.",
   "vi_du": "Assume a shrinking NIM cuts NII by 12.5%. Bank A's NII is 72.7% of a 55 billion TOI: TOI falls 5 / 55 ≈ 9.1%. Bank B has the same 55 billion TOI but NII is 90% of it: TOI falls 12.5% × 90% = 11.25%. Higher non-interest income helps A take the shock better.",
   "so": 13,
   "sql": ""
  },
  {
   "id": "b14",
   "ten": "Costs and CIR",
   "the": [
    [
     "What operating costs include",
     "Staff (usually the biggest), premises (rent, depreciation, ATMs, systems), general admin (marketing, utilities), technology and channels (software, running the app, OTP text messages)."
    ],
    [
     "Not interest expense or provisions",
     "Interest expense is already taken off to get net interest income; credit loss provisions are counted separately. Adding them by mistake makes CIR look unusually high."
    ],
    [
     "CIR = Operating costs / TOI",
     "The cost-to-income ratio (CIR), where TOI is total operating income. Costs 22 billion, TOI 55 billion: CIR 40%, so every 100 of income takes 40 to run."
    ],
    [
     "CIR down: why?",
     "It may be because income rose or costs fell – analyse both sides. Cutting technology investment or training makes CIR look good in the short term but weakens capability in the long term."
    ],
    [
     "Productivity explains CIR",
     "Income per employee, customers per RM (relationship manager), cost per active customer. A high cost per customer suggests a lot of service at the counter."
    ],
    [
     "Compare with similar peers",
     "New branches, many transaction offices and rural areas naturally have a higher CIR. Check the same year-to-date period and whether head office costs have been allocated."
    ],
    [
     "Remember",
     "Lasting levers for lowering retail CIR: moving transactions to digital channels, more products per customer, and an optimised network."
    ]
   ],
   "cau": [
    {
     "q": "TOI 80 billion, operating costs 36 billion. Next year TOI rises 10% and costs rise 5%. What is next year's CIR?",
     "a": [
      "About 43%",
      "45%",
      "40%",
      "About 41%"
     ],
     "giai": "Next year: costs 37.8 billion, TOI 88 billion; 37.8 / 88 ≈ 43%, down from 45%. 40% comes from simply subtracting 5 points. Efficiency improves because income grows faster than costs."
    },
    {
     "q": "Which item is NOT an operating cost when working out CIR?",
     "a": [
      "Credit loss provisions",
      "Staff salaries",
      "Depreciation of IT systems",
      "Marketing costs"
     ],
     "giai": "Provisions and interest expense are outside operating costs. Salaries, depreciation and marketing are all costs of running the business."
    },
    {
     "q": "TOI 55 billion, costs 22 billion. Keeping TOI the same, what is the most costs can be for a 35% CIR?",
     "a": [
      "19.25 billion",
      "20.0 billion",
      "17.6 billion",
      "22.0 billion"
     ],
     "giai": "Costs = 55 × 35% = 19.25 billion, a cut of 2.75 billion. Or, keeping costs at 22 billion, TOI must rise to 22 / 35% ≈ 62.86 billion."
    },
    {
     "q": "Headcount was 105 at the start of the year and 115 at the end, with full-year TOI of 55 billion. What is income per employee?",
     "a": [
      "500 million per person",
      "524 million per person",
      "478 million per person",
      "5 billion per person"
     ],
     "giai": "Average headcount = (105 + 115) / 2 = 110; 55 billion / 110 = 500 million. 524 and 478 million come from using the start or end figure."
    }
   ],
   "muc_tieu": "Work out and read CIR correctly, and use productivity metrics to judge operating efficiency.",
   "vi_du": "Branch X (assumed) handles 1 million transactions a year. Moving 200,000 from the counter (20,000 dong each) to the app (2,000 dong) saves 200,000 × 18,000 = 3.6 billion. Costs fall from 22 to 18.4 billion with TOI of 55 billion: CIR drops from 40% to about 33.5%, provided counter staff move into sales.",
   "so": 14,
   "sql": ""
  },
  {
   "id": "b15",
   "ten": "Provision costs and profit",
   "the": [
    [
     "Provisions: recognising risk early",
     "The bank sets money aside as a cost to cover losses when customers can't repay, as soon as there are warning signs, without waiting until money is actually lost."
    ],
    [
     "The balance differs from the cost",
     "The provision balance sits on the balance sheet (at a point in time). The provision cost sits on the income statement (the extra set aside in the period, which reduces profit)."
    ],
    [
     "Loans slip a group, provisions jump",
     "Loans are put into 5 groups mainly by days overdue, with rising provision rates, for example 0% → 5% → 20% → 50% → 100%. A small amount of bad debt can make up most of the provisions."
    ],
    [
     "Cost = Closing – Opening + Written off",
     "Using provisions to write off bad debt reduces the balance, so it must be topped up. Opening 20 billion, closing need 25.9 billion, written off 8 billion: provision cost 13.9 billion."
    ],
    [
     "Profit = TOI – Costs – Provisions",
     "Profit before tax = total operating income – operating costs – provision cost. 55 – 22 – 13.9 = 19.1 billion: provisions eat about 42% of profit before provisions."
    ],
    [
     "The risk-adjusted margin is the real yardstick",
     "Margin = loan rate – transfer price (FTP) – operating cost on the balance – credit cost. Credit cost = provision cost / average loan balance."
    ],
    [
     "Remember",
     "'Hot' growth can eat into profit after 1–2 years because risk shows up late. Track quality by disbursement cohort and group 2 loans from the first year."
    ]
   ],
   "cau": [
    {
     "q": "TOI 100 billion, operating costs 40 billion. Provisions 30 billion at the start of the year, 36 billion needed at the end, 10 billion of debt written off. What is profit before tax?",
     "a": [
      "44 billion",
      "54 billion",
      "24 billion",
      "50 billion"
     ],
     "giai": "Provision cost = 36 – 30 + 10 = 16 billion; profit = 100 – 40 – 16 = 44 billion. 54 billion forgets to top up the 10 billion written off."
    },
    {
     "q": "Group 2 loans are 30 billion with a 5% provision rate and no collateral. What is the specific provision?",
     "a": [
      "1.5 billion",
      "0.15 billion",
      "15 billion",
      "6 billion"
     ],
     "giai": "30 × 5% = 1.5 billion. With no collateral, the deduction is 0. 6 billion uses group 3's 20% rate by mistake."
    },
    {
     "q": "A consumer loan at 18%, FTP 6%, operating cost 3%, credit cost rising to 9%. What is the risk-adjusted margin?",
     "a": [
      "0%",
      "1%",
      "9%",
      "12%"
     ],
     "giai": "18% – 6% – 3% – 9% = 0%. Credit cost rising just 1 point above 8% wipes out the profit of a high-rate product. 12% only takes off the FTP."
    },
    {
     "q": "A branch's loans grew 50% in the year and bad debt is still low at year end. Why not call it good yet?",
     "a": [
      "Risk usually shows up after 12–24 months",
      "Low bad debt is always wrong data",
      "Loan growth reduces interest income",
      "General provisions haven't changed"
     ],
     "giai": "New loans haven't had many repayments due yet, so bad debt is still low. Track quality by disbursement cohort (vintage) and group 2 loans early."
    }
   ],
   "muc_tieu": "Go from TOI down to profit before tax and judge loan products by risk-adjusted profit.",
   "vi_du": "Assume each product has an average balance of 500 billion. Home loans: 9% – 6% FTP – 0.8% operating – 0.3% credit = 1.9%, a profit of 9.5 billion. Consumer loans: 18% – 6% – 3% – 8% = 1%, a profit of 5 billion. Twice the rate but only about half the risk-adjusted profit.",
   "so": 15,
   "sql": ""
  }
 ],
 "ten": "Business and financial metrics",
 "gioi_thieu": "By the end of this course you can work out and read NII, NIM, FTP, the income mix, CIR, provision cost and risk-adjusted profit for retail banking."
});
