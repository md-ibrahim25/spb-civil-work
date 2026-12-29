import { ogSize, renderOgImage } from "@/lib/og";
import { getContent } from "@/lib/content";

export const alt = "SPB Civil Work Cleaning Service: sump & tank cleaning in Bengaluru";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const { prices } = await getContent();
  return renderOgImage({
    title: "Sump & tank cleaning in Varthur, Bengaluru",
    subtitle: `Sludge removal · Disinfection · Pressure wash · From ${prices.from}`,
  });
}
