import SoundLab from "@/components/SoundLab";
import { getPageData } from "@/lib/page-data";

export default function Home() {
  return <SoundLab {...getPageData()} />;
}
