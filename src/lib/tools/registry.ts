export const categories = [
  { slug: "time-and-date", name: "Time & Date", blurb: "Count days, convert time zones, time things and work out ages." },
  { slug: "work-and-productivity", name: "Work & Productivity", blurb: "Hours, overtime, pay and meetings across time zones." },
  { slug: "calculators", name: "Calculators", blurb: "Percentages, discounts, margins, interest and loans." },
  { slug: "text", name: "Text", blurb: "Count, clean and convert text." },
  { slug: "developer", name: "Developer", blurb: "Format JSON and encode or decode Base64 and URLs." },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export type Tool = {
  slug: string;
  category: CategorySlug;
  name: string;
  /** <title>, kept under ~60 characters */
  title: string;
  /** meta description, kept under ~160 characters */
  description: string;
  /** one line under the H1 */
  intro: string;
  howTo: string[];
  /** how the tool works, in plain words */
  about: string;
  faqs: { q: string; a: string }[];
  related: string[];
};

export const tools: Tool[] = [
  // ---------------- Time & Date ----------------
  {
    slug: "date-difference-calculator",
    category: "time-and-date",
    name: "Date Difference Calculator",
    title: "Date Difference Calculator – Years, Months & Days",
    description: "Find the exact time between two dates in years, months and days, plus total days, weeks and months. Free, private and instant.",
    intro: "Get the exact gap between two dates in years, months and days.",
    howTo: ["Pick a start date and an end date.", "Read the difference in years, months and days.", "Use the totals for days, weeks and months if you need one number."],
    about:
      "The calculator counts whole calendar months first, then the leftover days, the same way you would on a paper calendar. Months have different lengths, so 31 January to 28 February is 28 days but counts as 0 months. The total in days ignores clock changes, so a daylight saving switch never adds or loses a day.",
    faqs: [
      { q: "Does the order of the dates matter?", a: "No. If the end date is earlier than the start date, the tool swaps them and tells you, so the answer is always positive." },
      { q: "Are leap years handled?", a: "Yes. 29 February is counted whenever it falls inside the range." },
    ],
    related: ["days-between-dates", "age-calculator", "working-days-calculator"],
  },
  {
    slug: "days-between-dates",
    category: "time-and-date",
    name: "Days Between Dates",
    title: "Days Between Dates Calculator – Count Days & Weekdays",
    description: "Count the days between two dates, with or without the end date, split into weekdays and weekend days.",
    intro: "Count the days between two dates, and how many are weekdays.",
    howTo: ["Choose the two dates.", "Tick “Include end date” if both the first and last day should count, as with a hotel stay versus a rental.", "Read the total and the weekday/weekend split."],
    about:
      "By default the count works like subtraction: from Monday to Wednesday is 2 days. Including the end date adds one day, which is how you count days of leave, an event that runs Monday to Wednesday (3 days), or a medication course. Weekdays are Monday to Friday.",
    faqs: [
      { q: "Why do other sites give me one day more?", a: "They include the end date. Tick “Include end date” to match them." },
      { q: "Can it skip public holidays?", a: "Use the Working Days Calculator, which lets you list holidays to exclude." },
    ],
    related: ["working-days-calculator", "date-difference-calculator", "countdown-timer"],
  },
  {
    slug: "time-duration-calculator",
    category: "time-and-date",
    name: "Time Duration Calculator",
    title: "Time Duration Calculator – Hours Between Two Times",
    description: "Work out the hours and minutes between two times, including overnight spans past midnight, with a decimal-hours answer.",
    intro: "Find how long it is from one time of day to another.",
    howTo: ["Enter a start time and an end time.", "If the end time is earlier, the tool assumes it is the next day.", "Read the result as hours and minutes or as decimal hours."],
    about:
      "The duration is the end time minus the start time. When the end is earlier than the start, such as 22:00 to 06:00, the span crosses midnight and 24 hours are added. Decimal hours divide the minutes by 60, so 7 hours 45 minutes is 7.75 hours, the format most timesheets and payroll systems want.",
    faqs: [
      { q: "Can it handle more than 24 hours?", a: "This tool measures within one day. For longer spans, use the Date Difference Calculator or the Hours Worked Calculator with several shifts." },
      { q: "Does daylight saving change the result?", a: "No. The tool measures clock times, not a particular date, so a clock change night is not adjusted." },
    ],
    related: ["hours-worked-calculator", "stopwatch", "time-zone-converter"],
  },
  {
    slug: "time-zone-converter",
    category: "time-and-date",
    name: "Time Zone Converter",
    title: "Time Zone Converter – Convert Time Between Cities",
    description: "Convert a date and time from one time zone to another with correct daylight saving rules for the US, UK, Canada, Australia and everywhere else.",
    intro: "Convert a date and time between any two time zones, with daylight saving applied.",
    howTo: ["Enter the date and time in the original zone.", "Pick the zone it is in and the zone to convert to.", "Read the converted time, the UTC offsets and whether the date changes."],
    about:
      "Conversions use the IANA time zone database built into your browser, which tracks every daylight saving rule, including Australia's opposite seasons. Because the date matters, 9:00 in New York is 14:00 in London for most of the year but 13:00 for a few weeks in March and in late October/early November, when the two countries change clocks on different dates. If you enter a time that does not exist because the clocks sprang forward, the tool tells you and shows the time it used instead.",
    faqs: [
      { q: "Why pick a city rather than EST or GMT?", a: "Abbreviations change with daylight saving and are ambiguous (CST is used in the US and China). A city zone such as America/Chicago is always right." },
      { q: "Is my time zone detected?", a: "Yes, your browser's zone is marked in the list. Nothing is sent to a server." },
    ],
    related: ["meeting-planner", "time-duration-calculator", "date-difference-calculator"],
  },
  {
    slug: "working-days-calculator",
    category: "time-and-date",
    name: "Working Days Calculator",
    title: "Working Days Calculator – Business Days Between Dates",
    description: "Count business days between two dates, excluding weekends and the public holidays you list. Both dates are included.",
    intro: "Count the business days between two dates, skipping weekends and your holidays.",
    howTo: ["Pick the first and last day of the period.", "Optionally paste holiday dates, one per line, as YYYY-MM-DD.", "Read the working days, and how many weekend days and holidays were removed."],
    about:
      "Both the start and end dates are counted, which is how notice periods, project schedules and leave are usually measured. Saturdays and Sundays are removed, then any listed holiday that falls on a weekday inside the range. A holiday on a weekend is not removed twice. Public holidays differ by country, state and province, so you paste the ones that apply to you.",
    faqs: [
      { q: "Which holidays should I enter?", a: "The ones your employer observes. In the US, for example, 4 July and Thanksgiving; in the UK, bank holidays for your nation; in Canada and Australia, national plus your province or state holidays." },
      { q: "Can I change which days are the weekend?", a: "Not yet. The tool assumes a Saturday–Sunday weekend." },
    ],
    related: ["days-between-dates", "date-difference-calculator", "hours-worked-calculator"],
  },
  {
    slug: "countdown-timer",
    category: "time-and-date",
    name: "Countdown Timer",
    title: "Countdown Timer – Free Online Timer with Alarm",
    description: "Set a countdown in hours, minutes and seconds. Pause, resume and hear a chime when time is up. Keeps accurate time in background tabs.",
    intro: "Set a timer and get a chime when it reaches zero.",
    howTo: ["Enter hours, minutes and seconds, or pick a preset.", "Press Start. Pause and resume whenever you like.", "When it reaches zero you hear a short chime and see “Time's up”."],
    about:
      "The timer stores the moment it should end and checks the real clock, rather than counting ticks, so it stays accurate even when your browser slows down a background tab. The page title also shows the time left, so you can see it from another tab.",
    faqs: [
      { q: "Will it ring if I switch tabs?", a: "Yes, as long as the tab stays open and your device's sound is on." },
      { q: "Does it keep running if I close the page?", a: "No. Everything runs in this page, so closing it stops the timer." },
    ],
    related: ["stopwatch", "time-duration-calculator", "days-between-dates"],
  },
  {
    slug: "stopwatch",
    category: "time-and-date",
    name: "Stopwatch",
    title: "Online Stopwatch with Laps – Free & Accurate",
    description: "A simple online stopwatch with lap times, accurate to a hundredth of a second. Copy your laps when you are done.",
    intro: "Time anything, with laps, to a hundredth of a second.",
    howTo: ["Press Start.", "Press Lap to record a split without stopping.", "Press Stop, then Copy to keep the laps or Reset to start again."],
    about:
      "The stopwatch measures with your device's high-resolution clock, so it does not drift when the tab is in the background. Each lap shows its own time and the running total.",
    faqs: [
      { q: "How accurate is it?", a: "The display updates many times a second and shows hundredths. Your own reaction time to press the button is the biggest source of error." },
      { q: "Are my laps saved?", a: "Only on this page. Copy them before you close it." },
    ],
    related: ["countdown-timer", "time-duration-calculator", "hours-worked-calculator"],
  },
  {
    slug: "age-calculator",
    category: "time-and-date",
    name: "Age Calculator",
    title: "Age Calculator – Exact Age in Years, Months & Days",
    description: "Calculate exact age from a date of birth in years, months and days, plus total days lived and the countdown to the next birthday.",
    intro: "Find an exact age in years, months and days, and the days to the next birthday.",
    howTo: ["Enter the date of birth.", "Leave “Age on” as today, or pick another date to find an age on that day.", "Read the age, total days and the next birthday."],
    about:
      "Age is counted in completed years, then completed months, then days. For people born on 29 February, the birthday is taken as 28 February in common years. Some countries, including the UK for some legal purposes, use 1 March instead, so check if the exact day matters.",
    faqs: [
      { q: "Is my date of birth stored?", a: "No. The calculation happens in your browser and nothing is sent anywhere." },
      { q: "Can I find someone's age on a past date?", a: "Yes. Change the “Age on” date." },
    ],
    related: ["date-difference-calculator", "days-between-dates", "countdown-timer"],
  },

  // ---------------- Work & Productivity ----------------
  {
    slug: "hours-worked-calculator",
    category: "work-and-productivity",
    name: "Hours Worked Calculator",
    title: "Hours Worked Calculator – Timesheet with Breaks",
    description: "Add up hours worked across shifts with start times, end times and unpaid breaks. Handles overnight shifts and gives decimal hours.",
    intro: "Add up your shifts, minus breaks, into total hours for a timesheet.",
    howTo: ["Enter each shift's start and end time and unpaid break in minutes.", "Add a row for each day.", "Copy the total in hours and minutes or decimal hours."],
    about:
      "Each shift's length is its end time minus its start time, less the unpaid break. A shift that ends earlier than it starts, such as 22:00 to 06:00, is treated as overnight. Totals are given both as hours and minutes and as decimal hours (7 h 30 m = 7.5), which is what payroll usually needs.",
    faqs: [
      { q: "How do I convert minutes to decimal hours?", a: "Divide the minutes by 60. 15 minutes is 0.25, 30 is 0.5 and 45 is 0.75." },
      { q: "Should breaks be included?", a: "Only unpaid breaks are subtracted. If your break is paid, enter 0." },
    ],
    related: ["overtime-calculator", "hourly-pay-calculator", "time-duration-calculator"],
  },
  {
    slug: "overtime-calculator",
    category: "work-and-productivity",
    name: "Overtime Calculator",
    title: "Overtime Calculator – Time and a Half Pay",
    description: "Calculate overtime pay from hours worked, hourly rate, overtime threshold and multiplier, such as time and a half over 40 hours.",
    intro: "Work out regular pay, overtime pay and the total for a pay period.",
    howTo: ["Enter the hours worked in the period and your hourly rate.", "Set when overtime starts (40 hours a week is the US federal rule) and the multiplier (1.5 for time and a half).", "Read the regular and overtime pay."],
    about:
      "Hours up to the threshold are paid at the normal rate; hours above it are paid at the rate times the multiplier. In the US, the Fair Labor Standards Act requires 1.5× for non-exempt employees over 40 hours in a workweek, and some states, such as California, add daily overtime. In the UK, Canada and Australia overtime rules come from contracts, provincial law or awards, so set the threshold and multiplier to match yours.",
    faqs: [
      { q: "What is double time?", a: "A multiplier of 2. Enter 2 in the multiplier field." },
      { q: "Is this before tax?", a: "Yes. The results are gross pay before tax and deductions." },
    ],
    related: ["hours-worked-calculator", "hourly-pay-calculator", "billable-hours-calculator"],
  },
  {
    slug: "hourly-pay-calculator",
    category: "work-and-productivity",
    name: "Hourly Pay Calculator",
    title: "Hourly to Salary Calculator – Convert Pay Rates",
    description: "Convert an hourly wage to an annual salary or a salary to an hourly rate, with daily, weekly, biweekly and monthly pay.",
    intro: "Convert between hourly pay and salary, and see pay per day, week and month.",
    howTo: ["Choose whether you are entering an hourly rate or an annual salary.", "Adjust hours per week and paid weeks per year if yours differ from 40 and 52.", "Read the pay for each period."],
    about:
      "Annual pay is the hourly rate × hours per week × weeks per year. Monthly pay is the annual figure divided by 12, so it is not the same as four weekly payments. Biweekly is two weeks of pay, which gives 26 paydays a year. To account for unpaid time off, lower the weeks per year.",
    faqs: [
      { q: "Why is monthly pay not weekly pay × 4?", a: "A year has 52 weeks, not 48, so a month averages about 4.33 weeks." },
      { q: "Is this take-home pay?", a: "No. These are gross figures before tax." },
    ],
    related: ["overtime-calculator", "hours-worked-calculator", "billable-hours-calculator"],
  },
  {
    slug: "billable-hours-calculator",
    category: "work-and-productivity",
    name: "Billable Hours Calculator",
    title: "Billable Hours & Utilization Calculator",
    description: "Calculate billable revenue, utilization rate and effective hourly rate from total hours, billable hours and your billing rate.",
    intro: "See what your billable time earns and how much of your week it uses.",
    howTo: ["Enter the total hours you worked and how many of them were billable.", "Enter your billing rate and a target utilization.", "Read revenue, utilization, effective rate and the hours still needed to reach the target."],
    about:
      "Utilization is billable hours divided by total hours. The effective rate spreads your billable revenue across every hour you worked, which shows what admin and sales time really cost you. Agencies and consultancies often target 70–85% utilization for client-facing staff.",
    faqs: [
      { q: "What counts as non-billable time?", a: "Anything you cannot charge a client for: admin, sales, training, internal meetings." },
      { q: "Can I use it for a team?", a: "Yes. Enter the team's combined hours." },
    ],
    related: ["hourly-pay-calculator", "hours-worked-calculator", "profit-margin-calculator"],
  },
  {
    slug: "meeting-planner",
    category: "work-and-productivity",
    name: "Meeting Planner",
    title: "Meeting Planner – Find a Time Across Time Zones",
    description: "Plan a meeting across time zones. See each person's local time and whether it falls in their working hours, with daylight saving applied.",
    intro: "Check a meeting time against everyone's local working hours.",
    howTo: ["Set the meeting date, time and length in your time zone.", "Add a time zone for each participant.", "Green means 9:00–17:00 on a weekday, amber is early or late, grey is outside working hours."],
    about:
      "Each participant's local time is calculated for the actual date, so daylight saving differences between countries are included. A meeting is “in hours” when it starts and ends between 9:00 and 17:00 local time on a Monday to Friday. Early (7:00–9:00) and late (17:00–20:00) slots are marked so you can share the inconvenience fairly.",
    faqs: [
      { q: "What is the best time for US and UK teams?", a: "Usually 9:00–12:00 in New York, which is 14:00–17:00 in London for most of the year." },
      { q: "Can I share the plan?", a: "Use Copy to paste the times into an invite or chat." },
    ],
    related: ["time-zone-converter", "hours-worked-calculator", "time-duration-calculator"],
  },

  // ---------------- Calculators ----------------
  {
    slug: "online-calculator",
    category: "calculators",
    name: "All-in-One Calculator",
    title: "Online Calculator – Basic & Scientific, Free",
    description: "A free online calculator with basic and scientific modes: trig in degrees or radians, powers, roots, logs, factorials, percentages and history.",
    intro: "One calculator for everything: everyday sums and scientific functions, with history.",
    howTo: [
      "Type a calculation or use the keypad, for example 12 × (3 + 4).",
      "Press = or Enter. The answer appears as you type, and each result is saved in History.",
      "Switch between Basic and Scientific keys, and between degrees and radians for trigonometry.",
    ],
    about:
      "Calculations follow standard maths order: brackets, powers, then multiplication and division, then addition and subtraction, so 2 + 3 × 4 = 14. Powers group from the right (2^3^2 = 512) and a minus sign applies after the power (−2² = −4), as on scientific calculators. You can write 2π or 3(4 + 1) without a × sign. % divides by 100, so 200 × 15% = 30. Ans is the previous result. Answers are shown to 12 significant figures, which hides tiny binary rounding errors so 0.1 + 0.2 shows 0.3.",
    faqs: [
      { q: "Does it work with my keyboard?", a: "Yes. Type numbers, + - * / ^ ( ) and function names such as sin or sqrt, press Enter for the answer and Esc to clear." },
      { q: "Why is tan(90) an error?", a: "In degrees, tan of 90° (and 270°, and so on) is undefined, so the calculator says so instead of showing a huge meaningless number." },
    ],
    related: ["percentage-calculator", "compound-interest-calculator", "loan-payment-calculator"],
  },
  {
    slug: "percentage-calculator",
    category: "calculators",
    name: "Percentage Calculator",
    title: "Percentage Calculator – Percent Of, Change & Ratio",
    description: "Work out X% of a number, what percent one number is of another, and the percentage increase or decrease between two values.",
    intro: "Answer the three everyday percentage questions.",
    howTo: ["Choose the question: percent of a number, what percent, or percentage change.", "Enter the two values.", "Read the answer and the formula used."],
    about:
      "X% of Y is X ÷ 100 × Y. “What percent is A of B” is A ÷ B × 100. Percentage change from A to B is (B − A) ÷ |A| × 100, so it is negative for a decrease. Percentage change is not symmetric: going from 50 to 100 is +100%, but from 100 to 50 is −50%.",
    faqs: [
      { q: "Why is “what percent” undefined for 0?", a: "You cannot divide by zero, so a percentage of nothing has no meaning." },
      { q: "What is the difference between percent and percentage points?", a: "Going from 4% to 5% is a rise of 1 percentage point but a 25% increase." },
    ],
    related: ["online-calculator", "discount-calculator", "profit-margin-calculator"],
  },
  {
    slug: "discount-calculator",
    category: "calculators",
    name: "Discount Calculator",
    title: "Discount Calculator – Sale Price & Savings",
    description: "Find the sale price and how much you save from an original price and percent off, with optional sales tax or VAT added after the discount.",
    intro: "Find the sale price, what you save, and the total with tax.",
    howTo: ["Enter the original price and the percent off.", "Add a sales tax or VAT rate if you want the final total.", "Read the savings, sale price and total."],
    about:
      "The discount is taken off the original price first, then tax is added to the sale price. In the US, sales tax is usually added at the till; in the UK, Canada and Australia, shelf prices often already include VAT or GST, so leave tax at 0 if the price you see is the one you pay.",
    faqs: [
      { q: "Are two discounts the same as adding them?", a: "No. 20% off then 10% off is 28% off in total, not 30%. Apply the second discount to the sale price." },
      { q: "Does it round?", a: "Amounts are rounded to the nearest cent or penny." },
    ],
    related: ["percentage-calculator", "profit-margin-calculator", "loan-payment-calculator"],
  },
  {
    slug: "profit-margin-calculator",
    category: "calculators",
    name: "Profit Margin Calculator",
    title: "Profit Margin Calculator – Margin vs Markup",
    description: "Calculate profit, gross margin and markup from cost and selling price, or the price you need for a target margin.",
    intro: "Get profit, margin and markup from a cost and a price.",
    howTo: ["Enter what the item costs you and what you sell it for.", "Read the profit, margin and markup.", "Optionally enter a target margin to get the price you need."],
    about:
      "Margin is profit as a share of the selling price; markup is profit as a share of the cost. Buying at 60 and selling at 100 is a 40% margin but a 66.7% markup. To hit a target margin, divide the cost by (1 − margin), so a 40% margin on a 60 cost needs a price of 100.",
    faqs: [
      { q: "Can margin be over 100%?", a: "No. Margin cannot reach 100% unless the cost is zero. Markup can be any size." },
      { q: "Is this gross or net margin?", a: "Gross margin, using the cost you enter. Include overheads in the cost to approximate net margin." },
    ],
    related: ["percentage-calculator", "discount-calculator", "billable-hours-calculator"],
  },
  {
    slug: "compound-interest-calculator",
    category: "calculators",
    name: "Compound Interest Calculator",
    title: "Compound Interest Calculator with Monthly Deposits",
    description: "See how savings grow with compound interest and regular monthly contributions, with a year-by-year breakdown.",
    intro: "See how a balance grows with interest and regular deposits.",
    howTo: ["Enter the starting amount, annual interest rate and number of years.", "Pick how often interest compounds and add a monthly contribution if you make one.", "Read the final balance and the year-by-year table."],
    about:
      "Interest is applied each month at the rate equivalent to your chosen compounding frequency, and each monthly contribution is added at the end of the month. With no contributions this matches the standard formula A = P(1 + r/n)^(nt). Results are estimates: real accounts may calculate on daily balances, and rates can change.",
    faqs: [
      { q: "Does compounding frequency matter much?", a: "A little. 5% compounded monthly earns about 5.12% a year, and daily about 5.13%." },
      { q: "Is inflation included?", a: "No. To see real growth, subtract the inflation rate from the interest rate." },
    ],
    related: ["loan-payment-calculator", "percentage-calculator", "hourly-pay-calculator"],
  },
  {
    slug: "loan-payment-calculator",
    category: "calculators",
    name: "Loan Payment Calculator",
    title: "Loan Payment Calculator – Monthly Payment & Interest",
    description: "Calculate the monthly payment, total interest and total cost of a fixed-rate loan, car loan or mortgage.",
    intro: "Find the monthly payment and total interest on a fixed-rate loan.",
    howTo: ["Enter the amount borrowed, the annual interest rate and the term in years.", "Read the monthly payment.", "See the total you repay and how much of it is interest."],
    about:
      "The payment uses the standard amortisation formula M = P × r ÷ (1 − (1 + r)^−n), where r is the monthly rate (annual rate ÷ 12) and n the number of monthly payments. It assumes a fixed rate and equal monthly payments. Fees, insurance and property taxes are not included. Canadian fixed-rate mortgages compound semi-annually by law, so their payments come out slightly lower than this.",
    faqs: [
      { q: "Is the rate APR?", a: "Enter the nominal annual rate. APR also includes fees, so using it slightly overstates the payment." },
      { q: "What about a 0% loan?", a: "The payment is simply the amount divided by the number of months." },
    ],
    related: ["compound-interest-calculator", "percentage-calculator", "discount-calculator"],
  },

  // ---------------- Text ----------------
  {
    slug: "word-counter",
    category: "text",
    name: "Word Counter",
    title: "Word Counter – Words, Sentences & Reading Time",
    description: "Count words, characters, sentences and paragraphs, with reading and speaking time. Works in any language and never uploads your text.",
    intro: "Count words, sentences and paragraphs, with reading time.",
    howTo: ["Paste or type your text.", "The counts update as you type.", "Use reading time for articles and speaking time for talks."],
    about:
      "Words are found with your browser's built-in language rules, so contractions such as “don't” count as one word and non-Latin scripts are handled. Reading time assumes 238 words a minute, a typical adult silent reading speed; speaking time assumes 150.",
    faqs: [
      { q: "Is my text uploaded?", a: "No. Counting happens in your browser and the text never leaves your device." },
      { q: "Why does my word processor give a slightly different number?", a: "Tools differ on hyphenated words, numbers and symbols. The difference is usually under 1%." },
    ],
    related: ["character-counter", "case-converter", "duplicate-line-remover"],
  },
  {
    slug: "character-counter",
    category: "text",
    name: "Character Counter",
    title: "Character Counter – With & Without Spaces",
    description: "Count characters with and without spaces, lines and UTF-8 bytes. Emoji and accented letters count as one character.",
    intro: "Count characters with and without spaces, plus lines and bytes.",
    howTo: ["Paste or type your text.", "Read characters with and without spaces.", "Check the line and byte counts for forms, databases and APIs."],
    about:
      "Characters are counted as you see them, so an emoji with a skin tone or an accented letter counts as one. Some systems count differently: JavaScript and many web forms count UTF-16 units, where most emoji count as two, and databases often limit bytes, where accented letters take two and emoji four. All three are shown.",
    faqs: [
      { q: "Why is the byte count higher?", a: "In UTF-8, characters outside basic English take 2 to 4 bytes each." },
      { q: "Are line breaks counted as characters?", a: "Yes, in the “with spaces” count, because they are whitespace characters." },
    ],
    related: ["word-counter", "case-converter", "base64-encoder-decoder"],
  },
  {
    slug: "case-converter",
    category: "text",
    name: "Case Converter",
    title: "Case Converter – Upper, Lower, Title, camelCase & More",
    description: "Convert text to UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case or CONSTANT_CASE.",
    intro: "Change text to any case, from Title Case to snake_case.",
    howTo: ["Paste your text.", "Pick a case.", "Copy the result."],
    about:
      "Title Case capitalises each word but keeps short words such as “of”, “the” and “and” lower case unless they start the title or follow a colon. Sentence case capitalises the first letter of each sentence. The code cases split words on spaces, punctuation and existing capitals, so “parseHTTPResponse” becomes “parse_http_response”.",
    faqs: [
      { q: "Will Sentence case keep names capitalised?", a: "No. It lowers everything first, so re-capitalise proper nouns afterwards." },
      { q: "Does it work with accents?", a: "Yes. Accented and non-Latin letters are converted correctly." },
    ],
    related: ["word-counter", "duplicate-line-remover", "url-encoder-decoder"],
  },
  {
    slug: "duplicate-line-remover",
    category: "text",
    name: "Duplicate Line Remover",
    title: "Remove Duplicate Lines – Online Dedupe Tool",
    description: "Remove duplicate lines from a list while keeping the original order. Optionally ignore case, trim spaces and drop empty lines.",
    intro: "Remove repeated lines from a list and keep the original order.",
    howTo: ["Paste your list, one item per line.", "Choose whether to ignore case, trim spaces and remove empty lines.", "Copy the cleaned list."],
    about:
      "The first time a line appears it is kept; later copies are removed, so the order of your list does not change. With “Ignore case”, “Apple” and “apple” count as the same line and the first spelling is kept. “Trim spaces” removes spaces at the start and end of each line before comparing.",
    faqs: [
      { q: "Can it sort the list too?", a: "Not yet. It keeps your original order." },
      { q: "Is there a size limit?", a: "It handles hundreds of thousands of lines in the browser. Nothing is uploaded." },
    ],
    related: ["word-counter", "case-converter", "json-formatter"],
  },

  // ---------------- Developer ----------------
  {
    slug: "json-formatter",
    category: "developer",
    name: "JSON Formatter & Validator",
    title: "JSON Formatter & Validator – Pretty Print or Minify",
    description: "Format, validate and minify JSON in your browser. Errors show the line and column with a plain-English explanation.",
    intro: "Pretty-print, minify and validate JSON, with exact error locations.",
    howTo: ["Paste your JSON.", "Choose an indent, or Minify.", "If the JSON is invalid, the error shows the line and column to fix."],
    about:
      "Validation follows the JSON standard (RFC 8259), so single quotes, trailing commas, comments and unquoted keys are reported as errors. “Sort keys” orders object keys alphabetically at every level, which makes two documents easier to compare. Your JSON is never uploaded, so it is safe for API responses that contain private data. Integers larger than 2^53 can lose precision, as in any JavaScript tool.",
    faqs: [
      { q: "Is my JSON sent to a server?", a: "No. Parsing and formatting happen in your browser." },
      { q: "Does it support JSON5 or comments?", a: "No. It validates strict JSON, which is what APIs and most parsers accept." },
    ],
    related: ["base64-encoder-decoder", "url-encoder-decoder", "duplicate-line-remover"],
  },
  {
    slug: "base64-encoder-decoder",
    category: "developer",
    name: "Base64 Encoder & Decoder",
    title: "Base64 Encode & Decode – UTF-8 and URL-Safe",
    description: "Encode text to Base64 or decode Base64 to text, with full UTF-8 support and the URL-safe Base64url variant.",
    intro: "Encode text to Base64 or decode it back, including emoji and accents.",
    howTo: ["Choose Encode or Decode.", "Paste your text or Base64.", "Tick URL-safe for the Base64url variant used in JWTs and URLs."],
    about:
      "Text is turned into UTF-8 bytes before encoding, so any language and emoji round-trip correctly. URL-safe Base64 replaces + with -, / with _ and drops the = padding; the decoder accepts both forms and ignores line breaks. Base64 is an encoding, not encryption: anyone can decode it.",
    faqs: [
      { q: "Why does decoding say binary data?", a: "The Base64 holds something that is not text, such as an image or a compressed file, so it cannot be shown as characters." },
      { q: "Is Base64 secure?", a: "No. It only changes the format. Do not use it to hide passwords or secrets." },
    ],
    related: ["url-encoder-decoder", "json-formatter", "character-counter"],
  },
  {
    slug: "url-encoder-decoder",
    category: "developer",
    name: "URL Encoder & Decoder",
    title: "URL Encode & Decode – Percent-Encoding Tool",
    description: "Percent-encode text for URLs and query strings, or decode encoded URLs back to readable text, with full UTF-8 support.",
    intro: "Percent-encode text for URLs, or decode it back to readable text.",
    howTo: ["Choose Encode or Decode.", "For a single query value, keep “Encode a full URL” off; turn it on to keep :/?&= intact.", "Copy the result."],
    about:
      "Encoding a component escapes every character that has a meaning in URLs, which is what you want for a single query parameter value. Encoding a full URL leaves the separators (:, /, ?, &, =, #) alone and only escapes spaces and other unsafe characters. When decoding form data, tick “+ means space”, because HTML forms encode spaces as +.",
    faqs: [
      { q: "Why does my decoded text look broken?", a: "The input may have been encoded twice. Decode it again." },
      { q: "What does “malformed” mean?", a: "A % must be followed by two hex digits (0–9, A–F) that together form valid UTF-8. The error points at the first bad one." },
    ],
    related: ["base64-encoder-decoder", "json-formatter", "case-converter"],
  },
];

export const toolBySlug = new Map(tools.map((t) => [t.slug, t]));
export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
export const toolsIn = (category: CategorySlug) => tools.filter((t) => t.category === category);
export const toolPath = (t: Pick<Tool, "slug" | "category">) => `/${t.category}/${t.slug}/`;
