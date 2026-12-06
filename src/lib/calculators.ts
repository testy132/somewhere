import { Calculator, Flame, Home, Landmark, LineChart, PiggyBank, Receipt, Target, TrendingUp, Wallet } from "lucide-react";

/** One finance calculator: its page URL, SEO text and docs. The maths and fields live in components/finance-calculator.tsx. */
export type Calc = {
  id: string;
  slug: string;
  /** Short label for tabs and cards. */
  label: string;
  /** Page heading. */
  name: string;
  icon: typeof Home;
  /** Icon colours: `tile` is the gradient square on cards, `ink` the icon colour in the tab row. */
  tile: string;
  ink: string;
  title: string;
  description: string;
  intro: string;
  how: string;
  faqs: [q: string, a: string][];
};

export const CALCS: Calc[] = [
  {
    id: "loan",
    slug: "loan-emi-calculator",
    label: "Loan EMI",
    name: "Loan EMI Calculator",
    icon: Home,
    tile: "from-blue-500 to-indigo-600",
    ink: "text-blue-600",
    title: "Loan EMI Calculator – Monthly Payment & Interest",
    description: "Work out the monthly EMI for a home, car or personal loan, the total interest and a year-by-year repayment schedule. Free and private.",
    intro: "Monthly payment for a home, car or personal loan, with total interest and a yearly schedule.",
    how: "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the loan amount, r the monthly rate (yearly rate ÷ 12) and n the number of months. Early payments are mostly interest; later ones are mostly principal.",
    faqs: [
      ["What is an EMI?", "An equated monthly instalment is the fixed amount you pay each month to clear a loan. It covers that month's interest and pays off part of the principal."],
      ["Why is so much of my early EMI interest?", "Interest is charged on the balance still owed. At the start the balance is largest, so more of each payment goes to interest; as the balance falls, more goes to principal."],
      ["How do I lower my EMI?", "A longer term, a lower rate or a smaller loan all lower the EMI. A longer term raises the total interest you pay, so compare the totals too."],
    ],
  },
  {
    id: "sip",
    slug: "sip-calculator",
    label: "SIP",
    name: "SIP Calculator",
    icon: PiggyBank,
    tile: "from-emerald-500 to-teal-600",
    ink: "text-emerald-600",
    title: "SIP Calculator – Mutual Fund SIP Returns",
    description: "See what a monthly SIP can grow to: amount invested, estimated returns and maturity value, with a year-by-year breakdown. Free and private.",
    intro: "What a fixed monthly investment can grow to at a steady yearly return.",
    how: "Each monthly instalment grows at the monthly rate (yearly return ÷ 12) until the end of the period. The result is the future value of all instalments, assuming each is invested at the end of its month and the return stays steady.",
    faqs: [
      ["What is a SIP?", "A systematic investment plan puts a fixed amount into an investment, usually a mutual fund, every month."],
      ["Are SIP returns guaranteed?", "No. Market returns rise and fall. The calculator assumes a steady yearly return, so treat the result as an estimate."],
      ["What return should I use?", "Use a rate you consider realistic for the fund type over your time period. Trying a lower and a higher rate shows the likely range."],
    ],
  },
  {
    id: "lumpsum",
    slug: "lumpsum-fd-calculator",
    label: "Lump sum / FD",
    name: "Lump Sum & FD Calculator",
    icon: TrendingUp,
    tile: "from-violet-500 to-purple-600",
    ink: "text-violet-600",
    title: "Lump Sum & FD Calculator – Compound Interest Returns",
    description: "Maturity value of a one-time investment or fixed deposit with yearly, half-yearly, quarterly or monthly compounding. Free and private.",
    intro: "Growth of a one-time investment or fixed deposit, with the compounding you choose.",
    how: "A = P × (1 + r ÷ k)^(k × t), where P is the amount, r the yearly rate, k how many times a year interest compounds and t the years. Most bank fixed deposits compound quarterly.",
    faqs: [
      ["Which compounding should I pick for a fixed deposit?", "Most banks compound fixed deposits quarterly. Check your bank's terms; the difference grows with the rate and the term."],
      ["Does more frequent compounding pay more?", "Yes, slightly. Interest starts earning interest sooner, so monthly beats quarterly, which beats yearly, at the same rate."],
      ["Is tax included?", "No. The result is before any tax on interest or gains."],
    ],
  },
  {
    id: "rd",
    slug: "rd-calculator",
    label: "RD",
    name: "RD Calculator",
    icon: Landmark,
    tile: "from-amber-400 to-orange-500",
    ink: "text-amber-600",
    title: "RD Calculator – Recurring Deposit Maturity Value",
    description: "Maturity value and interest on a recurring deposit: a fixed deposit every month, compounded quarterly as most banks do. Free and private.",
    intro: "Maturity value of a recurring deposit: a fixed amount every month, compounded quarterly.",
    how: "Each monthly deposit, made at the start of the month, earns interest compounded quarterly for the months it stays in. The maturity value is the sum of all deposits with their interest.",
    faqs: [
      ["What is the difference between an RD and an FD?", "A fixed deposit is one lump sum. A recurring deposit is a fixed amount paid in every month for a set term."],
      ["Why might my bank's figure differ slightly?", "Banks round interest at each quarter and may count days, not months. The difference is usually a few units of currency."],
      ["Is RD interest taxable?", "In most countries, yes. The calculator shows interest before tax."],
    ],
  },
  {
    id: "swp",
    slug: "swp-calculator",
    label: "SWP",
    name: "SWP Calculator",
    icon: Wallet,
    tile: "from-cyan-500 to-sky-600",
    ink: "text-cyan-600",
    title: "SWP Calculator – Systematic Withdrawal Plan",
    description: "See how long your money lasts with a fixed monthly withdrawal while the rest keeps growing: total withdrawn and balance left. Free and private.",
    intro: "A fixed monthly withdrawal from an investment that keeps growing: how much is left, or when it runs out.",
    how: "Each month the balance grows at the monthly rate, then the withdrawal comes out. If withdrawals are bigger than the growth, the balance falls, and the calculator shows the month it runs out.",
    faqs: [
      ["What is an SWP?", "A systematic withdrawal plan takes a fixed amount out of an investment every month, often to give a regular income in retirement."],
      ["How do I make the money last?", "Keep the yearly withdrawals below what the investment earns, or start with a larger amount. The balance then grows even while you withdraw."],
      ["Are returns guaranteed?", "No. The calculator assumes a steady return; a bad year early on can shorten how long the money lasts."],
    ],
  },
  {
    id: "goal",
    slug: "goal-sip-calculator",
    label: "Goal",
    name: "Goal SIP Calculator",
    icon: Target,
    tile: "from-rose-500 to-pink-600",
    ink: "text-rose-600",
    title: "Goal SIP Calculator – Monthly Investment for a Target",
    description: "Find the monthly SIP you need to reach a target amount by a set date at an expected return, plus how much you invest in total. Free and private.",
    intro: "How much to invest every month to reach a target amount in time.",
    how: "Monthly SIP = target × r ÷ ((1 + r)ⁿ − 1), where r is the monthly return and n the number of months. It is the SIP formula worked backwards.",
    faqs: [
      ["What can I use this for?", "Any savings goal with a date: a house deposit, education, a car or retirement."],
      ["Should I allow for inflation?", "Yes. Raise the target to what the goal will cost then; the Inflation calculator works that out."],
      ["What if I can't afford the monthly amount?", "A longer time period or a higher expected return lowers it, but higher returns usually mean more risk."],
    ],
  },
  {
    id: "cagr",
    slug: "cagr-calculator",
    label: "CAGR",
    name: "CAGR Calculator",
    icon: LineChart,
    tile: "from-indigo-500 to-blue-700",
    ink: "text-indigo-600",
    title: "CAGR Calculator – Compound Annual Growth Rate",
    description: "Work out the compound annual growth rate between a starting and an ending value over any number of years, plus the total gain. Free and private.",
    intro: "The steady yearly growth rate that turns a starting value into an ending value.",
    how: "CAGR = (end ÷ start)^(1 ÷ years) − 1. It is the single steady yearly rate that would take the start value to the end value, smoothing out the ups and downs in between.",
    faqs: [
      ["What does CAGR tell me?", "How fast an investment, revenue or anything else grew per year on average, compounded. It makes different periods easy to compare."],
      ["Is CAGR the same as average return?", "No. A simple average of yearly returns overstates growth when returns swing; CAGR gives the real compounded rate."],
      ["Can CAGR be negative?", "Yes. If the ending value is lower than the start, the rate is negative."],
    ],
  },
  {
    id: "inflation",
    slug: "inflation-calculator",
    label: "Inflation",
    name: "Inflation Calculator",
    icon: Flame,
    tile: "from-orange-500 to-red-600",
    ink: "text-orange-600",
    title: "Inflation Calculator – Future Cost & Buying Power",
    description: "See what something will cost in future at a given inflation rate, and what today's money will really be worth then. Free and private.",
    intro: "What something will cost in future, and what today's money will be worth.",
    how: "Future cost = today's cost × (1 + inflation)^years. Dividing instead of multiplying shows what today's amount will be worth in today's terms.",
    faqs: [
      ["What inflation rate should I use?", "Use your country's recent average, often 2 to 6 percent a year. Some costs, like education and healthcare, often rise faster."],
      ["Why does it matter for savings?", "Money that earns less than inflation loses buying power, even though the number in the account grows."],
      ["How do I plan a goal with this?", "Find the future cost here, then use it as the target in the Goal SIP calculator."],
    ],
  },
  {
    id: "simple",
    slug: "simple-interest-calculator",
    label: "Simple interest",
    name: "Simple Interest Calculator",
    icon: Calculator,
    tile: "from-teal-500 to-emerald-700",
    ink: "text-teal-600",
    title: "Simple Interest Calculator – Interest & Total Amount",
    description: "Simple interest on a principal at a yearly rate for any period, with the total amount and a year-by-year breakdown. Free and private.",
    intro: "Interest on the principal only, with no compounding.",
    how: "Interest = P × r × t, where P is the principal, r the yearly rate and t the time in years. Interest is earned on the principal only, never on earlier interest.",
    faqs: [
      ["Where is simple interest used?", "Some personal loans, car loans, short-term deposits and informal loans between people."],
      ["Simple or compound interest: which pays more?", "Compound interest, because interest also earns interest. The gap grows with time."],
      ["Can I enter part of a year?", "Yes. Type a time like 1.5 for one and a half years."],
    ],
  },
  {
    id: "gst",
    slug: "gst-vat-calculator",
    label: "GST / VAT",
    name: "GST & VAT Calculator",
    icon: Receipt,
    tile: "from-fuchsia-500 to-purple-600",
    ink: "text-fuchsia-600",
    title: "GST & VAT Calculator – Add or Remove Tax",
    description: "Add GST, VAT or sales tax to a price, or take it out of a tax-inclusive price, at any rate. Shows net price, tax and total. Free and private.",
    intro: "Add tax to a price, or take it out of a price that already includes it.",
    how: "Adding tax: total = price × (1 + rate). Taking tax out of an inclusive price: price before tax = total ÷ (1 + rate), and the tax is the difference.",
    faqs: [
      ["Does this work for VAT and sales tax?", "Yes. GST, VAT and sales tax work the same way: enter your rate."],
      ["How do I find the tax in a price that includes it?", "Choose “Including tax”. The calculator splits the price into the amount before tax and the tax."],
      ["Why isn't the tax just price × rate on an inclusive price?", "Because the rate applies to the price before tax. On a tax-inclusive price you divide by (1 + rate) first."],
    ],
  },
];

export const calcById = new Map(CALCS.map((c) => [c.id, c]));
export const calcBySlug = new Map(CALCS.map((c) => [c.slug, c]));
export const calcPath = (c: Calc) => `/${c.slug}/`;
