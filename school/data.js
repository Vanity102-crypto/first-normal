// Platform content. Tags: known, debated, unknown, invented. Placements on axes are the platform's own rough judgment.
const DATA = (() => {
  const ERAS = [
    { id: 'tawantinsuyu', name: 'Tawantinsuyu', place: 'Andes', year: 1526, label: 'about 1526', color: '#a3162e', status: 'playable',
      role: 'Provincial governor', question: 'How do you run an empire of millions with no money, no markets and no alphabet?',
      cases: ['inca'], lab: true,
      standards: {
        Technology: 'Bronze and stone tools, terraced fields, freeze-dried chuño, khipu records and a road network tens of thousands of kilometers long with relay runners. No iron, no wheeled transport, no draft animals that pull, no alphabetic writing.',
        People: 'Millions of people, with estimates that vary widely, living in kin groups called ayllus.',
        Government: 'The Sapa Inca in Cusco, provincial governors, local lords (kurakas) kept in place, a rotating labor tax (mitʼa) and state storehouses.',
        Elites: 'Royal kin, provincial kurakas, khipukamayoq record keepers and the keepers of the huacas.',
        Law: 'Royal orders and custom, held in khipus and memory. Chroniclers describe harsh punishments, and how harsh is debated.' },
      facts: [['known', 'Storehouses were opened as loans in bad years and repaid in good ones, according to Cieza.'], ['debated', 'Whether khipus recorded language as well as numbers.'], ['known', 'An epidemic, likely smallpox, reached the Andes before Pizarro did.']],
      skills: ['Law drafting', 'Persuasion', 'Implementation'], now: ['audit', 'census'] },
    { id: 'qin', name: 'Qin', place: 'China', year: -220, label: 'about 220 BCE', color: '#1d1a18', status: 'playable',
      role: 'County magistrate', question: 'Can written statutes and strict liability make officials honest?',
      cases: ['qin'],
      standards: {
        Technology: 'Iron tools and weapons, writing on bamboo and wooden strips, standard weights, measures and coins from 221 BCE, roads and canals.',
        People: 'Tens of millions, with estimates that vary, registered household by household.',
        Government: 'The First Emperor, commanderies and counties run by appointed officials, and statutes covering everything from granaries to stables.',
        Elites: 'Old aristocracies of conquered states, officials ranked by merit, army commanders.',
        Law: 'Written statutes. Officials personally liable for errors. Households grouped for mutual responsibility.' },
      facts: [['known', 'Qin standardized weights and measures across the empire in 221 BCE.'], ['known', 'Officials paid fines in armor or shields for accounting errors above set thresholds.'], ['debated', 'How far local practice drifted from the statutes.']],
      skills: ['Law drafting', 'Institution design'], now: ['audit', 'procurement'] },
    { id: 'athens', name: 'Athens', place: 'Greece', year: -594, label: 'about 594 BCE', color: '#2f5d7c', status: 'preview',
      role: 'Archon chosen to settle a crisis', question: 'Poor farmers are being enslaved for debt. Do you cancel debts, and what does that cost?',
      standards: {
        Technology: 'Iron tools, olive and grain farming, sea trade. Whether Athens already minted coins is debated.',
        People: 'A city-state of tens of thousands, with free citizens, foreigners and enslaved people.',
        Government: 'Annual archons drawn from the wealthy, a council of former archons, an assembly with limited power.',
        Elites: 'Landowning families who are also the creditors.',
        Law: "Draco's written laws, notorious for severity, and debt bondage on the land." },
      facts: [['known', "Solon's “shaking off of burdens” cancelled debts and ended enslavement for debt."], ['debated', 'The exact date, and what the marker stones on mortgaged land really meant.']],
      skills: ['Persuasion', 'Economics'], now: ['bill'] },
    { id: 'rome', name: 'Roman Republic', place: 'Italy', year: -133, label: '133 BCE', color: '#7a2e1f', status: 'playable', cases: ['rome'],
      role: 'Tribune of the plebs', question: 'Public land has been swallowed by large estates. Can you enforce an old limit without breaking the republic?',
      standards: {
        Technology: 'Iron, concrete, roads, large estates worked by enslaved people.',
        People: 'Roman citizens, Italian allies without full citizenship, and a large enslaved population.',
        Government: 'Annual magistrates, a Senate of former officials, assemblies that pass laws, tribunes with a veto.',
        Elites: 'Senatorial families holding much of the public land.',
        Law: 'An old limit on how much public land one family could hold, long ignored.' },
      facts: [['known', 'Tiberius Gracchus passed a land law and a three-man land commission in 133 BCE.'], ['known', 'He was killed by a group of senators and their supporters the same year.']],
      skills: ['Persuasion', 'Coalitions'], now: ['bill', 'purse', 'veto'] },
    { id: 'song', name: 'Song China', place: 'China', year: 1069, label: '1069', color: '#2e6b5e', status: 'preview',
      role: 'Prefect carrying out the New Policies', question: 'State loans can free farmers from moneylenders. What happens when officials are judged by how much they lend?',
      standards: {
        Technology: 'Printing, paper money in some regions, advanced rice farming, a large salaried bureaucracy chosen by examination.',
        People: 'Tens of millions, many of them small farmers in debt to landlords.',
        Government: 'The emperor, chief councilors, prefectures and counties, examination-trained officials.',
        Elites: 'Large landowners and moneylenders, and officials split between reformers and conservatives.',
        Law: "Wang Anshi's New Policies from 1069, including the Green Sprouts loans." },
      facts: [['known', 'Green Sprouts loans went to farmers in spring and were repaid at harvest, with interest capped at 20 percent.'], ['known', 'Critics such as Sima Guang charged that officials pushed loans on farmers who did not want them.'], ['debated', 'How common forced lending really was.']],
      skills: ['Economics', 'Institution design'], now: ['fed'] },
    { id: 'venice', name: 'Venice', place: 'Italy', year: 1297, label: '1297', color: '#6b4a1e', status: 'preview',
      role: 'Member of the Great Council', question: 'Do you close the council to new families to keep order, and what does that do a century later?',
      standards: {
        Technology: 'Galleys, double-entry bookkeeping spreading among merchants, glassmaking, a state shipyard.',
        People: 'A rich trading city of tens of thousands.',
        Government: 'An elected Doge bound by councils, and a Great Council that chose magistrates.',
        Elites: 'Merchant families competing for office and trade.',
        Law: 'The 1297 ordinance under Doge Pietro Gradenigo, made stricter by later laws.' },
      facts: [['known', 'The 1297 ordinance tied Great Council membership to men who had sat on it in the previous four years.'], ['known', 'A 1320 law shut out new families.'], ['debated', 'Whether 1297 first closed the council or actually enlarged it.']],
      skills: ['Institution design', 'Coalitions'], now: ['bill'] },
    { id: 'mughal', name: 'Mughal Empire', place: 'India', year: 1580, label: '1580', color: '#8a5a12', status: 'preview',
      role: 'Revenue official under Todar Mal', question: 'Can you tax millions of farmers fairly when harvests and prices swing every year?',
      standards: {
        Technology: 'Measured surveys, Persian record keeping, cash crops and markets.',
        People: 'Tens of millions, most of them farmers.',
        Government: 'The emperor Akbar, provinces, revenue ministers and local intermediaries.',
        Elites: 'Imperial officers paid in land revenue assignments, local landholders.',
        Law: 'The 1580 ten-year settlement (dahsala) under Raja Todar Mal.' },
      facts: [['known', 'The dahsala fixed a cash demand from ten years of recorded yields and prices.'], ['known', 'Land was measured with bamboo rods joined by iron rings, more accurate than rope.'], ['debated', 'How much of the empire the system actually covered.']],
      skills: ['Economics', 'Law drafting'], now: ['census'] },
    { id: 'meiji', name: 'Meiji Japan', place: 'Japan', year: 1873, label: '1873', color: '#36405a', status: 'preview',
      role: 'Prefectural official', question: 'Swap a rice tax for a fixed cash tax on land value. Who wins, who riots, and how fast do you go?',
      standards: {
        Technology: 'Telegraphs, the first railway, imported machinery, a new national army.',
        People: 'About 35 million, most of them farmers.',
        Government: 'A new central government replacing the domains, prefectures run by appointed governors.',
        Elites: 'Former samurai losing stipends, landlords, reform-minded officials.',
        Law: 'The 1873 Land Tax Reform.' },
      facts: [['known', 'The 1873 reform set a cash tax of 3 percent of assessed land value, paid by the landowner.'], ['known', 'After protests and riots the rate fell to 2.5 percent in 1877.']],
      skills: ['Implementation', 'Economics'], now: ['fed', 'bill'] }
  ];

  const TRADITIONS = [
    { id: 'case', name: 'Case method', origin: 'Harvard Business School, adopted in the 1920s under Dean Wallace Donham', method: 'A real situation, no right answer given, and a discussion that forces you to decide.',
      use: 'Every scenario is a case. The advisor asks what you would do now and what you would give up.', bias: 'Leans toward practical trade-offs and the decision maker’s view.',
      how: 'Teach in the style of a Harvard Business School case discussion. Push the player to say what they would do now, what they would give up, and who pays for it.' },
    { id: 'socratic', name: 'Socratic seminar', origin: 'Ancient Athens, and in modern form Michael Sandel’s Justice course at Harvard', method: 'Questions that test the principle under a choice against harder cases.',
      use: 'The advisor asks what principle your law rests on and whether you would accept it in a harder case.', bias: 'Leans toward principles over numbers.',
      how: 'Teach in the style of a Socratic seminar like Michael Sandel’s Justice lectures. Ask what principle sits under the player’s choice and test it against a harder case. Do not judge the historical society.' },
    { id: 'tutorial', name: 'Oxford tutorial', origin: 'Oxford and Cambridge', method: 'You write an essay and defend it, one on one, against a tutor’s objections.',
      use: 'Your law and speech are your essay. The advisor raises counterevidence and asks what would change your mind.', bias: 'Leans toward evidence and argument, and can feel adversarial.',
      how: 'Teach in the style of an Oxford tutorial. Make the player defend a claim against counterevidence and ask what evidence would change their mind.' },
    { id: 'normale', name: 'The first École normale', origin: 'Paris, 1795. Lectures by Lagrange, Laplace, Monge and others to over a thousand students, taken down by stenographers', method: 'Master lectures, published at once, followed by open debates where students questioned the professors. Students then went home to train teachers.',
      use: 'Short lessons from the best sources, then you question them. Teach-back: explain a case to someone else.', bias: 'Leans toward expert authority, balanced by the right to question it.',
      how: 'Teach in the style of the 1795 École normale: give a short, clear lesson from the best sources, then invite the player to challenge it and ask them to explain it back as if teaching others.' },
    { id: 'salon', name: 'The salon', origin: 'Paris, 17th and 18th centuries, often hosted by women such as Madame Geoffrin', method: 'Conversation among people of different views, steered by a host.',
      use: 'The advisor brings in several voices, such as a merchant, a priest and a farmer, and lets them disagree.', bias: 'Leans toward polished argument among the educated.',
      how: 'Teach in the style of an 18th century salon: present two or three short voices from different walks of life of the era who disagree, then ask the player where they stand.' },
    { id: 'criticism', name: 'Criticism and self-criticism', origin: 'Leninist party practice, used in Chinese Communist Party schools, including the Yan’an Rectification of 1942 to 1944', method: 'You name your own errors first, then the group critiques you.',
      use: 'After a debrief you write your own critique before anyone else’s. The platform never makes it public.', bias: 'Also served as a tool of political control. Used here only for honest self-review.',
      how: 'Use criticism and self-criticism only as honest self-review: ask the player to name their own biggest error first, then add one they missed, without shaming.' },
    { id: 'freire', name: 'Problem-posing education', origin: 'Paulo Freire, Pedagogy of the Oppressed (1968, English 1970)', method: 'Learning starts from the learner’s own world and problems, through dialogue, not deposits of facts.',
      use: 'Then and now links every case to a process in your own life and town.', bias: 'Leans toward questioning power and the people at the bottom of it.',
      how: 'Teach in the style of Paulo Freire: start from a problem in the player’s own world that resembles the case, and ask questions rather than deliver facts.' },
    { id: 'chavruta', name: 'Chavruta', origin: 'Paired study of the Talmud in yeshivas', method: 'Two partners read a text closely and argue it out loud.',
      use: 'The advisor takes the other side of your reading of a law, line by line.', bias: 'Leans toward close reading of texts.',
      how: 'Act as a chavruta partner: read the player’s law or claim closely, line by line, and argue the opposite reading of a key phrase.' },
    { id: 'kriegsspiel', name: 'Kriegsspiel', origin: 'Prussia, the Reisswitz war game of 1812 and 1824', method: 'Players give orders, an umpire decides results by rules, and nobody sees the whole board.',
      use: 'The engine is the umpire. You see only what your officials report until the debrief.', bias: 'Leans toward strategy and command.',
      how: 'Act as a Kriegsspiel umpire: ask for the player’s orders, explain what an official in the field would actually see and report, and keep hidden what they would not know.' },
    { id: 'rttp', name: 'Reacting to the Past', origin: 'Mark Carnes, Barnard College, 1990s', method: 'Students take roles in a historical moment and argue from real texts to win.',
      use: 'Speeches are written in role, for a real audience of the time, using its own values.', bias: 'Leans toward persuasion and role play over analysis.',
      how: 'Act in the style of Reacting to the Past: speak as a member of the era’s council with a stake in the outcome, and push the player to win you over in the era’s own terms.' }
  ];

  const PROCESSES = [
    { id: 'audit', name: 'How an audit works', steps: ['Plan and find where errors are most likely', 'Test the controls, such as who can approve and who keeps records', 'Check a sample of real transactions against evidence', 'Weigh errors against what matters to readers of the accounts', 'Give an opinion that others can rely on'], links: ['inca', 'qin'], skill: 'Institution design',
      lesson: 'Your khipu and register clauses are internal controls. Inspections are tests of them.' },
    { id: 'tax', name: 'How tax agencies choose whom to audit', steps: ['Score returns by how likely they are to be wrong', 'Pick some returns at random to keep the scores honest', 'Lean on third party reports from employers and banks', 'Audit, collect, and feed results back into the scores'], links: ['inca', 'qin'], skill: 'Institution design',
      lesson: 'Random checks are what made your surprise inspections work. Third party reports are your census cross-check.' },
    { id: 'bill', name: 'How a bill becomes law in the US Congress', steps: ['A member introduces a bill', 'A committee holds hearings and amends it', 'The full chamber debates and votes', 'The other chamber passes the same text', 'The President signs or vetoes', 'Two thirds of both chambers can override a veto'], links: ['rome', 'venice', 'athens'], skill: 'Persuasion',
      lesson: 'Every stage is an audience. Your speech practice is for committee rooms and council chambers.' },
    { id: 'budget', name: 'How a city budget is adopted', steps: ['Departments ask for money', 'The mayor or city manager proposes a budget', 'The council holds hearings and takes public comment', 'The council amends and adopts it before the fiscal year', 'Adjustments come during the year'], links: ['inca'], skill: 'Persuasion',
      lesson: 'Public comment is usually a few minutes. The speech studio has a city council audience for practice.' },
    { id: 'census', name: 'How the US census works', steps: ['The Constitution requires a count every ten years', 'An address list is built and checked', 'Households respond online, by mail or by phone', 'Field workers visit those who do not respond', 'Counts set House seats and guide redistricting and funding'], links: ['inca', 'mughal'], skill: 'Institution design',
      lesson: 'Undercounts move power and money, which is why your kuraka underreported households.' },
    { id: 'procurement', name: 'How public buying resists kickbacks', steps: ['Write the need before choosing a seller', 'Take sealed bids or competing quotes', 'Declare conflicts of interest', 'Separate who orders, who receives and who pays', 'Audit afterwards'], links: ['qin', 'inca'], skill: 'Law drafting',
      lesson: 'Separating who orders, receives and pays is the same idea as two khipus kept apart.' },
    { id: 'purse', name: 'How the power of the purse works in the US', steps: ['The President proposes a budget', 'Congress writes and passes appropriations bills', 'Agencies may spend only what Congress appropriates', 'If funding lapses, much of the government shuts down', 'A law can pass and still go unfunded'], links: ['rome'], skill: 'Coalitions',
      lesson: 'Winning the vote on your land bill and paying for it were separate fights. Rome\u2019s Senate held the treasury.' },
    { id: 'veto', name: 'How veto players shape what passes', steps: ['List everyone who can block a change: chambers, committees, courts, a President', 'Each one adds a price to passing anything', 'Bills that pass are usually those every veto player can live with', 'Removing a veto player can work once, and changes the rules for everyone after'], links: ['rome'], skill: 'Coalitions',
      lesson: 'One tribune could stop your bill. That is a veto player, a term from the political scientist George Tsebelis.' },
    { id: 'fed', name: 'How the Federal Reserve sets interest rates', steps: ['The Federal Open Market Committee meets eight times a year', 'It sets a target range for the federal funds rate', 'It steers rates with what it pays banks on reserves and related tools', 'It explains the decision so markets can plan'], links: ['song', 'meiji'], skill: 'Economics',
      lesson: 'Green Sprouts loans were a state trying to set the price of credit for farmers.' }
  ];

  const AUDIENCES = [
    { id: 'inca-council', name: 'Inca provincial council', era: 'tawantinsuyu', minutes: 3 },
    { id: 'qin-office', name: 'Qin county office', era: 'qin', minutes: 3 },
    { id: 'athens', name: 'Athenian citizens in debt crisis', era: 'athens', minutes: 3, who: 'Farmers in debt, their creditors and citizens watching both.',
      cares: ['Freedom from bondage', 'The gods and the city', 'Land and its boundaries', 'Fairness between rich and poor'],
      valuesRe: /\b(free\w*|justice|just|fair\w*|citizen\w*|land|city|polis|share)\b/g, valuesLabel: 'Speaks to freedom, fairness and the city', costRe: /\b(debt\w*|creditor\w*|loss|cost|give up|burden)\b/g, costLabel: 'Faces what creditors lose',
      authorityRe: /\b(gods?|athena|zeus|ancestor\w*|law\w*|draco)\b/g, authorityLabel: 'Grounds authority in the gods and the law', stakesRe: /\b(slave\w*|bondage|tyrant\w*|civil war|strife|hunger)\b/g },
    { id: 'rome', name: 'Roman tribal assembly', era: 'rome', minutes: 3, who: 'Roman citizens voting by tribe, many of them farmers who lost their land.',
      cares: ['Land for citizen farmers', 'The ancestors’ customs', 'Soldiers who need land to serve', 'Not giving the Senate a reason to block you'],
      valuesRe: /\b(land|farm\w*|citizen\w*|soldier\w*|famil\w*|res publica|republic)\b/g, valuesLabel: 'Speaks to land, citizens and soldiers', costRe: /\b(senat\w*|cost|compensat\w*|owners?|estates?)\b/g, costLabel: 'Faces what large owners lose',
      authorityRe: /\b(ancestor\w*|law\w*|gods?|rome|mos maiorum|custom\w*)\b/g, authorityLabel: 'Grounds authority in law and custom', stakesRe: /\b(army|legion\w*|poor|enemies|war|landless)\b/g },
    { id: 'council', name: 'City council public comment', era: 'now', minutes: 3, who: 'Elected council members and the residents in the room.',
      cares: ['A specific, doable ask', 'Cost and who pays', 'Residents affected', 'Evidence, not only feelings', 'Staying within three minutes'],
      valuesRe: /\b(resident\w*|neighbo\w*|famil\w*|safety|community|data|evidence)\b/g, valuesLabel: 'Speaks to residents and evidence', costRe: /\b(cost\w*|budget|fund\w*|tax\w*|dollars?|\$)\b/g, costLabel: 'Faces the cost and who pays',
      authorityRe: /\b(council|ordinance|code|charter|policy|plan)\b/g, authorityLabel: 'Ties the ask to the council’s own rules', stakesRe: /\b(risk|injur\w*|delay|deadline|harm|accident\w*)\b/g },
    { id: 'board', name: 'School board meeting', era: 'now', minutes: 3, who: 'Elected board members, the superintendent and parents.',
      cares: ['Students first', 'What it costs the district', 'What the data says', 'Teachers’ workload', 'A clear ask they can vote on'],
      valuesRe: /\b(student\w*|learn\w*|teacher\w*|famil\w*|data|evidence)\b/g, valuesLabel: 'Speaks to students, teachers and evidence', costRe: /\b(cost\w*|budget|fund\w*|time|workload)\b/g, costLabel: 'Faces the cost and workload',
      authorityRe: /\b(board|policy|district|state|standard\w*)\b/g, authorityLabel: 'Ties the ask to board policy', stakesRe: /\b(fall behind|risk|safety|graduat\w*|drop\w*)\b/g }
  ];

  const AXES = [
    { id: 'who', lo: 'Local', hi: 'Central', q: 'Who should decide?' },
    { id: 'goods', lo: 'Markets', hi: 'Redistribution', q: 'How should goods move?' },
    { id: 'rules', lo: 'Trusted judgment', hi: 'Fixed written rules', q: 'How should rules work?' },
    { id: 'order', lo: 'Persuasion and consent', hi: 'Force and fear', q: 'How should order be kept?' },
    { id: 'pace', lo: 'Gradually', hi: 'All at once', q: 'How fast should things change?' }
  ];
  const ARCHETYPES = [
    { id: 'inca', name: 'Inca reciprocity state', v: [75, 90, 45, 50, 40], note: 'Labor tax, storehouses and feasts, with local lords kept in place.' },
    { id: 'legalism', name: 'Qin Legalism', v: [95, 65, 100, 95, 90], note: 'Shang Yang and Han Feizi: clear laws, rewards and punishments for all.' },
    { id: 'confucian', name: 'Confucian rule by virtue', v: [60, 55, 15, 20, 20], note: 'Cultivated officials, ritual and example over punishment.' },
    { id: 'athens', name: 'Athenian democracy', v: [15, 35, 65, 25, 50], note: 'Citizens decide in assembly and serve by lot.' },
    { id: 'rome', name: 'Roman republic', v: [45, 30, 70, 55, 30], note: 'Mixed government of magistrates, Senate and assemblies.' },
    { id: 'venice', name: 'Venetian merchant republic', v: [55, 15, 80, 50, 10], note: 'Councils, checks on the Doge, trade first.' },
    { id: 'ostrom', name: 'Ostrom commons', v: [10, 50, 70, 20, 20], note: 'Users make and enforce their own rules for shared resources.' },
    { id: 'liberal', name: 'Classical liberalism', v: [30, 10, 85, 25, 40], note: 'Markets, rights and the rule of law.' },
    { id: 'socdem', name: 'Social democracy', v: [55, 75, 75, 20, 30], note: 'Markets with strong public services and bargaining.' },
    { id: 'soviet', name: 'Soviet planning', v: [100, 100, 60, 90, 95], note: 'The state owns and plans production.' },
    { id: 'devstate', name: 'Developmental state', v: [85, 45, 80, 55, 90], note: 'Meiji Japan and later East Asia: the state steers rapid industrial growth.' }
  ];

  const LAB = [
    { id: 'pox', name: 'Protect people from smallpox', idea: 'You know vaccines prevent smallpox.',
      pre: [['missing', 'Cowpox for a vaccine', 'Jenner’s vaccine came from cowpox. There were no cattle in the Americas before Europeans brought them.', 'known'],
            ['partial', 'Variolation', 'Deliberate infection with material from a mild smallpox case. It needs smallpox to be present, which by the 1520s it is.', 'known'],
            ['have', 'Road stations and runners', 'Tambos and relay runners could carry orders and enforce quarantine.', 'known'],
            ['partial', 'Trust', 'Infecting healthy people on purpose is frightening, and early deaths would be blamed on you.', 'invented']],
      paths: [
        { id: 'decree', label: 'Royal decree: variolate the court and the army', pace: 90, years: 1, adoption: 70, risk: 'high', result: 'Fast coverage of the people who matter most to the state. A few deaths among nobles turn the court against you.' },
        { id: 'count', label: 'Volunteers first, deaths counted on khipu and shown to the council', pace: 30, years: 2, adoption: 55, risk: 'medium', result: 'Slower, but the count does the persuading. This is how Boston and London compared death rates in the 1720s.' },
        { id: 'quarantine', label: 'Quarantine only: close the northern roads', pace: 60, years: 0.5, adoption: 80, risk: 'medium', result: 'Easy to order, hard to hold. Traders and armies leak through, and the disease arrives later rather than never.' }],
      fact: 'Variolation killed about 1 to 2 percent of those inoculated, against roughly 30 percent of those who caught smallpox naturally, by the usual estimates.' },
    { id: 'wheel', name: 'Wheeled carts on the royal road', idea: 'You know wheels move heavy loads.',
      pre: [['missing', 'Draft animals', 'Llamas carry light packs and do not pull carts.', 'known'],
            ['partial', 'Roads that suit wheels', 'Royal roads climb with stairways and steep grades.', 'known'],
            ['have', 'Wood and carpentry', 'Builders and timber exist in the valleys.', 'known'],
            ['have', 'People to push', 'Mitʼa labor can push loads short distances.', 'known']],
      paths: [
        { id: 'carts', label: 'Carts for the flat valley stretches', pace: 70, years: 3, adoption: 25, risk: 'medium', result: 'Useful in a few valleys, useless on the stairs. Few people pull a cart uphill.' },
        { id: 'barrow', label: 'Wheelbarrows for building sites', pace: 40, years: 1, adoption: 65, risk: 'low', result: 'One wheel, pushed by a worker, moves stone on construction sites. Small, real gains.' },
        { id: 'skip', label: 'Skip wheels: add road stations and organize llama caravans', pace: 20, years: 2, adoption: 75, risk: 'low', result: 'Improves what already works. Not modern, but feasible.' }],
      fact: 'Wheeled toys are known from Mesoamerica, but no Andean society used wheels for transport before the Spanish.' },
    { id: 'water', name: 'Boil water at road stations', idea: 'You know germs spread disease.',
      pre: [['have', 'Pots and fire', 'Pottery and cooking fires are everywhere.', 'known'],
            ['partial', 'Fuel', 'Wood is scarce at altitude. People burn llama dung and dry grass.', 'known'],
            ['partial', 'Belief', 'Illness is explained through huacas and spirits, not germs.', 'debated'],
            ['have', 'Records', 'Khipus can count deaths at each station.', 'known']],
      paths: [
        { id: 'decree', label: 'Order it by decree', pace: 85, years: 0.5, adoption: 35, risk: 'medium', result: 'Obeyed when inspectors visit, ignored when they leave.' },
        { id: 'ritual', label: 'Frame boiling as an offering to the huacas', pace: 40, years: 1, adoption: 60, risk: 'low', result: 'Fits what people already do. You trade some truth for adoption.' },
        { id: 'trial', label: 'Half the stations boil, half do not, and the khipus compare deaths', pace: 25, years: 2, adoption: 50, risk: 'low', result: 'Slow, but you learn whether it works here, and the numbers persuade the council.' }],
      fact: 'James Lind compared treatments for scurvy among sailors in 1747, an early controlled comparison.' },
    { id: 'writing', name: 'A written script for Quechua', idea: 'You know an alphabet.',
      pre: [['partial', 'Writing surfaces', 'No paper, but cloth, boards and gourds can carry marks.', 'known'],
            ['have', 'Record experts', 'Khipukamayoq already train for years in records.', 'known'],
            ['partial', 'Elite support', 'Khipu keepers lose their monopoly on records.', 'invented'],
            ['partial', 'What khipus already record', 'Whether khipus recorded language as well as numbers is debated.', 'debated']],
      paths: [
        { id: 'court', label: 'A script for the court in Cusco only', pace: 60, years: 3, adoption: 20, risk: 'low', result: 'A tool for a few, controlled by the center.' },
        { id: 'normal', label: 'A teacher school: each province sends people who return to teach', pace: 40, years: 6, adoption: 45, risk: 'medium', result: 'The model of the 1795 École normale. Slow, then it compounds.' },
        { id: 'khipu', label: 'Add sound signs to khipu cords', pace: 30, years: 4, adoption: 35, risk: 'medium', result: 'Builds on what keepers know, so they become allies rather than losers.' }],
      fact: 'The 1795 École normale asked each district to send citizens to learn the art of teaching and then open schools at home.' },
    { id: 'iron', name: 'Iron tools', idea: 'You know iron beats bronze.',
      pre: [['partial', 'Furnaces', 'Wind furnaces called huayrachinas smelted silver and copper. Iron needs hotter, longer smelting and forging skill.', 'known'],
            ['have', 'Metalworkers', 'Andean smiths worked copper, tin bronze, silver and gold.', 'known'],
            ['partial', 'Ore', 'Iron ore exists, but nobody yet knows how to work it.', 'known'],
            ['missing', 'Bellows tradition', 'Smiths used blowpipes and wind, not bellows.', 'known']],
      paths: [
        { id: 'bloomery', label: 'Build a bloomery with bellows', pace: 70, years: 5, adoption: 20, risk: 'high', result: 'Years of failed smelts before useful iron. High payoff if it works.' },
        { id: 'bronze', label: 'Improve tin bronze tools instead', pace: 30, years: 1, adoption: 70, risk: 'low', result: 'Better alloys and casting spread fast through existing workshops.' },
        { id: 'both', label: 'Bronze now, a small iron workshop on the side', pace: 45, years: 4, adoption: 45, risk: 'medium', result: 'A hedge: steady gains while a few smiths experiment.' }],
      fact: 'Tin bronze spread widely under the Inca, and Andean metallurgists used wind-driven furnaces.' },
    { id: 'books', name: 'Cross-checked accounts', idea: 'You know modern auditing.',
      pre: [['have', 'Decimal records', 'Khipus record numbers in a decimal system.', 'known'],
            ['have', 'Sums that roll up', 'Puruchuco khipus show sums carried between levels of officials.', 'known'],
            ['have', 'Duplicate records', 'Matching duplicate khipus exist.', 'known'],
            ['partial', 'Independent checkers', 'Inspectors exist, but how independent they were is debated.', 'debated']],
      paths: [
        { id: 'match', label: 'Two keepers, matched every season', pace: 50, years: 1, adoption: 80, risk: 'low', result: 'Builds on existing practice. Try it in the Storehouse case.' },
        { id: 'random', label: 'Random recounts by outside inspectors', pace: 60, years: 1, adoption: 65, risk: 'medium', result: 'Strong deterrence, some resentment of outsiders.' },
        { id: 'trust', label: 'Trust the kurakas to report', pace: 10, years: 0, adoption: 90, risk: 'high', result: 'Cheap and popular. The numbers drift toward what helps the reporter.' }],
      fact: 'Seven of 21 Puruchuco khipus show sums compiled across levels of officials (Urton and Brezine, 2005).' }
  ];


  const TEMPLATE = {
    people: [
      { name: 'The overseer', role: 'Keeper of the stores', hint: 'A duty or debt that makes taking from the stores tempting' },
      { name: 'The record keeper', role: 'Keeps the only written or knotted record', hint: 'A favor they need, which a bribe could buy' },
      { name: 'The local leader', role: 'Speaks for the households', hint: 'Why underreporting households would help their people' },
      { name: 'The households', role: 'Farm, deliver and expect help in return', hint: 'What they owe and what they expect back' }],
    seasons: ['First season', 'Second season', 'Third season', 'Fourth season'],
    clauses: {
      measure: { label: 'How goods are counted', opts: { baskets: 'Count loads as they arrive', standard: 'Check each load against a sealed standard measure', rows: 'Count full storerooms' } },
      records: { label: 'Who keeps the record', opts: { single: 'One record, kept by the record keeper', dual: 'Two records kept apart and matched each season', triple: 'Two records, also checked against the household count' } },
      enforcer: { label: 'Who inspects', opts: { kuraka: 'The local leader', governor: 'Inspectors from your own office', outsiders: 'Inspectors sent from elsewhere' } },
      freq: { label: 'When inspections happen', opts: { none: 'Only the count at year end', annual: 'Once a year, at harvest', surprise: 'Twice a year, without warning', seasonal: 'Every season, on a fixed day' } },
      penalty: { label: 'What happens to a shortfall', opts: { graduated: 'Warning, then repayment, then removal', collective: "The official's family or group repays double", death: 'The harshest penalty the era allows' } },
      allowance: { label: 'Exceptions written into the law', opts: { none: 'No exceptions', feast: 'A fixed share of 300 for local duties, paid openly', spoilage: 'Up to 2% a season written off as spoilage' } } }
  };

  const TEMPLATE_CO = {
    blocs: [['A broad group that gains most', 'Voters'], ['A second group, less sure', 'Voters'], ['Those who lose most', 'Voters with influence'], ['People affected but without a vote', 'No vote'], ['Council members open to change', 'Council minority'], ['Council members against it', 'Council majority']],
    rounds: ['Public meetings', 'Voting day', 'Funding', 'End of term'],
  };
  const GOALS = ['Law drafting', 'Persuasion', 'Judgment', 'Economics', 'Institution design', 'Coalitions', 'History', 'Debate'];
  const COLORS = ['#5a4632', '#a9471c', '#2e6b5e', '#2f5d7c', '#6b4a1e', '#36405a', '#7a2e1f', '#1d1a18'];
  return { ERAS, TRADITIONS, PROCESSES, AUDIENCES, AXES, ARCHETYPES, LAB, TEMPLATE, TEMPLATE_CO, GOALS, COLORS };
})();
if (typeof module !== 'undefined') module.exports = DATA;
