async function main() {
  try {
    console.log("Fetching live artworks from artmasons.com...");
    const res = await fetch('https://artmasons.com/api/public/artworks');
    const data = await res.json();
    const artworks = data.artworks || [];
    
    const skus = [];
    artworks.forEach(a => {
      if (a.sku) skus.push(a.sku);
    });

    const prefixes = {};
    const unparsed = [];

    skus.forEach(sku => {
      const match = sku.match(/^(AM-[A-Z]+)-(\d+)$/);
      if (match) {
        const prefix = match[1];
        const num = parseInt(match[2], 10);
        if (!prefixes[prefix]) prefixes[prefix] = [];
        prefixes[prefix].push(num);
      } else {
        unparsed.push(sku);
      }
    });

    console.log(`Total Artworks: ${artworks.length}`);
    console.log(`Artworks with a SKU: ${skus.length}`);
    console.log("\n=== Live SKU Summary ===");
    for (const [prefix, nums] of Object.entries(prefixes)) {
      nums.sort((a, b) => a - b);
      const max = nums[nums.length - 1];
      console.log(`Prefix: ${prefix}`);
      console.log(`  Highest Number: ${max}`);
      console.log(`  Next Available: ${prefix}-${String(max + 1).padStart(3, '0')}`);
      console.log(`  Total in this prefix: ${nums.length}`);
    }

    if (unparsed.length > 0) {
      console.log("\n=== Unparsed/Irregular SKUs ===");
      console.log([...new Set(unparsed)].join(', '));
    }
  } catch (error) {
    console.error("Error fetching live SKUs:", error);
  }
}

main();
