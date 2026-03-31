const fs = require('fs');
const path = require('path');

const files = [
  'data/artworks.ts',
  'data/artworksNZ.ts',
  'data/famousAndTop100.ts'
];

const updates = [
  { names: ["Still Life With Apples", "Dance Opera", "Horse's Head", "Impression Sunrise", "Open Window Collioure", "Crouching Woman (Jacqueline)", "Self Portrait", "Portrait Of Emma Dobigny", "Portrait Of Emma Dobiguy"], price: 2441 },
  { names: ["Self Portrait With Bandaged Ear", "Self Portrait With Bandaged Ear And Pipe"], price: 2515 },
  { names: ["St Paul"], price: 10200 },
  { names: ["Las Meninas"], price: 13410 },
  { names: ["Mistress And Maid"], price: 10059 },
  { names: ["Still Life With A Plate Of Cherries"], price: 3346 },
  { names: ["Dancer In Green"], price: 3456 },
  { names: ["The Milkmaid (The Kitchen Maid)"], price: 8217 },
  { names: ["After The Bath Woman Drying Her Neck"], price: 2951 }
];

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

files.forEach(fileName => {
  const filePath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(filePath)) return;

  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  updates.forEach(u => {
    u.names.forEach(name => {
      const escapedName = escapeRegExp(name).replace(/\\s\+/g, '\\s+');
      
      // Match name/title and then the price/basePrice fields within reasonably close proximity
      // Using a regex that can skip multiple lines of properties but stays within the same object
      const regex = new RegExp(`((?:name|title):\\s*["'][^"']*?${escapedName}[^"']*?["'][\\s\\S]*?(?:price|basePrice):\\s*)\\d+`, 'gi');

      content = content.replace(regex, (match, p1) => {
        changed = true;
        console.log(`Updating ${name} to ${u.price} in ${fileName}`);
        return `${p1}${u.price}`;
      });
      
      // Also update any options with the same price or if it's the first option
      // This is more complex, so we'll target the primary price fields first.
    });
  });

  if (changed) {
    fs.writeFileSync(filePath, content);
  }
});

console.log("Bulk update complete.");
