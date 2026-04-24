import { collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { db } from './firebase';

export async function seedDatabase() {
  const zonesSnapshot = await getDocs(collection(db, 'zones'));
  if (!zonesSnapshot.empty) {
    return; // Already seeded
  }

  const zones = [
    { id: 'zone-north', name: 'North Concourse', density: 45, status: 'Moderate', isPublished: true },
    { id: 'zone-south', name: 'South Concourse', density: 15, status: 'Low', isPublished: true },
    { id: 'zone-east', name: 'East Concourse', density: 85, status: 'High', isPublished: true },
    { id: 'zone-west', name: 'West Concourse', density: 30, status: 'Low', isPublished: true },
  ];

  for (const zone of zones) {
    await setDoc(doc(db, 'zones', zone.id), {
      name: zone.name,
      density: zone.density,
      status: zone.status,
      isPublished: zone.isPublished
    });
  }

  const amenities = [
    { id: 'am-1', zoneId: 'zone-north', name: 'Mens Restroom N1', type: 'Bathroom', waitTime: 12, isPublished: true },
    { id: 'am-2', zoneId: 'zone-north', name: 'Womens Restroom N1', type: 'Bathroom', waitTime: 25, isPublished: true },
    { id: 'am-3', zoneId: 'zone-north', name: 'Stadium Dogs', type: 'Food', waitTime: 5, isPublished: true },
    { id: 'am-4', zoneId: 'zone-south', name: 'Draft Beer North', type: 'Beverage', waitTime: 18, isPublished: true },
    { id: 'am-5', zoneId: 'zone-east', name: 'Mens Restroom E1', type: 'Bathroom', waitTime: 40, isPublished: true },
    { id: 'am-6', zoneId: 'zone-east', name: 'Womens Restroom E1', type: 'Bathroom', waitTime: 45, isPublished: true },
    { id: 'am-7', zoneId: 'zone-west', name: 'Burgers & Fries', type: 'Food', waitTime: 8, isPublished: true },
    { id: 'am-8', zoneId: 'zone-west', name: 'Family Restroom W1', type: 'Bathroom', waitTime: 2, isPublished: true },
    { id: 'am-9', zoneId: 'zone-south', name: 'South Exit', type: 'Exit', waitTime: 0, isPublished: true },
    { id: 'am-10', zoneId: 'zone-east', name: 'East Gate Exit', type: 'Exit', waitTime: 5, isPublished: true }
  ];

  for (const am of amenities) {
    await setDoc(doc(db, 'amenities', am.id), {
      zoneId: am.zoneId,
      name: am.name,
      type: am.type,
      waitTime: am.waitTime,
      isPublished: am.isPublished
    });
  }
}
