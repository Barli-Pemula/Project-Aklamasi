import { destinations, type Destination } from "@/lib/sagara-data";

export type VisitorDestination = Destination & {
  id: string;
  description: string;
  facilities: string[];
  ticketPrice: number;
  schedule: string;
};

export const visitorDestinations: VisitorDestination[] = destinations.map((destination, index) => ({
  ...destination,
  id: `dest-${index + 1}`,
  description: `${destination.name} adalah destinasi ${destination.category.toLowerCase()} di ${destination.district}, Bali.`,
  facilities: ["Area parkir", "Toilet", "Pemandu lokal", "Area istirahat"],
  ticketPrice: destination.category === "Ekowisata" ? 75000 : destination.category === "Pegunungan & danau" ? 65000 : 50000,
  schedule: "08.00–17.00 WITA",
}));
