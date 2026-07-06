const https = require('https');

const topics = [
  { id: 8, query: 'Solenoid' },
  { id: 9, query: 'Electrical_impedance' },
  { id: 11, query: 'RLC_circuit' }
];

let done = 0;
topics.forEach(function(t) {
  const url = 'https://en.wikipedia.org/api/rest_v1/page/summary/' + t.query;
  https.get(url, { headers: { 'User-Agent': 'FisicaBlog/1.0' } }, function(res) {
    let data = '';
    res.on('data', function(c) { data += c; });
    res.on('end', function() {
      try {
        const j = JSON.parse(data);
        const img = j.thumbnail ? j.thumbnail.source : 'NO IMAGE';
        console.log('Post ' + t.id + ': ' + img);
      } catch(e) {
        console.log('Post ' + t.id + ': PARSE ERROR - ' + data.substring(0, 200));
      }
      done++;
      if (done === topics.length) process.exit();
    });
  });
});
