window.NOIDUNG_EN = window.NOIDUNG_EN || [];
window.NOIDUNG_EN.push({
 "id": "k09",
 "so": 9,
 "bai": [
  {
   "id": "b41",
   "ten": "Descriptive statistics",
   "the": [
    [
     "The mean is easily pulled off course",
     "The mean adds everything up and divides by the number of observations. Just a few customers with very large balances are enough to pull the mean up, so it no longer represents a typical customer."
    ],
    [
     "The median = the middle value",
     "Sort the data from smallest to largest; the median is the halfway point: half are lower, half are higher. The median is barely affected by extreme values."
    ],
    [
     "Customer balances are usually right-skewed",
     "Most customers have small balances and a few have very large ones, making a long tail on the right. Then the mean is bigger than the median, so use the median to talk about a typical customer."
    ],
    [
     "Percentiles: P25, P75, P90",
     "P90 is the level that 90% of customers are below. P25 and P75 give the range of the middle half. Percentiles help set segment thresholds on solid ground."
    ],
    [
     "The standard deviation measures spread",
     "A large standard deviation means the data is spread widely around the mean. Two branches with the same mean but different standard deviations have very different customer mixes."
    ],
    [
     "Remember",
     "Always put the mean next to the median. A big gap signals skewed data or outliers. Report percentiles too so readers see the whole picture."
    ]
   ],
   "cau": [
    {
     "q": "5 customers have balances (million dong) of 2, 3, 5, 10 and 480. What is the median?",
     "a": [
      "5 million",
      "100 million",
      "10 million",
      "3 million"
     ],
     "giai": "Sorted ascending, the middle (3rd) value is 5. The mean = 500 / 5 = 100 million, pulled up by the 480 million customer."
    },
    {
     "q": "The mean balance is 80 million and the median is 5 million. Which conclusion is most accurate?",
     "a": [
      "The distribution is right-skewed; a few large customers pull the mean up",
      "Most customers have balances around 80 million",
      "The data is definitely wrong and should be deleted",
      "The distribution is symmetrical around 80 million"
     ],
     "giai": "A mean far above the median is the classic sign of right skew. It is a natural feature of balances, not necessarily an error."
    },
    {
     "q": "P90 of credit card balances is 30 million. What does it mean?",
     "a": [
      "90% of customers have a card balance under 30 million",
      "90% of total balances belong to customers above 30 million",
      "The average card balance is 30 million",
      "10% of customers have a balance under 30 million"
     ],
     "giai": "The 90th percentile is the mark that 90% of observations fall below. It is about the number of customers, not the share of balances or the average."
    },
    {
     "q": "Two branches both have an average balance of 50 million; X has a standard deviation of 10 million and Y has 200 million. Which view is reasonable?",
     "a": [
      "Y's customers differ widely; look at the median too",
      "Both branches have the same customer mix",
      "X has more large customers than Y",
      "Y definitely has a higher total balance"
     ],
     "giai": "The same mean with very different standard deviations means a different spread. Y may have a few very large customers and many very small ones."
    }
   ],
   "muc_tieu": "Describe a data distribution correctly with the mean, median, percentiles and standard deviation.",
   "vi_du": "Bank A has 10,000 savings customers with a total balance of 800 billion dong, an average of 80 million per customer. But the median is only 5 million: half of customers have under 5 million. A few hundred customers with balances in the tens of billions pulled the average up.",
   "so": 41,
   "sql": ""
  },
  {
   "id": "b42",
   "ten": "Distributions and outliers",
   "the": [
    [
     "A histogram shows the shape of the data",
     "A histogram splits values into ranges and counts the observations in each. One look shows whether the data is skewed, how many peaks it has or whether points stray far away."
    ],
    [
     "Boxplot: a P25–P75 box and whiskers",
     "The box holds the middle 50% of observations, and the line inside is the median. Points beyond the whiskers are drawn separately: they are outlier candidates."
    ],
    [
     "IQR = P75 – P25",
     "The IQR is the interquartile range. A common rule: values above P75 + 1.5 × IQR or below P25 – 1.5 × IQR are outliers. It doesn't assume a normal distribution."
    ],
    [
     "z-score: how far from the mean",
     "z = (value – mean) / standard deviation. Usually |z| > 3 is considered unusual, but it is less reliable when data is heavily skewed, because the mean and standard deviation get pulled."
    ],
    [
     "An outlier: an error or a special customer?",
     "Before handling it, check the source: wrong unit, wrong customer type code, duplicate entry? If it is a real customer with a large value, that is valuable information, not junk."
    ],
    [
     "Remember",
     "Don't delete outliers by reflex. Fix them if they're errors; keep and report them separately if they're real; use the median or a cap when you need a stable metric."
    ]
   ],
   "cau": [
    {
     "q": "P25 = 10, P75 = 30 (million dong). Under the 1.5 × IQR rule, what is the upper outlier threshold?",
     "a": [
      "60 million",
      "45 million",
      "50 million",
      "30 million"
     ],
     "giai": "IQR = 30 – 10 = 20. Upper threshold = 30 + 1.5 × 20 = 60 million. 45 comes from wrongly taking 1.5 × 30."
    },
    {
     "q": "Income has a mean of 20 million and a standard deviation of 5 million. What z-score does a customer earning 45 million have?",
     "a": [
      "5",
      "9",
      "2.25",
      "25"
     ],
     "giai": "z = (45 – 20) / 5 = 5, that is 5 standard deviations from the mean, above the usual |z| > 3 threshold."
    },
    {
     "q": "You find a 50 billion dong consumer loan. What should you do first?",
     "a": [
      "Check the source: unit, product code, customer type",
      "Delete it at once because it's definitely an error",
      "Leave it, no need to check",
      "Replace it with the average loan"
     ],
     "giai": "An outlier can be an error or real. Trace the source first, then decide whether to fix it, keep it or report it separately."
    },
    {
     "q": "Why is the z-score unreliable for finding outliers in deposit balances?",
     "a": [
      "Heavily skewed data pulls both the mean and standard deviation",
      "z-scores only work for negative numbers",
      "z-scores can't be worked out for large numbers",
      "Deposit balances have no average"
     ],
     "giai": "The z-score relies on the mean and standard deviation, both pulled by outliers. For right-skewed data, the percentile-based IQR rule is more stable."
    }
   ],
   "muc_tieu": "Spot unusual values with charts, the IQR rule and z-scores, and decide how to handle them.",
   "vi_du": "The warehouse shows an individual customer with a balance of 2,000 billion dong, while P99 is only 20 billion. On checking, it is a business account wrongly tagged as an individual customer. Fix the type code before working out retail metrics.",
   "so": 42,
   "sql": ""
  },
  {
   "id": "b43",
   "ten": "Correlation is not causation",
   "the": [
    [
     "Correlation: two variables move together",
     "The correlation coefficient, from –1 to 1, shows how much two variables rise and fall together. It doesn't say which causes which."
    ],
    [
     "Confounders create false correlations",
     "A third factor affects both variables. For example, high income makes customers both use the app a lot and hold large balances."
    ],
    [
     "Watch out for reverse causation",
     "Sometimes B causes A, not A causes B. Customers with many products churn less, but it may be that loyal customers are the ones who buy many products."
    ],
    [
     "Self-selection bias",
     "If the group being compared chose to take part, they were already different. Customers who sign up for an offer themselves are usually already active."
    ],
    [
     "Causation needs a control group",
     "The surest way is a randomised experiment: randomly split a group that gets the treatment and one that doesn't, then compare the results."
    ],
    [
     "Remember",
     "When you see a correlation, ask three questions: is there a confounder, could it run the other way, is the sample self-selected? Only say 'causes' when you have a control group."
    ]
   ],
   "cau": [
    {
     "q": "App users have higher balances. Which variable could be a confounder?",
     "a": [
      "The customer's income",
      "The app's interface colour",
      "Deposit balance",
      "Number of app logins"
     ],
     "giai": "Income affects both app use and balances. Balance and number of logins are the two variables being studied, not a third one."
    },
    {
     "q": "The correlation between number of products and retention is 0.7. Which conclusion is right?",
     "a": [
      "The two move together fairly strongly; causation isn't proven",
      "Selling more products will definitely cut churn by 70%",
      "70% of customers have many products",
      "The two variables are unrelated"
     ],
     "giai": "0.7 is a fairly strong positive correlation. It isn't a percentage and doesn't prove that selling more products causes retention."
    },
    {
     "q": "What is the best way to test 'reminder messages increase transactions'?",
     "a": [
      "Randomly split a group that gets messages and a control group",
      "Compare transactions before and after sending",
      "Compare customers who read the message with those who didn't",
      "Ask the branches"
     ],
     "giai": "Random splitting removes existing differences. Before–after mixes in seasonality; readers versus non-readers suffers from self-selection bias."
    },
    {
     "q": "Branches with more staff make more profit. Which explanation is reverse causation?",
     "a": [
      "High-profit branches are given more staff",
      "More staff make profits rise",
      "Branches in big cities so both are high",
      "The staffing data is wrong"
     ],
     "giai": "Reverse causation: high profit leads to more staff being added. 'In big cities' is a confounder, not reverse causation."
    }
   ],
   "muc_tieu": "Tell correlation from causation so you don't recommend the wrong action.",
   "vi_du": "App users have an average balance of 60 million, non-users only 20 million. Concluding 'the app triples balances' is hasty. Young, high-income customers both like using the app and hold large balances. Compare within the same income group or run an experiment.",
   "so": 43,
   "sql": ""
  },
  {
   "id": "b44",
   "ten": "Choosing the right chart",
   "the": [
    [
     "Trends over time → line",
     "A line chart shows continuous rises and falls across months and quarters. It suits deposit and loan trends and active users."
    ],
    [
     "Comparing groups → bars",
     "A bar chart compares sizes across regions, branches and products. With many groups or long names, use horizontal bars sorted from largest to smallest."
    ],
    [
     "Composition → 100% stacked bars",
     "For the share of parts in a total use stacked bars, especially when comparing several periods. A pie chart only works with few parts (3–4) at one point in time."
    ],
    [
     "Relationship between two variables → scatter",
     "A scatter plot places each point by two values, for example each customer's number of products and balance, to show trends and stray points."
    ],
    [
     "Distribution → histogram, boxplot",
     "To see how data spreads, whether it is skewed or has outliers, use a histogram or boxplot instead of a single average."
    ],
    [
     "Remember",
     "Start from the question, not from a pretty chart. One chart, one message; two messages need two charts."
    ]
   ],
   "cau": [
    {
     "q": "Fee income share across 5 products over 4 quarters: which chart?",
     "a": [
      "100% stacked bars by quarter",
      "4 pie charts",
      "A single-line chart",
      "A scatter plot"
     ],
     "giai": "Composition across several periods: 100% stacked bars put the quarters side by side, easy to compare. Four pie charts make viewers compare angles between shapes, which is very hard."
    },
    {
     "q": "To see whether each customer's number of products relates to their balance, which chart?",
     "a": [
      "Scatter plot",
      "Pie chart",
      "100% stacked bars",
      "Monthly line chart"
     ],
     "giai": "The relationship between two measures on the same customers is best shown with a scatter plot."
    },
    {
     "q": "Comparing loans across 25 branches with long names. What is the best layout?",
     "a": [
      "Horizontal bars, sorted from largest to smallest",
      "Vertical bars in branch-code order",
      "A 25-slice pie chart",
      "A line joining 25 branches"
     ],
     "giai": "Horizontal bars leave room for long names; sorting shows the top and bottom at once. Lines are only for a continuous time axis."
    },
    {
     "q": "Monthly active app users over 24 months should be drawn as?",
     "a": [
      "A line chart",
      "A pie chart",
      "A scatter plot",
      "100% stacked bars"
     ],
     "giai": "Trends over continuous time are what a line chart is for."
    }
   ],
   "muc_tieu": "Choose the chart type that matches the question: trend, comparison, composition or relationship.",
   "vi_du": "A CASA (current account) report: the 12-month trend uses a line chart; CASA across 6 regions uses horizontal bars sorted descending; the CASA share of total deposits across 4 quarters uses 100% stacked bars. Three questions, three charts.",
   "so": 44,
   "sql": ""
  },
  {
   "id": "b45",
   "ten": "Chart design principles",
   "the": [
    [
     "The title is the conclusion",
     "Write what viewers need to know, not just what is shown. 'Consumer loans fell 3 months in a row' beats 'Consumer loans by month'."
    ],
    [
     "Remove extra decoration",
     "Remove 3D effects, frames, heavy gridlines and coloured backgrounds. Every stroke that doesn't help read the numbers is noise."
    ],
    [
     "Colour to highlight, not to fill",
     "Use grey for the background and one bright colour for the point that matters, for example a branch falling sharply. Too many colours and nothing stands out."
    ],
    [
     "Bar charts: the axis starts at 0",
     "Bar length shows size, so cutting the axis exaggerates differences. Line charts can start above 0 if the axis is clearly labelled."
    ],
    [
     "Label directly, with units",
     "Put number labels and series names right on the chart instead of making eyes search a legend. Always give the unit (billion dong, %), the data period and the source."
    ],
    [
     "Remember",
     "The 5-second test: show a colleague and ask what they see. If their answer differs from the title, fix the chart."
    ]
   ],
   "cau": [
    {
     "q": "Which title is best for a chart of customers by segment?",
     "a": [
      "Priority customers are only 5% but growing fastest",
      "Customers by segment",
      "Customer segment chart this year",
      "Segments: mass, affluent, priority"
     ],
     "giai": "A conclusion title says straight away what matters. The other three only describe what the chart contains."
    },
    {
     "q": "A bar chart of active card rates has its axis starting at 90%. The 96% bar looks 3 times the 92% bar. What is the real difference?",
     "a": [
      "4 percentage points",
      "3 times",
      "200%",
      "6 percentage points"
     ],
     "giai": "Cutting the axis at 90% leaves only the 6 and 2 parts of the bars. The real difference is 96 – 92 = 4 points. Bar charts should start at 0."
    },
    {
     "q": "To highlight 1 falling region among 8, how should you colour it?",
     "a": [
      "That region in a bright colour, the others grey",
      "A different colour for each region",
      "Everything in red",
      "A 3D effect on that region"
     ],
     "giai": "Colour guides the eye. One bright colour on grey makes the point stand out at once; 8 colours make viewers search."
    },
    {
     "q": "Which does NOT make a chart easier to read?",
     "a": [
      "Adding 3D effects and a patterned background",
      "Number labels directly on the bars",
      "Clear units and data period",
      "Sorting bars by size"
     ],
     "giai": "3D distorts bar lengths and patterned backgrounds add noise. The other three all reduce reading effort."
    }
   ],
   "muc_tieu": "Design charts whose message viewers get in 5 seconds.",
   "vi_du": "A bar chart with the axis cut at 950 billion: branch X 1,000 billion, branch Y 1,050 billion, looks like Y is double X. In fact Y is only 5% higher. Draw the axis from 0 and title it 'Branch Y leads on loans, 5% above X'.",
   "so": 45,
   "sql": ""
  }
 ],
 "ten": "Applied statistics and visualisation",
 "gioi_thieu": "By the end, you can describe data with the right figures, avoid wrong conclusions and draw charts that read in 5 seconds."
});
