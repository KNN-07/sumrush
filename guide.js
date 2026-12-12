const firmGuide = [
  {
    name: 'Flow Traders',
    mode: 'flow',
    note: 'The New York graduate trader listing sets a pace of 75 mental arithmetic questions in 10 minutes, or eight seconds per question. The broader graduate guide also mentions number sequences.',
    sources: [
      { label: 'Graduate Trader FAQ', url: 'https://www.flowtraders.com/careers/job-description/8094581', type: 'official' },
      { label: 'Graduate hiring process', url: 'https://www.flowtraders.com/careers/graduates', type: 'official' }
    ]
  },
  {
    name: 'Optiver',
    mode: 'optiver',
    note: 'A 2025 quantitative analyst candidate reported 80 multiple-choice arithmetic questions in eight minutes, plus probability and sequence tasks. Several later candidates described assessments without an arithmetic section. Use six seconds per question as a practice pace.',
    sources: [
      { label: '2025 candidate account', url: 'https://www.interviewquery.com/guides/optiver-quantitative-analyst/experiences/10058', type: 'reported' },
      { label: 'Reports across hiring cycles', url: 'https://www.aced.io/courses/quant/quant-trading-interviews/mental-math-tests', type: 'reported' }
    ]
  },
  {
    name: 'Maven Securities',
    mode: 'sprint',
    note: 'Maven recommends timed mental math practice on Zetamac for its numerical assessment. It lists probability as a separate assessment. Which tests you receive depends on your program and business area.',
    sources: [
      { label: 'Emerging talent assessments', url: 'https://www.mavensecurities.com/emerging-talent/', type: 'official' }
    ]
  },
  {
    name: 'Da Vinci',
    mode: 'estimate',
    note: 'Traders and quantitative researchers take a numerical quiz covering mental arithmetic and approximations. Researchers also complete a programming challenge. Da Vinci keeps the exact format and example questions private.',
    sources: [
      { label: 'Numerical quiz FAQ', url: 'https://davincitrading.com/faq/', type: 'official' }
    ]
  },
  {
    name: 'Akuna Capital',
    mode: 'sequence',
    note: 'Akuna lists mental math as a skill for junior traders in Chicago. Candidates report timed arithmetic, number sequences and probability questions, with different time limits across accounts.',
    sources: [
      { label: 'Junior Trader role', url: 'https://akunacapital.com/careers/job/7773141/junior-trader/?gh_jid=7773141', type: 'official' },
      { label: 'Candidate reports', url: 'https://www.datainterview.com/blog/akuna-capital-quantitative-trader-interview', type: 'reported' }
    ]
  },
  {
    name: 'IMC',
    mode: 'estimate',
    note: 'IMC’s Asia-Pacific recruiting page says assessments vary by role. A publicly shared copy of its trading interview guide suggests timed multiplication and percentage estimates alongside practice with probability and expected value.',
    sources: [
      { label: 'Asia-Pacific recruiting', url: 'https://www.imc.com/ap/careers/recruitment-process', type: 'official' },
      { label: 'Trading guide, mirrored PDF', url: 'https://manuals.plus/m/a1972daf112288042e94bdda3d7681a134d2b47b4eefa9efa998d7bc0f9abab0.pdf#page=6', type: 'reported' }
    ]
  },
  {
    name: 'Jane Street',
    mode: 'odds',
    note: 'Jane Street highlights probability, expected value and market making in trading and research interviews. Try explaining how each payoff contributes to your answer, then change one probability and work through the effect.',
    sources: [
      { label: 'Probability and markets', url: 'https://www.janestreet.com/probability-markets/', type: 'official' }
    ]
  },
  {
    name: 'Susquehanna (SIG)',
    mode: 'odds',
    note: 'A quantitative trader candidate reported questions on probability, expected value and game theory. Susquehanna describes using poker to train new traders to weigh uncertain outcomes and price risk.',
    sources: [
      { label: 'Game theory and decision science', url: 'https://sig.com/who-we-are/game-theory-decision-science/', type: 'official' },
      { label: 'Trader assessment reports', url: 'https://www.aced.io/courses/quant/quant-trading-interviews/mental-math-tests', type: 'reported' }
    ]
  },
  {
    name: 'Citadel Securities',
    mode: 'estimate',
    note: 'Quantitative trading interviews can involve probability, estimation and revising a decision as new information arrives. The firm allows pen and paper. Practice stating assumptions before you calculate an estimate.',
    sources: [
      { label: 'Quantitative trading interviews', url: 'https://www.citadelsecurities.com/careers/career-perspectives/quantitative-trading-interview-process/', type: 'official' }
    ]
  },
  {
    name: 'DRW',
    mode: 'odds',
    note: 'DRW describes a timed, at-home challenge for interns. The quantitative version tests probability and logic. Look for the time limit in your invitation, since DRW gives that detail to each candidate.',
    sources: [
      { label: 'Intern recruiting', url: 'https://www.drw.com/work-at-drw/interns', type: 'official' },
      { label: 'Technical challenge', url: 'https://www.drw.com/updates/insights/gearing-up-for-the-technical-challenge', type: 'official' }
    ]
  },
  {
    name: 'Five Rings',
    mode: 'estimate',
    note: 'Candidates have described short estimation questions followed by probability problems. One 2024 account mentions 30 seconds per question in the first round. Other candidates describe different interview formats.',
    sources: [
      { label: 'Applicant interviews', url: 'https://www.wallstreetoasis.com/company/five-rings-capital-llc/interview', type: 'reported' }
    ]
  },
  {
    name: 'VivCourt',
    mode: 'sequence',
    note: 'Campus recruiters say the trading assessment checks numerical reasoning, pattern recognition and technical skills. Alongside sequence practice, they recommend reviewing probability, statistics and the basics of working with data.',
    sources: [
      { label: 'Campus recruiter advice', url: 'https://www.vivcourt.com/insights-from-our-campus-recruiters/', type: 'official' }
    ]
  },
  {
    name: 'Belvedere Trading',
    mode: 'odds',
    note: 'Belvedere gives quantitative trader applicants a timed probability and logic test at home. When practicing, check that the outcomes you count are equally likely before dividing favorable cases by total cases.',
    sources: [
      { label: 'Interview process', url: 'https://www.belvederetrading.com/our-positions', type: 'official' }
    ]
  },
  {
    name: 'Old Mission',
    mode: 'estimate',
    note: 'A 2025 Chicago floor trader applicant reported mental arithmetic, estimation and a trading game. The interviewer asked the candidate to update prices while keeping track of positions and profit or loss.',
    sources: [
      { label: 'Floor trader account', url: 'https://www.wallstreetoasis.com/company/old-mission-capital/interview?page=0', type: 'reported' }
    ]
  },
  {
    name: 'Virtu Financial',
    mode: 'sprint',
    note: 'One 2025 quant intern applicant encountered mental math and brainteasers during a recruiter conversation, then programming and regression questions in a technical round. The account gives no fixed arithmetic time limit.',
    sources: [
      { label: 'Quant intern account', url: 'https://www.wallstreetoasis.com/company/virtu-financial/interview/quant-intern-0', type: 'reported' }
    ]
  },
  {
    name: 'Jump Trading',
    mode: 'odds',
    note: 'Quantitative research candidates report a range of interview formats. Some encountered probability and expectation alongside coding, regression or linear algebra. One intern candidate described a first technical round with none of those questions.',
    sources: [
      { label: 'Research interview accounts', url: 'https://www.wallstreetoasis.com/company/jump-trading/interview?page=0', type: 'reported' }
    ]
  },
  {
    name: 'D. E. Shaw',
    mode: 'odds',
    note: 'Trading interviews assess how you apply statistics and logic. Candidates for quantitative analysis roles may also encounter probability, algorithms and programming. Be ready to describe the limits of the method you choose.',
    sources: [
      { label: 'Interviewing guide', url: 'https://www.deshaw.com/careers/interviewing-guide', type: 'official' }
    ]
  },
  {
    name: 'Hudson River Trading',
    mode: 'odds',
    note: 'HRT describes a coding test, technical phone screens and onsite interviews for students. Algorithm developers use math, statistics and data analysis alongside programming. Treat probability drills as a warm-up and leave time for coding.',
    sources: [
      { label: 'Student opportunities FAQ', url: 'https://www.hudsonrivertrading.com/student-opportunities/', type: 'official' }
    ]
  },
  {
    name: 'Two Sigma',
    mode: 'odds',
    note: 'Quantitative research interviews cover open-ended data analysis, algorithms, coding and statistics or a PhD candidate’s research area. Practice explaining each step of a probability problem and how you would check your answer.',
    sources: [
      { label: 'Research and modeling interviews', url: 'https://www.twosigma.com/interviewing-for-quantitative-research-modeling/', type: 'official' }
    ]
  },
  {
    name: 'Citadel',
    mode: 'sprint',
    note: 'The campus quantitative research guide emphasizes research ability, programming, data structures and algorithms. It describes no timed mental arithmetic round. Use a short sprint to warm up before a longer coding problem.',
    sources: [
      { label: 'Campus research interviews', url: 'https://www.citadel.com/careers/career-perspectives/our-quantitative-research-interview-process/', type: 'official' }
    ]
  },
  {
    name: 'G-Research',
    mode: 'odds',
    note: 'Research candidates take a general quantitative quiz or a machine learning quiz depending on their background. The firm describes technical interviews that explore math in depth, with statistics and programming relevant to the machine learning track.',
    sources: [
      { label: 'Quant researcher interviews', url: 'https://www.gresearch.com/career-guides/quantitative-researcher-interview-questions/', type: 'official' }
    ]
  },
  {
    name: 'XTX Markets',
    mode: 'odds',
    note: 'A past XTX posting for junior quantitative researchers in Yerevan described an online test followed by four or five interviews. Both stages covered probability, statistics, mathematics and algorithms.',
    sources: [
      { label: 'Yerevan research posting', url: 'https://am.linkedin.com/jobs/view/junior-quantitative-researcher-at-xtx-markets-4141498704', type: 'official' }
    ]
  },
  {
    name: 'Tower Research Capital',
    mode: 'odds',
    note: 'Tower recommends probability, statistics and coding practice for quant internship interviews. Its interviewers ask how you chose an approach and what you would change if an assumption fell apart.',
    sources: [
      { label: 'Quant internship interviews', url: 'https://tower-research.com/preparing-for-a-quant-internship-interview-how-to-stand-out-in-the-age-of-ai/', type: 'official' }
    ]
  },
  {
    name: 'Radix Trading',
    mode: 'odds',
    note: 'A 2024 Chicago quantitative research candidate reported probability and algorithm questions in both the virtual interview and the final rounds. The candidate also gave a presentation on their doctoral research.',
    sources: [
      { label: 'Chicago research interview', url: 'https://www.glassdoor.com/Interview/Radix-Trading-Interview-E1681590-RVW93788107.htm', type: 'reported' }
    ]
  },
  {
    name: 'Headlands Technologies',
    mode: 'odds',
    note: 'One quantitative research applicant described a one-hour online test covering probability, statistics, econometrics and programming. A later video interview included a probability puzzle with follow-up questions and a discussion of modeling.',
    sources: [
      { label: 'Research candidate account', url: 'https://www.glassdoor.com/Interview/Headlands-Technologies-Interview-E715901-RVW106537074.htm', type: 'reported' }
    ]
  },
  {
    name: 'WorldQuant',
    mode: 'odds',
    note: 'WorldQuant says the assessment depends on the role. One quantitative research intern applicant reported a coding question and a probability problem that called for both a mathematical solution and a Monte Carlo simulation.',
    sources: [
      { label: 'Hiring process', url: 'https://www.worldquant.com/careers/', type: 'official' },
      { label: 'Research intern account', url: 'https://www.glassdoor.com/Interview/In-the-interview-round-the-interviewers-ask-about-math-problem-mine-is-statistic-and-probability-use-both-pure-math-and-QTN_8048596.htm', type: 'reported' }
    ]
  },
  {
    name: 'Point72 (Cubist)',
    mode: 'odds',
    note: 'A Hong Kong Cubist research applicant described probability and expected-value questions that changed as the interviewer added new conditions. A timed take-home project and a discussion of model assumptions followed.',
    sources: [
      { label: 'Hong Kong research interview', url: 'https://www.wallstreetoasis.com/company/point72/interview/quantitative-research', type: 'reported' }
    ]
  },
  {
    name: 'Renaissance Technologies',
    mode: 'odds',
    note: 'A 2025 research scientist applicant reported virtual interviews followed by an onsite colloquium and interviews with researchers. The questions ranged from probability and statistics to programming and brainteasers.',
    sources: [
      { label: 'Research scientist account', url: 'https://www.glassdoor.com/Interview/Renaissance-Technologies-LLC-Interview-E19369-RVW97804557.htm', type: 'reported' }
    ]
  },
  {
    name: 'Millennium',
    mode: 'odds',
    note: 'Millennium says the process varies by role. A London quant research intern applicant reported a 24-hour coding assignment, interviews with portfolio managers, a paired coding exercise and questions on statistics and probability.',
    sources: [
      { label: 'Student recruiting FAQ', url: 'https://www.mlp.com/careers/students/', type: 'official' },
      { label: 'London research intern account', url: 'https://www.wallstreetoasis.com/company/millennium/interview/quant-research-intern', type: 'reported' }
    ]
  },
  {
    name: 'Zetamac',
    mode: 'sprint',
    note: 'Zetamac’s Arithmetic Game is a practice tool. Its standard two-minute drill mixes the four basic operations. It generates subtraction by reversing addition and division by reversing multiplication, so the results stay whole.',
    sources: [
      { label: 'Arithmetic Game', url: 'https://arithmetic.zetamac.com/', type: 'official' }
    ]
  }
];
