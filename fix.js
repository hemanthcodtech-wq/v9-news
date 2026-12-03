const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
let lines = code.split(/\r?\n/);
lines.splice(5514, 23, '            <ImageUpload value={image} onChange={setImage} label=\x22Featured Image\x22 />');
fs.writeFileSync('src/App.tsx', lines.join('\n'));
