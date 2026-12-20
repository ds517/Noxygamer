import assert from "node:assert/strict";
import { test } from "node:test";
import { guessCategory, parseCsv, parseFeed, priceToOre } from "../src/lib/sync/parse.ts";

test("priser i ulike formater blir øre", () => {
  assert.equal(priceToOre("1 299,00 NOK"), 129900);
  assert.equal(priceToOre("1299.00"), 129900);
  assert.equal(priceToOre("1.299,50"), 129950);
  assert.equal(priceToOre("12,999"), 1299900);
  assert.equal(priceToOre(""), 0);
});

test("CSV med anførselstegn og semikolon", () => {
  const rows = parseCsv('SKU;Name;Price\n1;"Mus; trådløs";"499,00"\n2;"Sier ""hei""";99\n');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].Name, "Mus; trådløs");
  assert.equal(rows[1].Name, 'Sier "hei"');
});

test("Adtraction-CSV normaliseres", () => {
  const csv = "SKU,Name,Price,TrackingUrl,ImageUrl,Brand,Ean,Category,Instock\nA1,GeForce RTX 5070 Ti,9499.00,https://track.example/a1,https://img.example/a1.jpg,Nvidia,0123456789012,Skjermkort,yes\n";
  const [r] = parseFeed(csv);
  assert.equal(r.externalId, "A1");
  assert.equal(r.priceOre, 949900);
  assert.equal(r.ean, "0123456789012");
  assert.equal(guessCategory(r.category), "skjermkort");
});

test("Awin-XML normaliseres", () => {
  const xml = `<?xml version="1.0"?><products><product><aw_product_id>9</aw_product_id><product_name><![CDATA[Pro X & Co]]></product_name><search_price>1 799,00</search_price><aw_deep_link>https://awin.example/9</aw_deep_link><brand_name>Logitech</brand_name><ean>5099206</ean></product></products>`;
  const [r] = parseFeed(xml);
  assert.equal(r.name, "Pro X & Co");
  assert.equal(r.priceOre, 179900);
  assert.equal(r.url, "https://awin.example/9");
});

test("rader uten pris eller lenke hoppes over", () => {
  assert.equal(parseFeed("SKU,Name,Price\n1,Uten lenke,100\n").length, 0);
});

test("kategorigjetting", () => {
  assert.equal(guessCategory("Gaming > Headset"), "headset");
  assert.equal(guessCategory("Datautstyr > Mus og tastatur > Mus"), "tastatur");
  assert.equal(guessCategory("Kjøkken"), null);
});
