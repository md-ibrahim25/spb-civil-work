import { getContent } from "@/lib/content";
import { PriceCalculatorClient } from "./PriceCalculatorClient";

// "Check your price" box, with the current prices from the admin.
export async function PriceCalculator() {
  const c = await getContent();
  return (
    <PriceCalculatorClient
      sumpPrices={c.sumpPrices}
      tankPrices={c.tankPrices}
      largestSump={c.prices.largestSump}
      largestTank={c.prices.largestTank}
      sizeHelp={c.sizeHelp}
      whatsapp={c.business.contact.whatsapp}
    />
  );
}
