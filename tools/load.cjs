// Node에서 페이지와 같은 코드를 불러옵니다.
const path = require('path'), fs = require('fs'), root = path.join(__dirname, '..');
for (const f of ['game/core.js', 'game/part.js', 'game/dungeon.js', 'game/maps.js', 'src/play.js', 'src/lines.js', 'src/show.js', 'src/chat.js', 'src/voice.js', 'src/report.js']) if (fs.existsSync(path.join(root, f))) require(path.join(root, f));
module.exports = globalThis.TD;
