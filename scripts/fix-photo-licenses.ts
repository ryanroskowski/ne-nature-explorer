/**
 * Corrects the stored license of photos whose owners reserved all rights.
 * Changes only the license code and, where it isn't in English, the credit line.
 *
 *   npx tsx scripts/fix-photo-licenses.ts           report only
 *   npx tsx scripts/fix-photo-licenses.ts --write   save the changes
 */
import fs from "fs/promises";
import path from "path";
import type { SpeciesPhoto } from "../lib/types";
import { photoLicense, reservedCreditInEnglish } from "./lib/photo-license";

const SPECIES_DIR = path.join(process.cwd(), "data", "species");

async function main() {
  const write = process.argv.includes("--write");
  const files = (await fs.readdir(SPECIES_DIR)).filter((f) => f.endsWith(".json"));
  const counts = { files: 0, licenses: 0, credits: 0, mainPhotos: 0 };

  async function fix(file: string) {
    const filePath = path.join(SPECIES_DIR, file);
    const raw = await fs.readFile(filePath, "utf8");
    const species = JSON.parse(raw) as { photos?: SpeciesPhoto[] };
    const end = raw.endsWith("\n") ? "\n" : "";
    // Never rewrite a file whose layout we would change along the way
    if (JSON.stringify(species, null, 2) + end !== raw) {
      throw new Error(`${file} isn't formatted as expected`);
    }

    let changed = false;
    (species.photos ?? []).forEach((photo, i) => {
      const licenseCode = photoLicense(photo.licenseCode, photo.attribution);
      const attribution = reservedCreditInEnglish(photo.attribution);
      if (licenseCode !== photo.licenseCode) {
        counts.licenses++;
        if (i === 0) counts.mainPhotos++;
        photo.licenseCode = licenseCode;
        changed = true;
      }
      if (attribution !== photo.attribution) {
        counts.credits++;
        console.log(`  ${photo.attribution}  ->  ${attribution}`);
        photo.attribution = attribution;
        changed = true;
      }
    });
    if (!changed) return;
    counts.files++;
    if (write) await fs.writeFile(filePath, JSON.stringify(species, null, 2) + end);
  }

  for (let i = 0; i < files.length; i += 64) {
    await Promise.all(files.slice(i, i + 64).map(fix));
  }

  console.log(
    `${write ? "Changed" : "Would change"} ${counts.licenses} licenses in ${counts.files} species ` +
      `(${counts.mainPhotos} main photos) and ${counts.credits} credit lines`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
