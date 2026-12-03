const mysql = require('mysql2/promise');
require('dotenv').config();

const articles = [
  { 
    title: 'బంగాళాఖాతంలో అల్పపీడనం.. కోస్తా తీరానికి హెచ్చరిక', 
    excerpt: 'వచ్చే 24 గంటల్లో భారీ వర్షాలు కురిసే అవకాశం ఉందని వాతావరణ శాఖ తెలిపింది.',
    content: '<p>తీర ప్రాంత ప్రజలు అప్రమత్తంగా ఉండాలని ప్రభుత్వం సూచించింది.</p>',
    image: 'https://picsum.photos/seed/n7/800/600', 
    category: 'andhra'
  },
  { 
    title: 'తెలంగాణలో కొత్త ఐటీ పాలసీ విడుదల', 
    excerpt: 'లక్ష ఉద్యోగాలే లక్ష్యంగా ప్రభుత్వం కొత్త విధివిధానాలను ప్రకటించింది.',
    content: '<p>ఐటీ రంగం అభివృద్ధికి ఈ పాలసీ దోహదపడుతుందని మంత్రి తెలిపారు.</p>',
    image: 'https://picsum.photos/seed/n8/800/600', 
    category: 'telangana'
  },
  { 
    title: 'బిజినెస్ అప్‌డేట్: స్టాక్ మార్కెట్లో లాభాల పంట', 
    excerpt: 'నిఫ్టీ మరియు సెన్సెక్స్ రికార్డు స్థాయిలకు చేరుకున్నాయి.',
    content: '<p>పెట్టుబడిదారుల సంపద భారీగా పెరిగింది.</p>',
    image: 'https://picsum.photos/seed/n9/800/600', 
    category: 'business'
  }
];

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  for (const art of articles) {
    await connection.query(
      'INSERT IGNORE INTO articles (title, excerpt, content, image, category_id, status, author_id, author_name, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [art.title, art.excerpt, art.content, art.image, art.category, 'approved', 'admin1', 'Super Admin']
    );
  }

  await connection.end();
  console.log('More articles seeded');
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
