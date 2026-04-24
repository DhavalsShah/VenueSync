"use client";

import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Navigation, AlertTriangle, Coffee, Utensils, DoorOpen, Droplets } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Amenity {
  id: string;
  name: string;
  type: string;
  waitTime: number;
  zoneId: string;
}

export default function FanView() {
  const [amenities, setAmenities] = useState<Amenity[]>([]);

  useEffect(() => {
    const q = query(collection(db, "amenities"), where("isPublished", "==", true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Amenity));
      // Sort by wait time
      setAmenities(data.sort((a, b) => a.waitTime - b.waitTime));
    });

    return () => unsubscribe();
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case "Bathroom": return <Droplets className="w-5 h-5 text-blue-500" />;
      case "Food": return <Utensils className="w-5 h-5 text-orange-500" />;
      case "Beverage": return <Coffee className="w-5 h-5 text-amber-600" />;
      case "Exit": return <DoorOpen className="w-5 h-5 text-green-600" />;
      default: return <MapPin className="w-5 h-5 text-gray-500" />;
    }
  };

  const getWaitTimeStyle = (waitTime: number) => {
    if (waitTime <= 5) return "text-emerald-600";
    if (waitTime <= 15) return "text-orange-600";
    return "text-red-500 border-2 border-red-100 bg-red-50 px-2 py-0.5 rounded"; // Highlight high wait time
  };

  // Get recommendations
  const bestBathroom = amenities.filter(a => a.type === "Bathroom").sort((a, b) => a.waitTime - b.waitTime)[0];
  const bestFood = amenities.filter(a => a.type === "Food").sort((a, b) => a.waitTime - b.waitTime)[0];

  return (
    <div className="w-full min-h-screen bg-slate-100 flex justify-center md:py-12 py-0 items-start">
      <div className="w-full md:max-w-[400px] bg-white md:rounded-[40px] md:border-[8px] border-none border-slate-900 md:shadow-2xl overflow-hidden flex flex-col relative h-screen md:h-auto md:min-h-[800px]">
        
        <div className="h-6 bg-slate-900 hidden md:flex justify-center items-center shrink-0">
          <div className="w-12 h-1 bg-slate-800 rounded-full"></div>
        </div>

        <div className="flex-1 p-6 flex flex-col overflow-y-auto">
          <header className="mb-6 flex justify-between items-start">
            <div>
              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest shrink-0">Welcome Fan #842</div>
              <h2 className="text-2xl font-black italic text-slate-900 mt-1">VENUE SYNC</h2>
            </div>
          </header>

          {amenities.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
              <Clock className="w-8 h-8 animate-spin-slow opacity-50 mb-4" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Syncing Live Data</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {bestBathroom && (
                <div className="bg-blue-600 rounded-2xl p-4 text-white mb-6 shadow-lg shadow-blue-100 shrink-0">
                  <div className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Smart Suggestion</div>
                  <div className="text-sm font-bold mt-1 leading-snug">
                    Use {bestBathroom.name} for {bestBathroom.waitTime}m wait.
                  </div>
                </div>
              )}

              <div className="space-y-3 flex-1 pb-6">
                <h3 className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest mb-1">Live Amenities</h3>
                {amenities.map(amenity => (
                  <div key={amenity.id} className={`border-2 border-slate-100 rounded-xl p-3 flex justify-between items-center ${amenity.type === 'Beverage' ? 'bg-slate-50' : 'bg-white'}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white border border-slate-100 rounded-lg flex items-center justify-center shadow-sm text-slate-600">
                        {getIcon(amenity.type)}
                      </div>
                      <div className="text-sm font-bold text-slate-900">{amenity.name}</div>
                    </div>
                    <div className={`text-xs font-black ${getWaitTimeStyle(amenity.waitTime)}`}>
                      {amenity.waitTime} MIN
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <nav className="mt-auto pt-4 border-t border-slate-100 flex justify-between px-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">
            <Link href="/" className="text-black underline underline-offset-4">Home</Link>
            <div className="cursor-not-allowed">Map</div>
            <div className="cursor-not-allowed">Tickets</div>
            <Link href="/staff" className="hover:text-black transition-colors">Staff</Link>
          </nav>
        </div>
      </div>
    </div>
  );
}
