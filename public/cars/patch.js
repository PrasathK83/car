const fs = require('fs');
const file = process.argv[2];
let code = fs.readFileSync(file, 'utf8');

function swap(find, replace) {
  if (!find.test(code)) throw new Error('Not found: ' + find);
  code = code.replace(find, replace);
}

// 1. Driver eye height
swap(/seat:\[-\.36,1\.0,-\.2\]/, 'seat:[-.36,1.08,-.2]');

// 2. Clearer windshield
swap(/opacity: 0\.54,/, 'opacity: 0.24,');

// 3. Floor, footwell wall and underbody
swap(/function buildWheels\(group\) \{/, m => m); // check it exists
swap(/\}(\s*)function buildWheels\(group\) \{/, (m, gap) => `
      const addPanel = (w, h, d, y, z) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.satinDark);
        p.position.set(0, y, z);
        group.add(p);
      };
      addPanel(1.86, 0.03, 1.66, 0.17, 0.15);  // cabin floor
      addPanel(1.84, 0.60, 0.03, 0.47, 0.96);  // footwell wall
      addPanel(1.18, 0.02, 4.0, 0.16, -0.05);  // underbody
    }${gap}function buildWheels(group) {`);

fs.writeFileSync('lambo-fixed.js', code);
console.log('Done: lambo-fixed.js');