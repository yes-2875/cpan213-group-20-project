import { db } from "../firebase/firebaseConfig";
import { setDoc, doc, collection, getDocs, deleteDoc } from "firebase/firestore";

async function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

const initialItems = [
  { id: "1", name: "Tent", category: "Essentials", packed: true },
  { id: "2", name: "Sleeping bag", category: "Essentials", packed: false },
  { id: "3", name: "Flashlight", category: "Essentials", packed: false },
  { id: "4", name: "Hiking boots", category: "Clothing", packed: true },
  { id: "5", name: "Warm jacket", category: "Clothing", packed: false },
  { id: "6", name: "Water bottle", category: "Food & Drinks", packed: false },
  { id: "7", name: "Snacks", category: "Food & Drinks", packed: false },
];

const destinations = [
  {
    id: "algonquin",
    name: "Algonquin Provincial Park",
    province: "Ontario, Canada",
    description: "Beautiful forests, lakes and wildlife.",
    latitude: 45.8372,
    longitude: -78.3791,
    category: "Forest",
    featured: true,
  },
  {
    id: "banff",
    name: "Banff National Park",
    province: "Alberta, Canada",
    description: "Stunning mountains and turquoise lakes.",
    latitude: 51.4968,
    longitude: -115.9281,
    category: "Mountain",
    featured: true,
  },
  {
    id: "bruce-peninsula",
    name: "Bruce Peninsula National Park",
    province: "Ontario, Canada",
    description: "Clear water and beautiful hiking trails.",
    latitude: 45.2245,
    longitude: -81.5269,
    category: "Water",
    featured: true,
  },
  {
    id: "jasper",
    name: "Jasper National Park",
    province: "Alberta, Canada",
    description: "Explore wilderness and mountain scenery.",
    latitude: 52.8734,
    longitude: -117.9543,
    category: "Mountain",
    featured: false,
  },
];

const trips = [
  {
    id: "1",
    title: "Weekend in Algonquin",
    destinationId: "algonquin",
    startDate: "2027-06-12",
    endDate: "2027-06-14",
  },
  {
    id: "2",
    title: "Mountain Adventure",
    destinationId: "banff",
    startDate: "2027-07-20",
    endDate: "2027-07-25",
  },
  {
    id: "3",
    title: "Summer Camping",
    destinationId: "bruce-peninsula",
    startDate: "2026-08-05",
    endDate: "2026-08-08",
  },
];

async function seedDestination() {
  const ref = collection(db, 'destinations');
  
  const existing = await getDocs(ref);
  
  if (!existing.empty) {
    existing.forEach(async (item) => {
      await deleteDoc(doc(db, 'destinations', item.id));
      console.log("Deleted destination " + item.id);
      await sleep(200);
    })
  }
  
  destinations.forEach(async (dest) => {
    await setDoc(doc(ref, dest.id), {
      name: dest.name,
      province: dest.province,
      description: dest.description,
      latitude: dest.latitude,
      longitude: dest.longitude,
      category: dest.category,
      featured: dest.featured
    })
    console.log('Seeded destination ' + dest.id);
    await sleep(200);
  });

}

async function seedTrips() {
  const ref = collection(db, 'trips');
  const existing = await getDocs(ref);
  
  if (!existing.empty) {
    existing.forEach(async (item) => {
      await deleteDoc(doc(db, 'trips', item.id));
      console.log("Deleted trip " + item.id);
      await sleep(200);
    })
  }

  trips.forEach(async (trip) => {
    await setDoc(doc(ref, trip.id), {
      title: trip.title,
      destinationId: trip.destinationId,
      startDate: trip.startDate,
      endDate: trip.endDate
    });
    console.log('Seeded trip ' + trip.id);
    await sleep(200);
  });

}

async function seedPackingItems() {
  const ref = collection(db, 'packingItems');
  const existing = await getDocs(ref);
  
  if (!existing.empty) {
    existing.forEach(async (item) => {
      await deleteDoc(doc(db, 'packingItems', item.id));
      console.log("Deleted item " + item.id);
      await sleep(200);
    });
  }
  
  initialItems.forEach(async (item) => {
    await setDoc(doc(ref, item.id), {
      name: item.name,
      category: item.category,
      packed: item.packed
    });
    console.log('Seeded item ' + item.id);
    await sleep(200);
  });
}

export async function seedEverything() {
  await seedDestination();
  console.log("Done seeding destinations");
  await seedTrips();
    console.log("Done seeding trips");
  await seedPackingItems();
    console.log("Done seeding packing items");
  
  console.log("Finished!");
}