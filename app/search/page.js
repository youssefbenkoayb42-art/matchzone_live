import SearchClient from "./SearchClient";

export const metadata = {
  title: "البحث عن الفرق والمباريات والبطولات | MatchZone",
  description: "ابحث بسرعة عن فريقك أو بطولتك أو أي مباراة ضمن بيانات MatchZone.",
  alternates: { canonical: "https://matchzone-live.vercel.app/search" },
};

export default function SearchPage() {
  return <SearchClient />;
}
