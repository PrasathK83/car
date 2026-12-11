const fs = require('fs');
let code = fs.readFileSync(process.argv[2], 'utf8');

function swap(find, replace) {
  if (!code.includes(find)) throw new Error('Not found: ' + find);
  code = code.replace(find, () => replace);
}

// 1. Driver eye height
swap('seat:[-.30,.98,-.18]', 'seat:[-.30,1.04,-.18]');

// 2. Clear windshield, visible from inside
swap('const glassDome = createCanopyShell(-0.88, 0.97, mats.glass, 1.0, 0.0, false);',
`const windshieldMat = mats.glass.clone();
        windshieldMat.opacity = 0.24;
        windshieldMat.side = THREE.DoubleSide;
        windshieldMat.depthWrite = false;
        const glassDome = createCanopyShell(-0.88, 0.97, windshieldMat, 1.0, 0.0, false);
        glassDome.castShadow = false;`);

// 3. Cabin floor and front wall to hide the road
swap('g.add(interior);',
`const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.03, 2.0), mats.darkInterior);
        cabinFloor.position.set(0, 0.13, 0);
        interior.add(cabinFloor);

        const footWall = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.55, 0.03), mats.darkInterior);
        footWall.position.set(0, 0.42, 0.95);
        interior.add(footWall);

        g.add(interior);`);

fs.writeFileSync('ferrari-fixed.js', code);
console.log('Done: ferrari-fixed.js');