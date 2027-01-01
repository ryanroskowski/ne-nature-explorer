/** Stored when iNaturalist gives no license code, which means the photographer reserved all rights. */
export const ALL_RIGHTS_RESERVED = "all-rights-reserved";

// iNaturalist writes the credit line in the language of whoever asked for it
const RESERVED_CREDIT =
  /all rights reserved|todos os direitos reservados|todos los derechos reservados|tous droits réservés|保留所有权利|保留所有權利/i;

/** The license to store for a photo. The credit line wins: older cached data has the wrong code. */
export function photoLicense(licenseCode: string | null | undefined, attribution: string): string {
  if (!licenseCode || RESERVED_CREDIT.test(attribution)) return ALL_RIGHTS_RESERVED;
  return licenseCode;
}

/** Puts a reserved photo's credit line into English; leaves every other credit as it is. */
export function reservedCreditInEnglish(attribution: string): string {
  if (/all rights reserved/i.test(attribution) || !RESERVED_CREDIT.test(attribution)) {
    return attribution;
  }
  const name = attribution.match(/\(c\) (.+?)(?:，|, )/)?.[1];
  if (!name) return attribution;
  const uploaded = /carregado por|subido por|上传|上傳/.test(attribution);
  return `(c) ${name}, all rights reserved${uploaded ? `, uploaded by ${name}` : ""}`;
}
