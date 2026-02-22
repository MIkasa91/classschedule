const https = require('https');
const fs = require('fs');
const url = 'https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=exp%3A%2F%2F127.0.0.1%3A8083';
const file = fs.createWriteStream('qrcode.png');
https.get(url, (res) => { res.pipe(file); file.on('finish', () => console.log('Done: qrcode.png')); });
