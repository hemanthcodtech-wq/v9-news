const mysql = require('mysql2/promise');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

const tsDistricts = [
    { id: 'ts-adilabad', name: 'ఆదిలాబాద్' },
    { id: 'ts-bhadradri', name: 'భద్రాద్రి కొత్తగూడెం' },
    { id: 'ts-hyderabad', name: 'హైదరాబాద్' },
    { id: 'ts-jagtial', name: 'జగిత్యాల' },
    { id: 'ts-jangaon', name: 'జనగామ' },
    { id: 'ts-bhupalpally', name: 'జయశంకర్ భూపాలపల్లి' },
    { id: 'ts-gadwal', name: 'జోగులాంబ గద్వాల' },
    { id: 'ts-kamareddy', name: 'కామారెడ్డి' },
    { id: 'ts-karimnagar', name: 'కరీంనగర్' },
    { id: 'ts-khammam', name: 'ఖమ్మం' },
    { id: 'ts-asifabad', name: 'కుమురం భీమ్ ఆసిఫాబాద్' },
    { id: 'ts-mahabubabad', name: 'మహబూబాబాద్' },
    { id: 'ts-mahabubnagar', name: 'మహబూబ్ నగర్' },
    { id: 'ts-mancherial', name: 'మంచిర్యాల' },
    { id: 'ts-medak', name: 'మెదక్' },
    { id: 'ts-medchal', name: 'మేడ్చల్ మల్కాజ్ గిరి' },
    { id: 'ts-mulugu', name: 'ములుగు' },
    { id: 'ts-nagarkurnool', name: 'నాగర్ కర్నూల్' },
    { id: 'ts-nalgonda', name: 'నల్గొండ' },
    { id: 'ts-narayanpet', name: 'నారాయణ్ పేట్' },
    { id: 'ts-nirmal', name: 'నిర్మల్' },
    { id: 'ts-nizamabad', name: 'నిజామాబాద్' },
    { id: 'ts-peddapalli', name: 'పెద్దపల్లి' },
    { id: 'ts-sircilla', name: 'రాజన్న సిరిసిల్ల' },
    { id: 'ts-rangareddy', name: 'రంగారెడ్డి' },
    { id: 'ts-sangareddy', name: 'సంగారెడ్డి' },
    { id: 'ts-siddipet', name: 'సిద్దిపేట' },
    { id: 'ts-suryapet', name: 'సూర్యాపేట' },
    { id: 'ts-vikarabad', name: 'వికారాబాద్' },
    { id: 'ts-wanaparthy', name: 'వనపర్తి' },
    { id: 'ts-warangal', name: 'వరంగల్' },
    { id: 'ts-hanumakonda', name: 'హన్మకొండ' },
    { id: 'ts-bhuvanagiri', name: 'యాదాద్రి భువనగిరి' }
];

const apDistricts = [
    { id: 'ap-vijayawada', name: 'విజయవాడ' },
    { id: 'ap-anantapur', name: 'అనంతపురం' },
    { id: 'ap-chittoor', name: 'చిత్తూరు' },
    { id: 'ap-east-godavari', name: 'తూర్పు గోదావరి' },
    { id: 'ap-guntur', name: 'గుంటూరు' },
    { id: 'ap-krishna', name: 'కృష్ణా' },
    { id: 'ap-kurnool', name: 'కర్నూలు' },
    { id: 'ap-prakasam', name: 'ప్రకాశం' },
    { id: 'ap-srikakulam', name: 'శ్రీకాకుళం' },
    { id: 'ap-nellore', name: 'శ్రీ పొట్టి శ్రీరాములు నెల్లూరు' },
    { id: 'ap-visakhapatnam', name: 'విశాఖపట్నం' },
    { id: 'ap-vizianagaram', name: 'విజయనగరం' },
    { id: 'ap-west-godavari', name: 'పశ్చిమ గోదావరి' },
    { id: 'ap-kadapa', name: 'వైఎస్ఆర్ కడప' },
    { id: 'ap-manyam', name: 'పార్వతీపురం మన్యం' },
    { id: 'ap-asr', name: 'అల్లూరి సీతారామరాజు' },
    { id: 'ap-anakapalli', name: 'అనకాపల్లి' },
    { id: 'ap-kakinada', name: 'కాకినాడ' },
    { id: 'ap-konaseema', name: 'కోనసీమ' },
    { id: 'ap-eluru', name: 'ఏలూరు' },
    { id: 'ap-ntr', name: 'ఎన్టీఆర్' },
    { id: 'ap-bapatla', name: 'బాపట్ల' },
    { id: 'ap-palnadu', name: 'పల్నాడు' },
    { id: 'ap-nandyal', name: 'నంద్యాల' },
    { id: 'ap-sathya-sai', name: 'శ్రీ సత్యసాయి' },
    { id: 'ap-annamayya', name: 'అన్నమయ్య' },
    { id: 'ap-tirupati', name: 'తిరుపతి' }
];

async function seed() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
  });

  console.log('Seeding districts...');

  try {
    // Add Telangana Districts
    for (const d of tsDistricts) {
      await pool.query(
        'INSERT IGNORE INTO categories (id, name, path, parent_id) VALUES (?, ?, ?, ?)',
        [d.id, d.name, `/category/${d.id}`, 'telangana']
      );
    }
    console.log('Added Telangana districts');

    // Add AP Districts
    for (const d of apDistricts) {
      await pool.query(
        'INSERT IGNORE INTO categories (id, name, path, parent_id) VALUES (?, ?, ?, ?)',
        [d.id, d.name, `/category/${d.id}`, 'andhra']
      );
    }
    console.log('Added Andhra Pradesh districts');

  } catch (err) {
    console.error('Error seeding districts:', err);
  } finally {
    await pool.end();
  }
}

seed();
