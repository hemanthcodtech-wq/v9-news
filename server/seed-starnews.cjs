const mysql = require('mysql2/promise');
require('dotenv').config();

const INITIAL_CATEGORIES = [
  { id: 'latest', name: "తాజా వార్తలు", path: "/category/latest" },
  { id: 'movies', name: "సినిమా", path: "/category/movies" },
  { id: 'business', name: "బిజినెస్", path: "/category/business" },
  { id: 'sports', name: "క్రీడలు", path: "/category/sports" },
  { id: 'india', name: "జాతీయం", path: "/category/india" },
  { id: 'world', name: "అంతర్జాతీయం", path: "/category/world" },
  { id: 'women', name: "వసుంధర", path: "/category/women" },
  { id: 'ap', name: "ఆంధ్రప్రదేశ్", path: "/category/andhra-pradesh" },
  { id: 'telangana', name: "తెలంగాణ", path: "/category/telangana" },
  { id: 'editorial', name: "సంపాదకీయం", path: "/category/editorial" },
  { id: 'epaper', name: "ఈ-పేపర్", path: "/epaper" },
  { id: 'lifestyle', name: "లైఫ్ స్టైల్", path: "/category/lifestyle" },
  { id: 'sunday', name: "సండే మ్యాగజైన్", path: "/category/sunday-magazine" },
  { id: 'politics', name: "రాజకీయాలు", path: "/category/politics" },
  { id: 'crime', name: "క్రైమ్", path: "/category/crime" }
];

const MOCK_ARTICLES = [
  {
    title: "ఇండియన్‌ ఫస్ట్‌ మోటోక్రాస్‌ ఫిల్మ్.. ‘బైకర్‌’ విశేషాలివీ",
    category: "movies",
    image: "https://picsum.photos/seed/movie1/800/500",
    excerpt: "సినిమా రంగంలో సరికొత్త ప్రయోగం. మోటోక్రాస్ నేపథ్యంలో వస్తున్న తొలి భారతీయ చిత్రం 'బైకర్' విశేషాలు మీకోసం...",
    content: "సినిమా రంగంలో సరికొత్త ప్రయోగం. మోటోక్రాస్ నేపథ్యంలో వస్తున్న తొలి భారతీయ చిత్రం 'బైకర్' విశేషాలు మీకోసం. ఈ చిత్రం షూటింగ్ ప్రస్తుతం శరవేగంగా జరుగుతోంది. దర్శకుడు ఈ సినిమాను అద్భుతంగా తీర్చిదిద్దుతున్నారు. యాక్షన్ సన్నివేశాలు సినిమాకు ప్రధాన ఆకర్షణగా నిలవనున్నాయి. నటీనటులు తమ పాత్రల్లో ఒదిగిపోయారు. త్వరలోనే ఈ సినిమా ప్రేక్షకుల ముందుకు రానుంది.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  },
  {
    title: "ఆంథ్రోపిక్‌ సోర్స్‌ కోడ్‌ లీక్‌.. స్పందించిన కంపెనీ",
    category: "business",
    image: "https://picsum.photos/seed/biz1/800/500",
    excerpt: "టెక్ ప్రపంచంలో సంచలనం. ప్రముఖ ఏఐ కంపెనీ ఆంథ్రోపిక్ సోర్స్ కోడ్ లీక్ అవ్వడంపై యాజమాన్యం వివరణ ఇచ్చింది.",
    content: "టెక్ ప్రపంచంలో సంచలనం. ప్రముఖ ఏఐ కంపెనీ ఆంథ్రోపిక్ సోర్స్ కోడ్ లీక్ అవ్వడంపై యాజమాన్యం వివరణ ఇచ్చింది. భద్రతా లోపాల కారణంగా ఈ లీక్ జరిగినట్లు ప్రాథమిక విచారణలో తేలింది. కంపెనీ వెంటనే స్పందించి తగిన చర్యలు తీసుకుంది. వినియోగదారుల డేటా సురక్షితంగా ఉందని హామీ ఇచ్చింది.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  },
  {
    title: "తెలంగాణలో కొత్త సాగునీటి ప్రాజెక్టులకు శ్రీకారం",
    category: "telangana",
    image: "https://picsum.photos/seed/tg1/800/500",
    excerpt: "వ్యవసాయ రంగాన్ని బలోపేతం చేసేందుకు ప్రభుత్వం కీలక నిర్ణయం తీసుకుంది. కొత్త సాగునీటి ప్రాజెక్టుల నిర్మాణానికి నిధులు మంజూరు చేసింది.",
    content: "తెలంగాణ ప్రభుత్వం వ్యవసాయ రంగానికి పెద్దపీట వేస్తోంది. రాష్ట్రవ్యాప్తంగా సాగునీటి సౌకర్యాలను మెరుగుపరచడానికి కొత్త ప్రాజెక్టులను చేపట్టాలని నిర్ణయించింది. దీనివల్ల లక్షలాది ఎకరాలకు సాగునీరు అందుతుంది. రైతుల ఆదాయం పెరుగుతుందని ప్రభుత్వం ఆశిస్తోంది.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  },
  {
    title: "అమరావతి నిర్మాణ పనులపై సీఎం సమీక్ష",
    category: "ap",
    image: "https://picsum.photos/seed/ap1/800/500",
    excerpt: "రాష్ట్ర రాజధాని అమరావతి నిర్మాణ పనులపై ముఖ్యమంత్రి కీలక సమీక్ష నిర్వహించారు. అద్భుతమైన నగరంగా తీర్చిదిద్దుతామని హామీ ఇచ్చారు.",
    content: "ఆంధ్రప్రదేశ్ ముఖ్యమంత్రి అమరావతి నిర్మాణ పనుల పురోగతిని సమీక్షించారు. రాజధాని నగరాన్ని ప్రపంచస్థాయి ప్రమాణాలతో నిర్మించాలని అధికారులను ఆదేశించారు. మౌలిక సదుపాయాల కల్పనకు ప్రాధాన్యత ఇవ్వాలని సూచించారు.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  },
  {
    title: "ఐపీఎల్ 2026: నేడు ముంబై vs చెన్నై",
    category: "sports",
    image: "https://picsum.photos/seed/sports1/800/500",
    excerpt: "క్రికెట్ అభిమానుల ఎదురుచూపులకు తెరపడింది. ఐపీఎల్ 2026 లో నేడు దైత్యుల పోరు జరగనుంది. ముంబై ఇండియన్స్, చెన్నై సూపర్ కింగ్స్ తలపడనున్నాయి.",
    content: "ఐపీఎల్ 2026 సీజన్‌లో అత్యంత ఉత్కంఠభరితమైన మ్యాచ్ జరగనుంది. చిరకాల ప్రత్యర్థులు ముంబై ఇండియన్స్, చెన్నై సూపర్ కింగ్స్ ఇవాళ మైదానంలో పోటీ పడబోతున్నాయి. ఇరు జట్లు గెలుపే లక్ష్యంగా సిద్ధమయ్యాయి.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  },
  {
    title: "రిలయన్స్ సరికొత్త రికార్డు.. లాభాల్లో దూకుడు",
    category: "business",
    image: "https://picsum.photos/seed/biz2/800/500",
    excerpt: "రిలయన్స్ ఇండస్ట్రీస్ తాజా త్రైమాసికంలో భారీ లాభాలను నమోదు చేసింది. టెలికాం, రిటైల్ రంగాలు కంపెనీ వృద్ధికి దోహదపడ్డాయి.",
    content: "భారతీయ కార్పొరేట్ దిగ్గజం రిలయన్స్ ఇండస్ట్రీస్ తన ఆర్థిక ఫలితాలను ప్రకటించింది. కంపెనీ నికర లాభం గణనీయంగా పెరిగింది. జియో సేవలు, రిటైల్ విభాగాలు అద్భుతమైన ప్రదర్శన కనబరిచాయి.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  },
  {
    title: "హైదరాబాద్‌లో భారీ వర్షం.. అప్రమత్తమైన జీహెచ్‌ఎంసీ",
    category: "telangana",
    image: "https://picsum.photos/seed/rain/800/500",
    excerpt: "నగరంలో అకస్మాత్తుగా కురిసిన భారీ వర్షంతో లోతట్టు ప్రాంతాలు జలమయమయ్యాయి. సహాయక చర్యల కోసం జీహెచ్‌ఎంసీ సిబ్బంది రంగంలోకి దిగారు.",
    content: "భాగ్యనగరంలో వాతావరణం అకస్మాత్తుగా మారిపోయింది. భారీ వర్షం వల్ల రహదారులు వాగులను తలపిస్తున్నాయి. వాహనదారులు తీవ్ర ఇబ్బందులు ఎదుర్కొంటున్నారు. అత్యవసరమైతే తప్ప బయటకు రావొద్దని అధికారులు సూచించారు.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  },
  {
    title: "దేశవ్యాప్తంగా పెరుగుతున్న ఎండలు.. తగిన జాగ్రత్తలు ఇవే",
    category: "india",
    image: "https://picsum.photos/seed/heat/800/500",
    excerpt: "భారతదేశంలో వేసవి తీవ్రత పెరుగుతోంది. వడదెబ్బ తగలకుండా ప్రజలు తీసుకోవాల్సిన జాగ్రత్తలపై ఆరోగ్య నిపుణుల సలహాలు.",
    content: "వేసవి ఎండలు మండిపోతున్నాయి. ఉష్ణోగ్రతలు సాధారణం కంటే ఎక్కువగా నమోదవుతున్నాయి. ఎక్కువగా నీరు తాగడం, వదులైన దుస్తులు ధరించడం వంటి జాగ్రత్తలు తీసుకోవడం వల్ల ఆరోగ్యాన్ని కాపాడుకోవచ్చు.",
    status: 'approved',
    author_id: 'admin1',
    author_name: 'Super Admin'
  }
];

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  console.log('Seeding categories...');
  for (const cat of INITIAL_CATEGORIES) {
    await connection.query(
      'INSERT IGNORE INTO categories (id, name, path) VALUES (?, ?, ?)',
      [cat.id, cat.name, cat.path]
    );
  }

  console.log('Seeding articles...');
  for (const art of MOCK_ARTICLES) {
    await connection.query(
      'INSERT IGNORE INTO articles (title, category_id, image, excerpt, content, status, author_id, author_name, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [art.title, art.category, art.image, art.excerpt, art.content, art.status, art.author_id, art.author_name]
    );
  }

  // Set first few articles as 'latest' for the homepage view
  await connection.query('UPDATE articles SET category_id = "latest" WHERE category_id = "india" LIMIT 2');

  await connection.end();
  console.log('Seeding completed.');
}

seed().catch(console.error);
