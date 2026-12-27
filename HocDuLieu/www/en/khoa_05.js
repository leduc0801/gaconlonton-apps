window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k05",
 "so": 5,
 "bai": [
  {
   "id": "b21",
   "ten": "Asking the right question",
   "the": [
    [
     "No clear question, no query yet",
     "People often give a topic such as \"look at cards\". Jumping straight into numbers often produces a thick report that misses what was needed, and then it has to be redone."
    ],
    [
     "Who uses it? What decision? By when?",
     "Who uses it sets the level of detail. What decision is the most important question. Needed in 2 hours means rough figures; in 2 weeks means deep analysis."
    ],
    [
     "Specific, measurable, tied to action",
     "A good question states the metric, the group, the period and the benchmark; the metric has a definition and data; different answers lead to different choices."
    ],
    [
     "Nice to know or need to know?",
     "Ask: if the result is A, what do we do; if it's B, what do we do? If the two actions are the same, it is just nice to know and can wait."
    ],
    [
     "Spend = active cards × spend per card",
     "Splitting a metric into parts narrows the question down to where the problem really is."
    ],
    [
     "Avoid questions with the answer built in",
     "\"Prove campaign X worked\" easily leads to picking the numbers you want. Ask instead \"how much extra did campaign X create compared with a control group?\"."
    ],
    [
     "Remember",
     "Ask back: Who uses it, What decision, By when. Send 3–4 lines confirming the question, scope and deadline before you start."
    ]
   ],
   "cau": [
    {
     "q": "Active cards were 50,000 in Q2 and 45,000 in Q3; average spend per active card was 8 million in both. What caused the fall in spend?",
     "a": [
      "Entirely the fall in active cards",
      "A fall in spend per card",
      "Both factors equally",
      "It can't be told"
     ],
     "giai": "Spend went from 400 to 360 billion (−10%), exactly matching the fall in active cards; spend per card didn't change. Next question: who are the 5,000 cards that stopped being used?"
    },
    {
     "q": "You get the request \"analyse deposits for me\". What is the most important thing to ask back?",
     "a": [
      "What decision will the result be used for?",
      "Which tool to draw the charts with?",
      "Whether all historical data is needed?",
      "How many pages the report should be?"
     ],
     "giai": "Knowing the decision tells you the right metrics, scope and depth. The other questions are presentation details."
    },
    {
     "q": "Which test helps tell \"nice to know\" from \"need to know\"?",
     "a": [
      "Would result A or B lead to a different action?",
      "Is the data already in the warehouse?",
      "Which manager asked for it?",
      "Does the question contain a number?"
     ],
     "giai": "If you would act the same whatever the result, the question isn't tied to a decision; it is just nice to know."
    },
    {
     "q": "What is wrong with the question \"Prove campaign X worked\"?",
     "a": [
      "The answer is built in, so numbers get picked to fit",
      "It is too narrow, with not enough data",
      "It has no comparison period, so it can't be worked out",
      "Nothing, it is a good question"
     ],
     "giai": "Ask neutrally: how much extra did campaign X create compared with a control group that didn't take part?"
    }
   ],
   "muc_tieu": "Turn a vague request into a specific, measurable analysis question tied to a business decision.",
   "vi_du": "The request: \"analyse cards for me\". Asking back: it's for the quarterly meeting, to choose which customers get a Q4 offer, needed before Friday. Rewritten: \"Why did Q3 credit card spend fall 10% on Q2, which segment did it fall in most, so we can choose who to activate in Q4?\"",
   "so": 21,
   "sql": ""
  },
  {
   "id": "b22",
   "ten": "MECE and issue trees",
   "the": [
    [
     "MECE: no overlaps, no gaps",
     "MECE (mutually exclusive, collectively exhaustive): each customer or each unit of balance belongs to exactly one branch, and the branches add up to the total."
    ],
    [
     "Check: do the branches add up to the total?",
     "Splitting by age \"under 25 / 25–40 / 41–60 / over 60\" is MECE. Splitting into \"young / borrowers / Priority\" both overlaps and leaves gaps. You can add an \"Other\" branch."
    ],
    [
     "Issue tree: split until it can be measured",
     "Break the big question into smaller ones until each final branch can be answered by one query or one table."
    ],
    [
     "Add-up splits and multiply splits",
     "Add-up splits by component: loans = home + car + consumer... Multiply splits by driver: loans = number of borrowers × average balance per borrower."
    ],
    [
     "Don't add up ratio metrics",
     "Average loan per customer or bad debt ratios across branches can't be added. Work them out again from the total numerator and denominator."
    ],
    [
     "One splitting rule per level",
     "Mixing \"by channel\" and \"by product\" at the same level makes the parts add up to more than the total. Stop at the level that has data and someone who can act."
    ],
    [
     "Remember",
     "Test MECE by adding up. A metric tree quantifies how much each branch contributes to the change in the total, and each branch should have an owner."
    ]
   ],
   "cau": [
    {
     "q": "2,000 borrowers at the start averaging 200 million; 2,200 at the end averaging 190 million. How much of the change comes from customer numbers?",
     "a": [
      "+40 billion",
      "+18 billion",
      "−22 billion",
      "+38 billion"
     ],
     "giai": "(2,200 − 2,000) × 200 million = +40 billion. The average balance part = 2,200 × (−10 million) = −22 billion. Total +18 billion, matching 418 − 400."
    },
    {
     "q": "Which way of splitting customers is MECE?",
     "a": [
      "By age: under 25, 25–40, 41–60, over 60",
      "Young, borrowers, Priority",
      "By channel and by product at the same level",
      "App users, card holders"
     ],
     "giai": "The age groups don't overlap and cover every customer. The others have people in several groups or in none."
    },
    {
     "q": "Branch A has a 2% bad debt ratio and branch B 4%. What is the combined ratio?",
     "a": [
      "Not enough data; you need each branch's loans",
      "3%",
      "6%",
      "4%"
     ],
     "giai": "The combined ratio = total bad debt / total loans. If A has far more loans, the result is closer to 2%; don't average or add."
    },
    {
     "q": "A deposit analysis includes only CASA and savings, and the total doesn't match the report. What is the mistake?",
     "a": [
      "A missing branch, such as certificates of deposit",
      "Overlapping branches",
      "The tree is too deep",
      "Adding up ratio metrics"
     ],
     "giai": "Some deposit products are missing, so the branches don't add up to the total: it breaks the \"no gaps\" part of MECE."
    }
   ],
   "muc_tieu": "Break a problem into branches with no overlaps and no gaps, and build a metric tree to find exactly where the numbers changed.",
   "vi_du": "September: 5,000 borrowers × 100 million = 500 billion. October: 5,000 + 300 new − 500 paid off = 4,800 borrowers × 110 million = 528 billion. From customer numbers: −200 × 100 million = −20 billion. From the average balance: 4,800 × 10 million = +48 billion. Total +28 billion, which matches.",
   "so": 22,
   "sql": ""
  },
  {
   "id": "b23",
   "ten": "Hypothesis-driven thinking",
   "the": [
    [
     "A hypothesis: a provisional answer",
     "A specific cause you can test. Instead of pulling 30 tables, get just the data needed to prove or disprove it."
    ],
    [
     "Avoid \"boiling the ocean\"",
     "Analysing every dimension and every metric takes days without reaching a conclusion. A hypothesis tells you what data you need and when to stop."
    ],
    [
     "Specific, disprovable, tied to action",
     "\"Because the market is tough\" can't be tested. \"Affluent customers are not renewing maturing deposits\" can."
    ],
    [
     "Write \"if it's true, we'll see…\"",
     "Each sign is a query to run. If it holds, dig deeper and propose action; if not, cross it out, note why and move to another hypothesis."
    ],
    [
     "Start with big impact and easy tests",
     "Contribution = change in the branch / change in the total. The branch contributing most is where to put the first hypothesis."
    ],
    [
     "Always consider data errors",
     "A sudden drop may come from a changed product code or missing month-end data. Check before looking for a business cause."
    ],
    [
     "Remember",
     "Hypothesis first, data second. Ask yourself \"what data would disprove it?\" to avoid confirmation bias. Record the hypotheses that were disproved too."
    ]
   ],
   "cau": [
    {
     "q": "Total loans fell 40 billion: home −30, consumer −20, car +10. What is the consumer branch's contribution?",
     "a": [
      "50%",
      "−50%",
      "33%",
      "20%"
     ],
     "giai": "−20 / −40 = 50%. Home 75%, car −25% (against the trend); total 100%. 33% comes from wrongly dividing by the absolute total of 60."
    },
    {
     "q": "Which hypothesis is the easiest to test?",
     "a": [
      "Affluent customers are not renewing 6–12-month deposits",
      "Because the market is tough",
      "Because customers don't like the bank any more",
      "Because the economy is slowing"
     ],
     "giai": "It is specific about the customer group, product and behaviour, so it can be tested with renewal rates by term."
    },
    {
     "q": "New accounts dropped suddenly from one particular day, equally in every channel. Which hypothesis should you check first?",
     "a": [
      "A change in how the data is recorded",
      "A competitor running a promotion",
      "An app bug in the ID check step",
      "Customers no longer need accounts"
     ],
     "giai": "A drop across all channels from one specific day points to a change in data logic. An app bug would only hit the online channel."
    },
    {
     "q": "You only run queries that support the manager's hypothesis. What is the biggest risk?",
     "a": [
      "Missing data that could disprove it",
      "Taking too much time",
      "Slow queries",
      "Not enough charts"
     ],
     "giai": "This is confirmation bias. Actively run queries that could disprove the hypothesis."
    }
   ],
   "muc_tieu": "Set a hypothesis first, then get only the data needed to prove or disprove it, so analysis is quick and focused.",
   "vi_du": "Term deposits fell 50 billion: under 6 months +5, 6–12 months −45, over 12 months −10. The 6–12-month term made up −45 / −50 = 90% of the fall, so the hypothesis \"competitors raised 6–12-month rates\" is tested first.",
   "so": 23,
   "sql": ""
  },
  {
   "id": "b24",
   "ten": "Comparing the right way",
   "the": [
    [
     "A number only means something against a benchmark",
     "Previous period: short-term trend. Same period last year: real growth. Plan: how much is done. Competitors: position. System average: better or worse than the norm."
    ],
    [
     "Growth = (now − base) / base",
     "MoM compares with the month before, YoY with the same month last year. Both periods must have the same definition, scope and units."
    ],
    [
     "If there's seasonality, use YoY",
     "January often jumps thanks to Tết bonuses. Comparing with December is too rosy; comparing with the same month last year shows real growth."
    ],
    [
     "Changes in rates are in percentage points",
     "CASA falling from 30% to 28% is down 2 percentage points, which is down 6.7% in relative terms. Say which one you mean so listeners don't get it wrong."
    ],
    [
     "Normalise before comparing units",
     "Compare balance per customer, per RM or per office instead of totals between two branches of different sizes."
    ],
    [
     "Small base, misleading percentages",
     "A new product going from 2 to 6 billion is +200% but only +4 billion. Always give both the absolute and the relative figure."
    ],
    [
     "Remember",
     "Before writing up or down: against which benchmark and why, do both periods have the same definition and data date, and have you normalised for size?"
    ]
   ],
   "cau": [
    {
     "q": "January last year 1,200 billion, December last year 1,250 billion, January this year 1,320 billion. What is YoY growth for January this year?",
     "a": [
      "10%",
      "5.6%",
      "5.3%",
      "4.2%"
     ],
     "giai": "YoY = (1,320 − 1,200) / 1,200 = 10%. 5.6% is MoM (70 / 1,250); 5.3% comes from wrongly dividing by this period."
    },
    {
     "q": "The bad debt ratio rose from 2% to 2.5%. Which way of saying it is right?",
     "a": [
      "Up 0.5 percentage points, or 25% in relative terms",
      "Up 0.5%, or 25 percentage points",
      "Up 25 percentage points",
      "Up 2.5%"
     ],
     "giai": "The gap between the two rates is 0.5 percentage points. Relative: 0.5 / 2 = 25%."
    },
    {
     "q": "Branch A: 500 billion, 25,000 customers with balances. Branch B: 300 billion, 10,000 customers. Which statement is right?",
     "a": [
      "B has a higher balance per customer than A",
      "A has better-quality customers than B",
      "Both are equally deep",
      "A has 25 million per customer"
     ],
     "giai": "A: 500,000 / 25,000 = 20 million; B: 300,000 / 10,000 = 30 million. A is bigger in total but B's relationships are deeper."
    },
    {
     "q": "When should YoY be preferred over MoM?",
     "a": [
      "When the metric has strong seasonality such as Tết",
      "When closely tracking a running campaign",
      "When you only have the last two months of data",
      "When comparing two branches in the same month"
     ],
     "giai": "YoY removes seasonality. MoM suits catching short-term moves and tracking a running campaign."
    }
   ],
   "muc_tieu": "Pick the right benchmark, work out growth correctly and normalise by size so you don't reach the wrong conclusion.",
   "vi_du": "Deposits were 1,000 billion at the end of December and 1,150 billion at the end of January: MoM +15%. But last year January also rose 16.3% thanks to Tết bonuses. YoY is only (1,150 − 1,070) / 1,070 ≈ +7.5%. In fact this year grew more slowly.",
   "so": 24,
   "sql": ""
  },
  {
   "id": "b25",
   "ten": "\"So what\": from data to insight",
   "the": [
    [
     "Four levels of a report",
     "Describe, diagnose, mean, act: what happened, where and why, so what, what to do. Most reports stop at describing; an insight needs meaning and action too."
    ],
    [
     "The 4-part insight frame",
     "Data, Finding, Meaning, Action. Data has a benchmark; the finding shows where it is concentrated; meaning states the impact; action says who does what, for which group, by when and measured how."
    ],
    [
     "Put meaning into money",
     "\"Affects profit\" is much weaker than \"adds 9.6 billion a year to funding cost\". A money figure tells managers how much it is worth spending to fix it."
    ],
    [
     "What does losing CASA cost?",
     "Extra interest cost = average total deposits × fall in the CASA share × (term rate − CASA rate)."
    ],
    [
     "Action must be specific",
     "\"Push cross-selling harder\" is vague. State the customer group, the team, the deadline, the metric and a control group if there is one."
    ],
    [
     "Less but better: at most 3 insights",
     "15 findings of equal weight leave readers not knowing what to prioritise. Pick at most 3, ordered by impact from biggest down."
    ],
    [
     "Remember",
     "For each conclusion, ask: does the reader know what to do next, who does it, and how much money or risk it is worth? If not, go back to the Finding."
    ]
   ],
   "cau": [
    {
     "q": "Average deposits 5,000 billion, CASA share down 1 point, term rate 5%, CASA rate 0.5%. How much does interest cost rise each year?",
     "a": [
      "2.25 billion",
      "2.5 billion",
      "50 billion",
      "0.25 billion"
     ],
     "giai": "5,000 × 1% = 50 billion moves to term deposits; 50 × (5% − 0.5%) = 2.25 billion. 2.5 billion forgets to take off the CASA rate."
    },
    {
     "q": "A report says: \"Loans grew 5% year on year.\" Which level is this?",
     "a": [
      "Describe",
      "Diagnose",
      "Meaning",
      "Action"
     ],
     "giai": "It only repeats the figure, without saying where or why it grew, so what, or what to do."
    },
    {
     "q": "Which action is best for an insight about dormant cards?",
     "a": [
      "A first-transaction offer for dormant cards, over 3 months",
      "Push card activation harder",
      "Pay more attention to customers",
      "Keep tracking the active rate"
     ],
     "giai": "A good action names the target group, the specific step and the time frame; it should also come with a metric and a control group."
    },
    {
     "q": "Why not use the simple average (0.2% + 5%) / 2 as the average deposit rate?",
     "a": [
      "It doesn't reflect changes in the funding mix",
      "Because you must multiply by 12 months",
      "Because the CASA rate is too small",
      "Because it only works for one period"
     ],
     "giai": "The simple average is always 2.6% whether CASA is 25% or 23%. Use a weighted average by balance share."
    }
   ],
   "muc_tieu": "Write insights with all 4 parts: Data, Finding, Meaning, Action, with the impact put into money.",
   "vi_du": "Average total deposits 10,000 billion, CASA at 0.2% a year, term deposits at 5% a year. The CASA share fell from 25% to 23%. Extra interest cost = 10,000 × 2% × (5% − 0.2%) = 9.6 billion a year, about 0.8 billion a month.",
   "so": 25,
   "sql": ""
  }
 ],
 "ten": "Analytical thinking",
 "gioi_thieu": "By the end of this course you can turn a vague request into a clear question, break the problem down, test hypotheses, compare fairly and write insights that lead to action."
});
