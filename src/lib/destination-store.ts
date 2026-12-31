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

const destinationPhotos: Record<Destination["category"], Omit<VisitorDestination, keyof Destination | "id" | "description" | "facilities" | "ticketPrice" | "schedule">> = {
  "Pantai & bahari": {
    photo: "/nusa-dua-beach.jpg",
    photoAlt: "Foto referensi pantai Nusa Dua, Bali",
    photoCredit: "Rayansharif · Wikimedia Commons · CC BY-SA 3.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Nusa_dua_beach.jpg",
  },
  "Budaya & alam": {
    photo: "/balinese-welcome.webp",
    photoAlt: "Foto referensi prosesi budaya Bali",
    photoCredit: "Pragyan Bezbaruah · Pexels",
  },
  "Pegunungan & danau": {
    photo: "/jatiluwih-welcome.jpg",
    photoAlt: "Foto referensi sawah berteras Jatiluwih, Tabanan",
    photoCredit: "Imacim · Wikimedia Commons · CC BY-SA 4.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Jatiluwih_rice_terraces.jpg",
  },
  Ekowisata: {
    photo: "/jatiluwih-welcome.jpg",
    photoAlt: "Foto referensi lanskap hijau Jatiluwih, Bali",
    photoCredit: "Imacim · Wikimedia Commons · CC BY-SA 4.0 · crop",
    photoCreditUrl: "https://commons.wikimedia.org/wiki/File:Jatiluwih_rice_terraces.jpg",
  },
};

export const visitorDestinations: VisitorDestination[] = destinations.map((destination, index) => ({
  ...destination,
  id: `dest-${index + 1}`,
  description: `${destination.name} adalah destinasi ${destination.category.toLowerCase()} di ${destination.district}, Bali.`,
  facilities: ["Area parkir", "Toilet", "Pemandu lokal", "Area istirahat"],
  ticketPrice: destination.category === "Ekowisata" ? 75000 : destination.category === "Pegunungan & danau" ? 65000 : 50000,
  schedule: "08.00–17.00 WITA",
  ...destinationPhotos[destination.category],
}));
