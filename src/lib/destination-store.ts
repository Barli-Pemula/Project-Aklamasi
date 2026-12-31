import { destinations, type Destination } from "@/lib/sagara-data";

export type VisitorDestination = Destination & {
  id: string;
  description: string;
  facilities: string[];
  ticketPrice: number;
  schedule: string;
  photo: string;
  photoAlt: string;
  photoCredit: string;
  photoCreditUrl?: string;
};

type DestinationPhoto = Pick<VisitorDestination, "photo" | "photoAlt" | "photoCredit" | "photoCreditUrl">;

const destinationPhotos: Record<string, DestinationPhoto> = {
  Kuta: {
    photo: "/kuta-beach.jpg",
    photoAlt: "Pantai Kuta saat senja dengan perahu di lepas pantai",
    photoCredit: "Jakub Hałun · Wikimedia Commons · CC BY-SA 4.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Kuta_Beach,_Bali,_20220825_1706_0864.jpg",
  },
  Seminyak: {
    photo: "/seminyak-beach.jpg",
    photoAlt: "Suasana pantai dan payung wisata di Seminyak",
    photoCredit: "Tom Booth · Wikimedia Commons · CC BY 2.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Seminyak,_Bali.jpg",
  },
  Canggu: {
    photo: "/canggu-beach.jpg",
    photoAlt: "Pura kecil di tepi pantai Canggu",
    photoCredit: "Mx. Granger · Wikimedia Commons · CC0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Canggu_beach_4.jpg",
  },
  "Nusa Dua": {
    photo: "/nusa-dua-beach.jpg",
    photoAlt: "Pantai berkarang di Nusa Dua, Bali",
    photoCredit: "Rayansharif · Wikimedia Commons · CC BY-SA 3.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Nusa_dua_beach.jpg",
  },
  Jimbaran: {
    photo: "/jimbaran-beach.jpg",
    photoAlt: "Pantai Jimbaran dengan pasir putih dan laut tenang",
    photoCredit: "PHGCOM · Wikimedia Commons · CC BY-SA 3.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Jimabaran_beach.jpg",
  },
  Ubud: {
    photo: "/balinese-welcome.webp",
    photoAlt: "Prosesi budaya Bali di Ubud",
    photoCredit: "Pragyan Bezbaruah · Pexels",
  },
  Bedugul: {
    photo: "/bedugul-lake.jpg",
    photoAlt: "Perahu di tepi Danau Bratan, Bedugul",
    photoCredit: "Rayansharif · Wikimedia Commons · CC BY-SA 3.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Lake_Bratan,_Bali.jpg",
  },
  Lovina: {
    photo: "/lovina-beach.jpg",
    photoAlt: "Perahu nelayan di tepi Pantai Lovina",
    photoCredit: "Ken Eckert · Wikimedia Commons · CC BY-SA 4.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Beach_at_Lovina,_Bali.jpg",
  },
  Pemuteran: {
    photo: "/pemuteran-reef-fish.jpg",
    photoAlt: "Ikan terumbu karang di perairan Pemuteran",
    photoCredit: "portioid · Wikimedia Commons · CC BY-SA 4.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Humbug_Dascyllus,_Macro_Jetty,_Pemuteran,_Bali,_Indonesia_imported_from_iNaturalist_photo_361047097.jpg",
  },
  Munduk: {
    photo: "/munduk-waterfall.jpg",
    photoAlt: "Air terjun Munduk yang dikelilingi hutan tropis",
    photoCredit: "Stefan Fussan · Wikimedia Commons · CC BY-SA 3.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Munduk_Tutub_Waterfall_SF0001.jpg",
  },
  Amed: {
    photo: "/amed-coast.jpg",
    photoAlt: "Pemandangan pesisir Amed di Karangasem",
    photoCredit: "Deerpeter · Wikimedia Commons · CC BY-SA 4.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Balinese_Local_in_Amed_Beach.jpg",
  },
  Candidasa: {
    photo: "/candidasa-coast.jpg",
    photoAlt: "Jeti di pantai Candidasa, Karangasem",
    photoCredit: "Jessy Eykendorp · Wikimedia Commons · CC BY-SA 3.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Jetty_at_candidasa.jpg",
  },
};

export const visitorDestinations: VisitorDestination[] = destinations.map((destination, index) => ({
  ...destination,
  id: `dest-${index + 1}`,
  description: `${destination.name} adalah destinasi ${destination.category.toLowerCase()} di ${destination.district}, Bali.`,
  facilities: ["Area parkir", "Toilet", "Pemandu lokal", "Area istirahat"],
  ticketPrice: destination.category === "Ekowisata" ? 75000 : destination.category === "Pegunungan & danau" ? 65000 : 50000,
  schedule: "08.00–17.00 WITA",
  ...destinationPhotos[destination.name],
}));
