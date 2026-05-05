import { getAllArtworks } from '../app/lib/firebasePublic';

async function main() {
  try {
    const artworks = await getAllArtworks();
    const skus: string[] = [];
    
    artworks.forEach((a) => {
      if (a.sku) skus.push(a.sku);
    });

    const prefixes: Record<string, number[]> = {};
    const unparsed: string[] = [];

    skus.forEach((sku) => {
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

    console.log("=== SKU Summary ===");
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
      console.log(unparsed.join(', '));
    }
  } catch (error) {
    console.error("Error fetching SKUs:", error);
  }
}

main();
