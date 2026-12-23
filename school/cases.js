// Case specs. Numbers are invented to teach mechanisms; facts carry Known / Debated / Unknown / Invented tags.
const CASES = (() => {
  const opt = (label, short, o) => Object.assign({ label, short }, o);
  const INCA = {
    id: 'inca', era: 'tawantinsuyu', title: 'The Storehouse Law', place: 'Chinchaysuyu, Tawantinsuyu', year: 'about 1526',
    unit: 'loads', seed: 1526, target: 9000, start: 11000, harvest: 4000, rot: 0.012, baseTrust: 55, color: '#a3162e',
    role: 'provincial governor sent from Cusco',
    lede: 'Cusco orders your province to keep 9,000 loads of food in its qollqa through the rains. Food is leaking. Write the law that stops it, persuade the council, then live with what your officials do with your words.',
    situation: 'You are the governor Cusco sent to a highland province in Chinchaysuyu. Its qollqa hold 11,000 loads of chuño, maize and quinoa. The harvest will add about 4,000. An army column, a frost and a sickness rumored in the north will take about 5,000 over the year. That leaves a thin margin above the 9,000 Cusco wants, and last year the stores came up short with nobody able to say where the food went.',
    seasons: [
      { id: 'harvest', name: 'Harvest', month: 'May', ration: 400, extra: 0, need: 1.3, event: 'The harvest comes in. Each ayllu owes its share of loads to the qollqa.' },
      { id: 'dry', name: 'Dry season', month: 'August', ration: 400, extra: 1500, need: 0.9, event: 'An army column marches north on the royal road and draws 1,500 loads.' },
      { id: 'planting', name: 'Planting', month: 'October', ration: 400, extra: 800, need: 1.1, event: 'Frost kills the upland potatoes. 800 loads go out to feed the upland ayllus.' },
      { id: 'rains', name: 'Rains', month: 'January', ration: 400, extra: 600, need: 1.0, event: 'Travelers bring word of a sickness in the north. 600 loads go to the road stations.' }
    ],
    people: [
      { key: 'overseer', name: 'Rimachi', role: 'Storehouse overseer', note: 'His ayllu hosts the harvest feast this year. A host who cannot pour enough chicha loses standing for a generation.' },
      { key: 'keeper', name: 'Waman', role: 'Khipukamayoq, keeper of the khipu', note: 'He knots every load in and out. His son wants a post in Cusco, and posts are won with gifts.' },
      { key: 'lord', name: 'Pumachawa', role: 'Kuraka of the upper ayllus', note: 'Every household on the census owes mitʼa labor. Fewer households on the cords means lighter work for his people.' },
      { key: 'people', name: 'The ayllus', role: 'Kin groups who farm and deliver', note: 'They owe loads at harvest and expect rations, feasts and help in bad years in return.' }
    ],
    predictWho: { overseer: 'Overseer Rimachi', lord: 'Kuraka Pumachawa', people: 'The delivering ayllus', nobody: 'Nobody' },
    fog: [
      ['known', 'Khipu archives held sums that roll up from lower to higher officials. Seven of 21 khipus found at Puruchuco show this (Urton and Brezine, 2005).'],
      ['known', 'Duplicate khipus with matching accounts exist, and Garcilaso wrote that several keepers recorded the same figures (Urton, 2005).'],
      ['known', 'Qollqa were built in rows on windy slopes to keep food cool. In the highlands most held root crops like chuño (Morris, Huánuco Pampa).'],
      ['debated', 'How harsh punishments really were. The chroniclers wrote after the conquest, some to make the Inca look orderly and some to make them look cruel.'],
      ['unknown', 'The actual rules a governor gave a province. Orders lived in khipus and memory, and most khipus can be read only as numbers.'],
      ['invented', 'This province, its three officials and the numbers in this case.']
    ],
    clauses: {
      measure: { label: 'How loads are counted', opts: {
        baskets: opt('Count loads as they arrive', 'Count loads', { cost: 0, M: 0.7, shrink: 0.12 }),
        standard: opt('Check each load against a sealed standard basket', 'Standard basket', { cost: 40, M: 1, shrink: 0 }),
        rows: opt('Count filled qollqa by the row', 'Count rows', { cost: 10, M: 0.5, shrink: 0.06 }) } },
      records: { label: 'Who keeps the khipu', opts: {
        single: opt('One khipu, kept by the khipukamayoq', 'One khipu', { cost: 0, R: 0.45, census: 0 }),
        dual: opt('Two khipus kept apart and matched each season', 'Two khipus', { cost: 30, R: 0.8, census: 0 }),
        triple: opt('Two khipus, also matched against the census khipu', 'Khipus plus census', { cost: 50, R: 0.9, census: 0.7 }) } },
      enforcer: { label: 'Who inspects', opts: {
        kuraka: opt('The local kuraka', 'Kuraka inspects', { cost: 10, E: 0.4, L: 3, census: 0, local: true }),
        governor: opt('Inspectors from your own household', 'Your inspectors', { cost: 40, E: 0.75, L: 0, census: 0.25 }),
        outsiders: opt('Rotating inspectors from another province', 'Outside inspectors', { cost: 70, E: 0.9, L: -4, census: 0.5 }) } },
      freq: { label: 'When inspections happen', opts: {
        none: opt('Only the count at year end', 'Year end count', { cost: 0, I: 0.08 }),
        annual: opt('Once a year, at harvest', 'Yearly', { cost: 30, I: 0.3 }),
        surprise: opt('Twice a year, without warning', 'Surprise', { cost: 50, I: 0.5 }),
        seasonal: opt('Every season, on a fixed day', 'Every season', { cost: 120, I: 0.4 }) } },
      penalty: { label: 'What happens to a shortfall', opts: {
        graduated: opt('Warning, then repayment, then removal', 'Graduated', { P: 4, L: 2, Ef: 1, repay: 1, push: 0, kind: 'graduated', lordHit: -1 }),
        collective: opt("The official's ayllu repays double", 'Ayllu repays double', { P: 6, L: -6, Ef: 1, repay: 2, push: 0.6, kind: 'collective', lordHit: -3 }),
        death: opt("Death for theft from the Inca's qollqa", 'Death', { P: 12, L: -10, Ef: 0.6, repay: 0, push: 0, hideRot: true, kind: 'harsh', lordHit: -8 }) } },
      allowance: { label: 'Exceptions written into the law', opts: {
        none: opt('No exceptions', 'No exceptions', { L: 0, need: 1 }),
        feast: opt('A fixed feast share of 300 loads, released openly', 'Feast share', { L: 6, need: 0.35, loads: 300 }),
        spoilage: opt('Up to 2% a season written off as spoilage', 'Spoilage 2%', { L: 1, need: 1, pad: 0.02 }) } }
    },
    roleRe: /inspect|kuraka|khipukamayoq|keeper|overseer|governor|official/,
    allowanceWordRe: /\bfeast/, allowanceMiss: 'You talk about feasts, but your law gives no feast share.',
    audience: { id: 'inca-council', name: 'The provincial council', minWords: 60, maxWords: 350,
      who: 'The kurakas of the province, the khipukamayoq and the storehouse overseers.',
      cares: ['Their ayllus already carry heavy mitʼa labor', 'Reciprocity, ayni, is how they judge fairness', 'Feasts are duties, not luxuries', 'They honor the Sapa Inca and the huacas', 'None of them wants to be shamed in front of the others'],
      valuesRe: /\b(ayni|reciproc\w*|feast\w*|chicha|ayllu\w*|share|together|give back)\b/g, valuesLabel: 'Speaks to reciprocity, feasts and the ayllu',
      costRe: /\b(labor|labour|mit.?a|work|burden|hands|workers)\b/g, costLabel: 'Faces the labor cost of the law',
      authorityRe: /\b(inca|sapa|cusco|cuzco|ancestor\w*|huaca\w*|inti|sun)\b/g, authorityLabel: 'Grounds authority in what they already honor',
      stakesRe: /\b(frost|sickness|hunger|army|reserve|famine|empty)\b/g },
    rainsAsk: { title: 'The kurakas ask you to open the qollqa', text: 'Word of the sickness has spread. The kurakas ask for 300 loads so families can store food before it arrives.',
      give: 'The ayllus see the qollqa as partly theirs. Costs 300 loads now.', lend: 'Repaid after a good harvest. Cieza says the Inca lent from storehouses in bad years. Costs 300 loads now.', refuse: "Every load stays for Cusco's target." },
    text: {
      amend: 'Your amendment is read out. Changing the law mid year costs some trust.',
      give: 'You give 300 loads to the ayllus against the sickness.', lend: 'You lend 300 loads, to be repaid after a good harvest.',
      refuse: 'You refuse to open the qollqa. The ayllus start hoarding.',
      allowancePaid: 'The feast share of 300 loads goes out openly, recorded on the khipu.',
      harvestNote: n => `The khipu records ${n} loads delivered.`,
      censusFound: n => `The census khipu does not match. Kuraka Pumachawa underreported households. His ayllus deliver the missing ${n} loads.`,
      skimFound: (amt, back, kind, warned) => `Inspectors count the qollqa and find ${amt} loads missing in Overseer Rimachi's rows.` + (kind === 'harsh' ? ' He is executed. The other officials go quiet.' : kind === 'collective' ? ` His ayllu repays ${back}.` : warned ? ' He repays and is removed.' : ' He is warned and repays.'),
      rumor: { census: 'A road runner says the upper ayllus sent fewer workers than last year.', goodhart: 'A porter jokes that this year’s loads are easy to carry.', skim: 'Someone saw loads carried out of the qollqa at night.', raid: 'Guards report footprints around the lower qollqa after a moonless night.' }
    },
    exploits: {
      goodhart: { name: 'Light loads', actor: 'The delivering ayllus', clause: 'measure', how: 'You counted loads, so loads got smaller. The count stayed right and the food did not.', idea: "Goodhart's law: when a count becomes the target, people change what they put in the count.", now: 'Any target set on a count, such as calls per hour or units shipped.' },
      census: { name: 'Missing households', actor: 'Kuraka Pumachawa', clause: 'records', how: 'He reported fewer households so his people owed less mitʼa labor. The harvest looked small, not stolen.', idea: 'Self reported numbers drift toward what helps the reporter unless a third record checks them.', now: 'Underreported payroll or income that no employer or bank reports for you.' },
      skim: { name: 'Feast skimming', actor: 'Overseer Rimachi', clause: 'freq', how: 'His ayllu had feast obligations to meet. The qollqa was the nearest food.', idea: 'People cheat when the gain beats the chance of being caught times the penalty (Becker 1968).', now: 'Inventory shrinkage, where most loss comes from insiders.' },
      collusion: { name: 'The quiet khipu', actor: 'Khipukamayoq Waman', clause: 'records', how: 'One person kept the only record, so one bribe made the record match the theft.', idea: 'Segregation of duties: the person who handles goods should not also keep the only record.', now: 'Why the person who handles cash should not also keep the books.' },
      cover: { name: 'Kin covering kin', actor: 'Kuraka Pumachawa', clause: 'enforcer', how: 'The inspector and the overseer answer to the same ayllu. He looked away.', idea: 'A monitor with a stake in the outcome is a weak monitor.', now: 'Self regulation and regulatory capture.' },
      timing: { name: 'Between inspections', actor: 'Overseer Rimachi', clause: 'freq', how: 'Inspections came on a fixed day, so loads left on the other days.', idea: 'Predictable checks get gamed. Unpredictable ones deter more per inspection.', now: 'Unannounced inspections and random audit selection.' },
      padding: { name: 'Spoilage padding', actor: 'Overseer Rimachi', clause: 'allowance', how: 'The 2% spoilage allowance became the theft budget. Your records were perfect and the food was gone.', idea: 'An allowance with no check becomes the floor, not the ceiling.', now: 'Expense limits that everyone spends to the cap.' },
      raids: { name: 'Night raids', actor: 'Hungry households', clause: 'rains', how: 'You kept the qollqa shut while a sickness was coming. Families took what they thought they were owed.', idea: 'A store people believe is theirs gets taken when it is refused in a crisis.', now: 'Hoarding and looting when relief is withheld during a shortage.' },
      hiddenrot: { name: 'Hidden rot', actor: 'Every official', clause: 'penalty', how: 'With death on the line, nobody reported honest losses. The khipu drifted away from the qollqa.', idea: 'Harsh penalties stop people from reporting mistakes, so the record stops matching reality.', now: 'No blame error reporting in aviation and hospitals.' }
    },
    history: [
      ['known', 'Officials took khipu accounts to Cusco to be checked, and Cieza says the figures had to come out right. He does not say what happened when they did not.'],
      ['known', "Puruchuco's khipus show the same sums kept at more than one level, so a lower record could be checked against a higher one. That is a cross-check like your two-khipu clause."],
      ['known', 'Cieza writes that storehouses were opened as loans in bad years and repaid in good ones.'],
      ['debated', "Whether Cusco's inspectors were feared auditors or rare visitors. The chronicles say both, depending on who wrote them and why."],
      ['unknown', 'How often storehouses actually leaked. No record of a provincial shortfall survives in a form we can read.']
    ],
    sources: [
      ['Urton and Brezine, khipu accounting at Puruchuco (2005)', 'https://www.eurekalert.org/news-releases/525379'],
      ['Urton, duplicate khipu accounts (2005)', 'https://www.cambridge.org/core/journals/latin-american-antiquity/article/khipu-archives-duplicate-accounts-and-identity-labels-in-the-inka-knotted-string-records/019D70304BF1E88E4CE6F2EBBAAD597E'],
      ['Cieza de León, Chronicles of the Incas (about 1550)', 'https://sourcebooks.web.fordham.edu/mod/1540cieza.asp'],
      ['Qullqa storehouses', 'https://en.wikipedia.org/wiki/Qullqa']
    ],
    record: 'khipu', recordLabel: 'Khipu', store: 'qollqa'
  };

  const QIN = {
    id: 'qin', era: 'qin', title: 'The Granary Statutes', place: 'a county on the Han River, Qin empire', year: 'about 220 BCE',
    unit: 'loads', seed: 220, target: 9000, start: 10900, harvest: 4300, rot: 0.01, baseTrust: 50, color: '#1d1a18',
    role: 'county magistrate appointed by the throne',
    lede: 'The commandery orders your county granary to hold 9,000 loads of millet through the year. The registers balance and the granary does not. Write the statute, persuade your officials, then see what they do with your words.',
    situation: "You are magistrate of a county on the Han River, a year after Qin unified the warring states. The granary holds 10,900 loads of millet. The harvest will add about 4,300. A labor gang building the emperor's road, locusts and a shipment to the northern frontier will take about 5,000. The commandery wants 9,000 kept back, and last year's count came up short while every register balanced.",
    seasons: [
      { id: 'harvest', name: 'Harvest', month: 'autumn', ration: 400, extra: 0, need: 1.2, event: 'The millet harvest comes in. Each household owes its tax grain to the county granary.' },
      { id: 'winter', name: 'Winter', month: 'winter', ration: 400, extra: 1700, need: 1.1, event: "A labor gang building the emperor's road camps in the county and draws 1,700 loads." },
      { id: 'spring', name: 'Spring', month: 'spring', ration: 400, extra: 700, need: 1.0, event: 'Locusts strip the young crop in two townships. 700 loads go out as relief.' },
      { id: 'summer', name: 'Summer', month: 'summer', ration: 400, extra: 500, need: 1.0, event: 'The commandery orders 500 loads shipped to the northern frontier.' }
    ],
    people: [
      { key: 'overseer', name: 'Ji', role: 'Granary overseer', note: 'His household owes the county for a state ox that died in his care. Qin makes officials repay what is lost on their watch.' },
      { key: 'keeper', name: 'Bao', role: 'Scribe, keeper of the granary registers', note: 'He writes every load on wooden strips. He wants a transfer to the commandery seat, and transfers go to men with friends.' },
      { key: 'lord', name: 'Gou', role: 'Village head', note: 'Every household on the register owes tax grain and labor service. Fewer households on the register means lighter service for his village.' },
      { key: 'people', name: 'The households', role: 'Farm families grouped in fives', note: 'They owe tax grain and labor, and answer for each other under the law of mutual responsibility.' }
    ],
    predictWho: { overseer: 'Overseer Ji', lord: 'Village head Gou', people: 'The delivering households', nobody: 'Nobody' },
    fog: [
      ['known', 'The Shuihudi slips, buried about 217 BCE and found in 1975, preserve Qin statutes, including the Statutes on Granaries.'],
      ['known', 'The Statutes on Checking set penalties for errors in official accounts, with fines paid in armor or shields once errors passed set thresholds.'],
      ['known', 'Qin standardized weights and measures across the empire in 221 BCE, and households were registered and grouped for mutual responsibility since Shang Yang’s reforms.'],
      ['debated', 'How closely local officials followed the statutes. Later administrative documents from Liye suggest real practice often differed from the rules.'],
      ['invented', 'This county, its three officials and the numbers in this case.']
    ],
    clauses: {
      measure: { label: 'How grain is counted', opts: {
        baskets: opt('Count sacks as they arrive', 'Count sacks', { cost: 0, M: 0.7, shrink: 0.12 }),
        standard: opt('Measure grain with the standard dou and hu vessels', 'Standard vessels', { cost: 40, M: 1, shrink: 0 }),
        rows: opt('Count sealed granary rooms', 'Count rooms', { cost: 10, M: 0.5, shrink: 0.06 }) } },
      records: { label: 'Who keeps the registers', opts: {
        single: opt('One register, kept by the granary scribe', 'One register', { cost: 0, R: 0.45, census: 0 }),
        dual: opt('Two registers, granary and county office, checked each season', 'Two registers', { cost: 30, R: 0.8, census: 0 }),
        triple: opt('Registers also checked against the household registers', 'Registers plus households', { cost: 50, R: 0.9, census: 0.75 }) } },
      enforcer: { label: 'Who inspects', opts: {
        kuraka: opt('The village head', 'Village head inspects', { cost: 10, E: 0.4, L: 2, census: 0, local: true }),
        governor: opt('Clerks from your county office', 'County clerks', { cost: 40, E: 0.75, L: 0, census: 0.25 }),
        outsiders: opt('Inspectors sent by the commandery', 'Commandery inspectors', { cost: 70, E: 0.9, L: -2, census: 0.5 }) } },
      freq: { label: 'When inspections happen', opts: {
        none: opt('Only the count at year end', 'Year end count', { cost: 0, I: 0.08 }),
        annual: opt('Once a year, at harvest', 'Yearly', { cost: 30, I: 0.3 }),
        surprise: opt('Twice a year, without warning', 'Surprise', { cost: 50, I: 0.5 }),
        seasonal: opt('Every season, on a fixed day', 'Every season', { cost: 120, I: 0.4 }) } },
      penalty: { label: 'What happens to a shortfall', opts: {
        graduated: opt('Fines in armor and shields that rise with the shortfall', 'Armor and shield fines', { P: 4, L: 0, Ef: 1, repay: 1, push: 0, kind: 'graduated', lordHit: -1 }),
        collective: opt("The official's five-family group shares the liability", 'Group liability', { P: 7, L: -2, Ef: 1, repay: 2, push: 0.3, kind: 'collective', lordHit: -2 }),
        death: opt('Mutilation and hard labor on the walls', 'Mutilation and labor', { P: 12, L: -4, Ef: 0.75, repay: 0, push: 0, hideRot: true, kind: 'harsh', lordHit: -4 }) } },
      allowance: { label: 'Exceptions written into the statute', opts: {
        none: opt('No exceptions', 'No exceptions', { L: 0, need: 1 }),
        feast: opt("Raise the granary officials' grain salary by 300 loads, paid openly", 'Higher salaries', { L: 2, need: 0.35, loads: 300 }),
        spoilage: opt('Up to 2% a season written off for rats and spoilage', 'Rat and spoilage 2%', { L: 1, need: 1, pad: 0.02 }) } }
    },
    roleRe: /inspect|scribe|overseer|village head|magistrate|official|clerk|commandery/,
    allowanceWordRe: /\b(salary|salaries|pay)\b/, allowanceMiss: 'You promise better pay, but your statute raises no salaries.',
    audience: { id: 'qin-office', name: 'The county office', minWords: 60, maxWords: 350,
      who: 'The granary officials, scribes and village heads of the county.',
      cares: ['Statutes are obeyed to the letter, and officials are liable for errors', 'Merit ranks and rewards are earned by service', 'Labor service already takes men from the fields', 'The new emperor’s standards apply everywhere', 'Households answer for each other in groups of five'],
      valuesRe: /\b(statute\w*|law\w*|merit|rank\w*|reward\w*|standard\w*|register\w*|record\w*|order)\b/g, valuesLabel: 'Speaks to statutes, merit and reward',
      costRe: /\b(labor|labour|service|corv\w*|work|burden|hands|men)\b/g, costLabel: 'Faces the labor cost of the statute',
      authorityRe: /\b(emperor|throne|qin|commandery|heaven)\b/g, authorityLabel: 'Grounds authority in the emperor and the commandery',
      stakesRe: /\b(locust\w*|frontier|famine|road|army|reserve|hunger|empty)\b/g },
    rainsAsk: { title: 'The village heads ask you to open the granary', text: 'Locusts and the road gang have left families short before the summer harvest. The village heads ask for 300 loads.',
      give: 'Relief as a gift from the county. Costs 300 loads now.', lend: 'A seed loan repaid after harvest. Costs 300 loads now.', refuse: "Every load stays for the commandery's count." },
    text: {
      amend: 'Your amended statute is posted. Changing the law mid year costs some trust.',
      give: 'You give 300 loads as relief.', lend: 'You lend 300 loads, to be repaid after harvest.',
      refuse: 'You keep the granary sealed. Households start hiding grain.',
      allowancePaid: 'The higher grain salaries of 300 loads are paid openly and entered in the register.',
      harvestNote: n => `The register records ${n} loads delivered.`,
      censusFound: n => `The household registers do not match. Village head Gou left households off. His village delivers the missing ${n} loads.`,
      skimFound: (amt, back, kind, warned) => `Inspectors measure the granary and find ${amt} loads missing in Overseer Ji's rooms.` + (kind === 'harsh' ? ' He is sentenced to mutilation and hard labor. The other officials go quiet.' : kind === 'collective' ? ` His group of five repays ${back}.` : warned ? ' He is fined again and dismissed.' : ' He is fined two suits of armor and repays.'),
      rumor: { census: 'A clerk notices the village sent fewer men to the road gang than its size suggests.', goodhart: 'Porters say this year’s sacks are easy to lift.', skim: 'A night watchman saw a cart leave the granary after dark.', raid: 'The granary gate was forced in the night.' }
    },
    exploits: {
      goodhart: { name: 'Light sacks', actor: 'The delivering households', clause: 'measure', how: 'You counted sacks, so sacks got lighter. The count stayed right and the grain did not.', idea: "Goodhart's law: when a count becomes the target, people change what they put in the count.", now: 'Any target set on a count, such as calls per hour or units shipped.' },
      census: { name: 'Missing households', actor: 'Village head Gou', clause: 'records', how: 'He left households off the register so his village owed less service. The harvest looked small, not stolen.', idea: 'Self reported numbers drift toward what helps the reporter unless a third record checks them.', now: 'Underreported payroll or income that no employer or bank reports for you.' },
      skim: { name: 'Repaying the ox', actor: 'Overseer Ji', clause: 'freq', how: 'His household owed the county for a dead ox. The granary was the nearest way to pay.', idea: 'People cheat when the gain beats the chance of being caught times the penalty (Becker 1968).', now: 'Inventory shrinkage, where most loss comes from insiders.' },
      collusion: { name: 'The quiet register', actor: 'Scribe Bao', clause: 'records', how: 'One scribe kept the only register, so one favor made the record match the theft.', idea: 'Segregation of duties: the person who handles goods should not also keep the only record.', now: 'Why the person who handles cash should not also keep the books.' },
      cover: { name: 'Neighbors covering neighbors', actor: 'Village head Gou', clause: 'enforcer', how: 'The inspector lives beside the overseer and needs his goodwill. He looked away.', idea: 'A monitor with a stake in the outcome is a weak monitor.', now: 'Self regulation and regulatory capture.' },
      timing: { name: 'Between inspections', actor: 'Overseer Ji', clause: 'freq', how: 'Inspections came on a fixed day, so grain left on the other days.', idea: 'Predictable checks get gamed. Unpredictable ones deter more per inspection.', now: 'Unannounced inspections and random audit selection.' },
      padding: { name: 'Rats on paper', actor: 'Overseer Ji', clause: 'allowance', how: 'The rat and spoilage allowance became the theft budget. The registers were perfect and the grain was gone.', idea: 'An allowance with no check becomes the floor, not the ceiling.', now: 'Expense limits that everyone spends to the cap.' },
      raids: { name: 'The forced gate', actor: 'Hungry households', clause: 'rains', how: 'You kept the granary sealed while families went short. Some took what they could.', idea: 'A store people believe is partly theirs gets taken when it is refused in a crisis.', now: 'Hoarding and looting when relief is withheld during a shortage.' },
      hiddenrot: { name: 'Hidden spoilage', actor: 'Every official', clause: 'penalty', how: 'With mutilation on the line, nobody reported spoiled grain. The register drifted away from the granary.', idea: 'Harsh penalties stop people from reporting mistakes, so the record stops matching reality.', now: 'No blame error reporting in aviation and hospitals.' }
    },
    history: [
      ['known', 'Qin statutes made officials personally liable for accounting errors, with fines in armor or shields above set thresholds. That is close to your graduated option.'],
      ['known', 'The Statutes on Granaries set rations by status, from officials to bondservants and children.'],
      ['known', 'Qin grouped households for mutual responsibility, so neighbors had reasons to report each other.'],
      ['debated', 'How often the harshest punishments were actually applied, and how far local practice drifted from the statutes.'],
      ['unknown', 'How much grain an ordinary county granary lost in a year.']
    ],
    sources: [
      ['Shuihudi Qin bamboo texts', 'https://en.wikipedia.org/wiki/Shuihudi_Qin_bamboo_texts'],
      ['Yates, State control of bureaucrats under the Qin', 'https://www.cambridge.org/core/journals/early-china/article/state-control-of-bureaucrats-under-the-qin-techniques-and-procedures/26F23940F6B99404572C42C18A98A46B']
    ],
    record: 'register', recordLabel: 'Register', store: 'granary'
  };

  const pf = (o) => o;
  const ROME = {
    id: 'rome', template: 'coalition', era: 'rome', title: 'The Land Bill', place: 'Rome', year: '133 BCE', unit: 'families', okWord: 'succeeded', badWord: 'fell short',
    seed: 133, target: 2400, baseSettle: 5200, baseOrder: 60, color: '#7a2e1f', alliesOut: 'citizens',
    role: 'tribune of the plebs',
    lede: 'Public land meant for small farmers has ended up in great estates. Pass a bill that settles 2,400 families this year without tearing the city apart.',
    situation: 'You are one of the ten tribunes of the plebs. Wars have filled Italy with public land, and over generations the rich have occupied far more of it than an old law allows, often working it with enslaved people. Veterans and poor citizens have no farms, and the army draws its soldiers from men who own property. The tribal assembly can pass your bill. The Senate controls the treasury, and any one of your nine fellow tribunes can veto a bill before it is read.',
    rounds: [
      { id: 'contio', name: 'Public meetings', event: 'You read your bill to crowds in the Forum. Senators and landholders listen, and so does every tribune.' },
      { id: 'vote', name: 'Voting day', event: 'The thirty-five tribes gather to vote, if the bill can be read at all.' },
      { id: 'purse', name: 'The purse', event: 'Surveyors, tools and seed cost money. The Senate controls the treasury.' },
      { id: 'election', name: 'Election season', event: 'Your year in office is ending, and your opponents promise to strangle the commission.' }
    ],
    blocs: [
      { key: 'rural', name: 'Landless farmers and veterans', role: 'Voters in the rural tribes', note: 'They want farms. Many have come into the city to vote.', weight: 0.38, senate: 0, base: 0.3, speech: 1 },
      { key: 'urban', name: 'The city poor', role: 'Voters in the urban tribes', note: 'Land is far away. They are moved by speeches and by who seems to be winning.', weight: 0.22, senate: 0, base: 0.02, speech: 1.2 },
      { key: 'owners', name: 'Wealthy holders of public land', role: 'Voters with many clients, some in the Senate', note: 'They have built villas, tombs and vineyards on land the state now wants back.', weight: 0.28, senate: 0.15, base: -0.45, speech: 0.2 },
      { key: 'allies', name: 'Italian allies', role: 'No vote in Rome, but they farm public land too', note: 'They fight in Rome’s armies and may lose land with nothing in return.', weight: 0, senate: 0, base: -0.2, speech: 0 },
      { key: 'moderates', name: 'Reform-minded senators', role: 'A minority in the Senate', note: 'They agree there is a problem and want it handled through the Senate.', weight: 0.06, senate: 0.35, base: 0.15, speech: 0.3 },
      { key: 'hard', name: 'Senate hardliners', role: 'The Senate majority', note: 'They see a tribune with a crowd behind him as a threat to the republic itself.', weight: 0.06, senate: 0.5, base: -0.5, speech: 0, dissemble: true }
    ],
    vetoer: { name: 'Marcus Octavius', role: 'A fellow tribune', note: 'He holds public land himself, and the hardliners are his friends.', base: -0.3 },
    clauses: {
      limit: { label: 'How much public land a family may keep', opts: {
        l500: opt('500 iugera, the old legal limit', '500 iugera', { pref: { rural: 0.25, urban: 0.05, owners: -0.25, allies: -0.15, moderates: 0.05, hard: -0.3 }, veto: 0, yield: 1 }),
        l1000: opt('500 iugera, plus 250 for each of up to two sons', '500 plus sons', { pref: { rural: 0.12, owners: -0.1, allies: -0.08, moderates: 0.15, hard: -0.15 }, veto: 0.2, yield: 0.75 }),
        l300: opt('300 iugera, tighter than the old law', '300 iugera', { pref: { rural: 0.35, urban: 0.05, owners: -0.45, allies: -0.25, moderates: -0.1, hard: -0.45 }, veto: -0.15, yield: 1.3 }) } },
      comp: { label: 'What holders get in return', opts: {
        none: opt('Nothing. The land was always the state’s', 'Nothing back', { pref: { rural: 0.05, owners: -0.15, hard: -0.1 }, veto: 0 }),
        title: opt('Secure private title to the land they keep', 'Secure title', { pref: { owners: 0.25, moderates: 0.15, hard: 0.1 }, veto: 0.35 }),
        cash: opt('Cash for their improvements, paid from the treasury', 'Cash for improvements', { pref: { owners: 0.3, moderates: 0.1, hard: 0.05 }, veto: 0.45, cost: 0.8 }) } },
      who: { label: 'Who receives the land', opts: {
        citizens: opt('Poor Roman citizens only', 'Citizens only', { pref: { rural: 0.1, urban: 0.1, allies: -0.25 } }),
        latins: opt('Citizens and Latin allies', 'Citizens and Latins', { pref: { rural: -0.05, urban: -0.1, allies: 0.1, moderates: 0.05 } }),
        italians: opt('Citizens and all Italian allies', 'All Italians', { pref: { rural: -0.15, urban: -0.2, allies: 0.35, moderates: -0.05, hard: -0.1 } }) } },
      commission: { label: 'Who carries it out', opts: {
        family: opt('Three commissioners elected by the tribes: you and your allies', 'You and your allies', { pref: { rural: 0.1, moderates: -0.1, hard: -0.25 }, veto: -0.15, eff: 1 }),
        elected: opt('Three commissioners elected by the tribes, none of them you', 'Elected, not you', { pref: { rural: 0.05, moderates: 0.05, hard: -0.05 }, eff: 0.9 }),
        senate: opt('Commissioners chosen by the Senate', 'Chosen by the Senate', { pref: { rural: -0.15, moderates: 0.15, hard: 0.15 }, veto: 0.15, eff: 0.45 }) } },
      plots: { label: 'Terms of the new plots', opts: {
        inalienable: opt('Plots that can never be sold, with a small rent', 'Cannot be sold', { pref: { rural: 0.05 }, take: 1 }),
        sellable: opt('Plots owned outright, free to sell', 'Free to sell', { pref: { rural: 0.1, owners: 0.1 }, take: 1, resale: 0.35 }),
        lease: opt('Plots leased from the state', 'Leased', { pref: { rural: -0.1, moderates: 0.05 }, take: 0.9 }) } },
      route: { label: 'How the bill reaches a vote', opts: {
        senate: opt('Ask the Senate’s advice first, as custom expects', 'Senate first', { pref: { rural: -0.05, moderates: 0.2, hard: 0.2 }, veto: 0.2, pace: 0.9 }),
        direct: opt('Straight to the tribal assembly', 'Straight to the tribes', { pref: { moderates: -0.05, hard: -0.15 } }),
        justitium: opt('Straight to the tribes, and suspend public business until they vote', 'Suspend business', { pref: { rural: 0.05, moderates: -0.15, hard: -0.25 }, veto: -0.1, order: -8 }) } }
    },
    decisions: [
      { at: 1, key: 'veto', when: 'vetoed', title: 'Your fellow tribune vetoes the reading', text: 'Marcus Octavius forbids the clerk to read the bill. A tribune’s veto cannot be overruled by a vote on the bill.', options: [
        ['negotiate', 'Negotiate', 'Change up to two clauses to win him or the Senate over. Your supporters lose a little patience.'],
        ['press', 'Keep pressing', 'Hold more meetings and wait for him to give way.'],
        ['depose', 'Ask the tribes to remove him', 'No tribune has ever been voted out of office. It may work, and it will not be forgotten.']] },
      { at: 2, key: 'funds', when: 'passed', title: 'The Senate holds the purse', text: 'The Senate grants your commission only a token allowance.', options: [
        ['accept', 'Work with what the Senate gives', 'Slow, but within custom.'],
        ['bequest', 'Use the bequest of King Attalus', 'The king of Pergamum has left his kingdom to Rome. Foreign affairs and money are the Senate’s business, by custom.'],
        ['allies', 'Ask the Latin colonies for help', 'Works only if your bill gives the allies something.']] },
      { at: 3, key: 'vote', when: 'passed', title: 'Stand again, or step down?', text: 'Without you in office, your enemies may starve the commission. A second year in a row as tribune is not illegal, but nobody does it.', options: [
        ['step', 'Step down', 'Trust the commission and the law to survive you.'],
        ['stand', 'Stand for a second year', 'Protect the law yourself. Your enemies will call it a grab for power.']] }
    ],
    predictWho: { vetoer: 'Marcus Octavius, a fellow tribune', senate: 'The Senate, through the treasury', commission: 'The commission itself', allies: 'The Italian allies', owners: 'Holders hiding their land', nobody: 'Nobody' },
    fog: [
      ['known', 'Tiberius Gracchus, tribune in 133 BCE, revived an old and ignored limit of 500 iugera on public land per holder.'],
      ['known', 'For about a century the Senate had used a friendly tribune’s veto to force bills back to it first.'],
      ['debated', 'Appian alone reports an extra 250 iugera per son. The size of the new plots, often given as about 30 iugera, is also debated.'],
      ['debated', 'Whether Italy’s countryside was really emptying. The census fell in the 130s, but archaeology does not clearly show rural decline.'],
      ['invented', 'The voting blocs, their weights, the target of 2,400 families and all numbers in this case.']
    ],
    roleRe: /commission|tribune|surveyor|magistrate|official|assembly|senate/,
    audience: { id: 'rome', name: 'The tribal assembly', minWords: 60, maxWords: 390, who: 'Roman citizens voting by tribe, many of them farmers and veterans without land.',
      cares: ['Land for citizen farmers', 'The ancestors’ customs', 'Soldiers who need land to serve', 'Not giving the Senate a reason to block you'],
      valuesRe: /\b(land|farm\w*|citizen\w*|soldier\w*|famil\w*|res publica|republic|veteran\w*)\b/g, valuesLabel: 'Speaks to land, citizens and soldiers', costRe: /\b(senat\w*|cost|compensat\w*|owners?|estates?|title)\b/g, costLabel: 'Faces what large owners lose',
      authorityRe: /\b(ancestor\w*|law\w*|gods?|rome|mos maiorum|custom\w*|licinian)\b/g, authorityLabel: 'Grounds authority in law and custom', stakesRe: /\b(army|legion\w*|poor|enemies|war|landless|slaves?)\b/g },
    text: {
      vetoAnnounced: 'Marcus Octavius announces he will veto the reading. The hardliners have reached him.',
      noVeto: 'No tribune moves to veto. The bill will be read.',
      vetoHolds: 'The veto holds. The bill cannot be read.',
      vetoLifted: 'Under weeks of public pressure, Octavius gives way. The bill will be read.',
      negotiate: n => `You amend ${n} clause${n === 1 ? '' : 's'} and bring the bill back.`,
      deposed: n => `${n} of 35 tribes vote to remove Octavius from office. The bill goes ahead. Rome has never seen this before.`,
      deposeFails: n => `Only ${n} of 35 tribes vote to remove him. The veto stands.`,
      passed: n => `The bill passes, ${n} tribes of 35 in favor.`,
      failed: n => `The bill fails. Only ${n} tribes of 35 vote for it.`,
      bequest: 'You ask the tribes to spend the bequest of Attalus. The money flows, and the Senate calls it theft of its role.',
      alliesFund: ok => ok ? 'Latin colonies send surveyors and seed, because their people share in the land.' : 'The Latin colonies send almost nothing. Your bill gives their people no land.',
      accept: n => `You work with the Senate’s allowance, about ${n}% of what the commission needs.`,
      surveyed: n => `The commission surveys, reclaims and assigns land for about ${n.toLocaleString('en-US')} families.`,
      noLaw: 'With no law, there is nothing to fund.',
      riot: 'The election meeting turns into a riot. Senators and their followers attack. You are killed with many of your supporters. The commission goes on without you.',
      reelected: 'You are re-elected. Your enemies call it tyranny, but the commission is safe for another year.',
      harassed: 'You step down. Your enemies cut the commission’s allowance and challenge its every decision.',
      stepped: 'You step down, and the commission carries on.',
      yearEnds: 'Your year in office ends with nothing to show for it.',
      rumor: { allies: 'Allied towns complain that Romans will take land they have farmed for generations and give them nothing.', opp: 'Senators meet at night in private houses.', evasion: 'Holders are registering land under the names of sons, freedmen and clients.', capture: 'The Senate’s commissioners have not left the city yet.' }
    },
    exploits: {
      veto: { name: 'The veto', actor: 'Marcus Octavius', clause: 'route', how: 'One tribune could stop the reading of any bill. The Senate only needed one friend among ten.', idea: 'Veto players: every actor who can block a change raises the price of passing it (Tsebelis).', now: 'The Senate filibuster, a governor’s veto, a committee chair who never schedules a hearing.' },
      starve: { name: 'The purse', actor: 'The Senate', clause: 'comp', how: 'You won the vote, but the Senate controlled the treasury and paid out a token sum.', idea: 'Passing a law and paying for it are separate battles.', now: 'Congress’s power of the purse, and laws left unfunded.' },
      capture: { name: 'Slow commissioners', actor: 'The commission', clause: 'commission', how: 'The commissioners were chosen by the people who opposed the law. They took their time.', idea: 'Whoever carries out a law decides how much of it really happens.', now: 'Agencies led by opponents of their own mission.' },
      evasion: { name: 'Paper owners', actor: 'Wealthy holders', clause: 'limit', how: 'Your words left gaps, so holders split their land among relatives and clients on paper.', idea: 'A limit without precise terms invites avoidance.', now: 'Splitting assets to stay under a legal threshold.' },
      allies: { name: 'Allied anger', actor: 'The Italian allies', clause: 'who', how: 'Allies who farmed public land stood to lose it and gain nothing.', idea: 'People who pay a reform’s costs without a share in it will fight it, even without a vote.', now: 'Reforms that skip the people they affect most.' },
      norm: { name: 'Broken customs', actor: 'You', clause: 'route', how: 'You won by doing something no tribune had done before. Your enemies learned they could break custom too.', idea: 'Breaking an unwritten rule can win today and arm your opponents tomorrow.', now: 'Constitutional hardball between parties.' },
      resale: { name: 'Buying back', actor: 'Wealthy holders', clause: 'plots', how: 'Plots that could be sold were bought back by the rich within years.', idea: 'Protecting a benefit from resale can matter as much as granting it.', now: 'Housing grants and land titles sold off soon after.' },
      violence: { name: 'The riot', actor: 'Senate hardliners', clause: 'route', how: 'Hostility and broken customs met at an election. Politics turned into killing.', idea: 'When opponents believe the rules no longer protect them, they stop following them.', now: 'Political violence after norms erode.' }
    },
    history: [
      ['known', 'Octavius vetoed the bill, and Tiberius had the tribes vote him out of office, something no tribune had done before.'],
      ['known', 'Tiberius proposed using the bequest of Attalus III of Pergamum to fund the land commission.'],
      ['known', 'He sought a second year as tribune and was killed with many supporters in a riot led by senators.'],
      ['known', 'The land commission survived him and kept assigning land. In 129 BCE its power to judge disputed claims was removed after Italian complaints.'],
      ['debated', 'The census rose by about 80,000 citizens over the next few years. Some historians credit the land assignments, others the way the census was taken.']
    ],
    sources: [
      ['Tiberius Gracchus', 'https://en.wikipedia.org/wiki/Tiberius_Gracchus'],
      ['World History Encyclopedia, the Gracchi', 'https://www.worldhistory.org/Gracchi_Brothers/'],
      ['Abbott, the Gracchan reforms', 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/secondary/FRAAHR/12*.html']
    ],
    record: 'tally', recordLabel: 'Tribes for', store: 'commission'
  };
  ROME.people = [...ROME.blocs.map(b => ({ key: b.key, name: b.name, role: b.role, note: b.note })), { key: 'vetoer', ...ROME.vetoer }];
  return { inca: INCA, qin: QIN, rome: ROME };
})();
if (typeof module !== 'undefined') module.exports = CASES;
