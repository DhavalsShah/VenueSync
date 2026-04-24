"use client";

import { useEffect, useState } from "react";
import { collection, query, onSnapshot, updateDoc, doc, getDocs } from "firebase/firestore";
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { seedDatabase } from "@/lib/seed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Activity, ShieldAlert, CheckCircle2, UserCircle2, Plus, Minus, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Zone {
  id: string;
  name: string;
  density: number;
  status: string;
  isPublished: boolean;
}

interface Amenity {
  id: string;
  name: string;
  type: string;
  waitTime: number;
  zoneId: string;
  isPublished: boolean;
}

export default function StaffView() {
  const [user, setUser] = useState<User | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      setUser(u);
      setAuthChecked(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;

    const qZ = query(collection(db, "zones"));
    const unsubZ = onSnapshot(qZ, (snapshot) => {
      setZones(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Zone)));
    });

    const qA = query(collection(db, "amenities"));
    const unsubA = onSnapshot(qA, (snapshot) => {
      setAmenities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Amenity)));
    });

    return () => {
      unsubZ();
      unsubA();
    };
  }, [user]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      await seedDatabase();
      alert("Database seeded!");
    } catch (err: any) {
      alert("Error seeding database: " + err.message);
    }
    setIsSeeding(false);
  };

  const updateWaitTime = async (amenity: Amenity, delta: number) => {
    const newWait = Math.max(0, amenity.waitTime + delta);
    try {
      await updateDoc(doc(db, "amenities", amenity.id), {
        waitTime: newWait
      });
    } catch (err) {
      console.error(err);
    }
  };

  const getDensityColor = (density: number) => {
    if (density < 40) return "bg-green-500";
    if (density < 75) return "bg-yellow-500";
    return "bg-red-500";
  };
  
  const getBadgeColor = (status: string) => {
    switch (status) {
      case "Low": return "bg-green-100 text-green-700 hover:bg-green-100";
      case "Moderate": return "bg-yellow-100 text-yellow-700 hover:bg-yellow-100";
      case "High": return "bg-orange-100 text-orange-700 hover:bg-orange-100";
      case "Critical": return "bg-red-100 text-red-700 hover:bg-red-100";
      default: return "";
    }
  };

  if (!authChecked) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <Link href="/" className="flex items-center text-slate-500 hover:text-slate-700 justify-center mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Fan View
          </Link>
          <div className="bg-white py-8 px-4 shadow rounded-lg sm:px-10 text-center border border-slate-100">
            <UserCircle2 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Staff Portal</h2>
            <p className="text-slate-500 mb-6 text-sm">Please sign in with your staff account.</p>
            <Button onClick={handleLogin} className="w-full">Sign in with Google</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
      <nav className="p-6 pb-2">
        <div className="max-w-6xl mx-auto flex justify-between items-center text-slate-900">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black flex items-center justify-center rounded-lg">
              <div className="w-2 h-4 bg-white rounded-sm"></div>
            </div>
            <h1 className="text-xl font-bold tracking-tight uppercase">VenueSync <span className="text-slate-400 font-normal">| Staff</span></h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={handleLogout} className="border-slate-200 text-xs font-semibold">
              Sign out
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6 pt-4 flex flex-col gap-6">
        
        <div className="flex justify-between items-center">
          <div className="flex gap-4">
            <div className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-semibold">Zones Active</div>
            <div className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-semibold opacity-50">Alerts Normal</div>
          </div>
          {zones.length === 0 && (
            <Button size="sm" onClick={handleSeed} disabled={isSeeding} className="text-xs font-bold uppercase tracking-wider">
              {isSeeding ? "Seeding..." : "Seed Initial Data"}
            </Button>
          )}
        </div>

        <Tabs defaultValue="zones" className="space-y-6">
          <TabsList className="bg-slate-200/50 p-1 rounded-xl">
            <TabsTrigger value="zones" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs font-bold uppercase tracking-widest px-4 py-2">Zone Grid</TabsTrigger>
            <TabsTrigger value="amenities" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs font-bold uppercase tracking-widest px-4 py-2">Control</TabsTrigger>
          </TabsList>
          
          <TabsContent value="zones" className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {zones.map((zone) => {
                const isCritical = zone.status === "Critical" || zone.status === "High" || zone.density > 75;
                const isModerate = zone.status === "Moderate" || (zone.density >= 40 && zone.density <= 75);
                const borderColor = isCritical ? 'border-red-500' : isModerate ? 'border-orange-500' : 'border-slate-200';
                const ringColor = isCritical ? 'ring-red-50' : isModerate ? 'ring-orange-50 ring-offset-0' : '';
                const textColor = isCritical ? 'text-red-500' : isModerate ? 'text-orange-500' : 'text-slate-400';
                const trackColor = isCritical ? 'bg-red-100' : isModerate ? 'bg-orange-100' : 'bg-emerald-100';
                const fillColor = isCritical ? 'bg-red-500' : isModerate ? 'bg-orange-500' : 'bg-emerald-500';

                return (
                  <div key={zone.id} className={`bg-white border-2 ${borderColor} rounded-xl p-4 flex flex-col justify-between h-36 ${ringColor ? `ring-2 ${ringColor}` : ''}`}>
                    <div className={`text-[10px] font-bold ${textColor} uppercase tracking-widest`}>{zone.name}</div>
                    <div className="text-2xl font-extrabold">{zone.status === "Critical" ? 'CRITICAL' : `${zone.density}%`}</div>
                    {isCritical ? (
                      <div className="text-[10px] text-red-600 bg-red-50 rounded p-1 text-center font-bold">Dispatch Staff</div>
                    ) : (
                      <div className={`h-1 w-full ${trackColor} rounded-full mt-2`}>
                        <div className={`h-full ${fillColor} rounded-full`} style={{ width: `${zone.density}%` }} />
                      </div>
                    )}
                  </div>
                );
              })}
              {zones.length > 0 && (
                <>
                  <div className="bg-slate-900 border-2 border-slate-900 rounded-xl p-4 flex flex-col justify-between col-span-1 md:col-span-2 text-white h-36">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active System</div>
                    <div className="text-xl font-bold">Zone Monitoring</div>
                    <div className="text-xs opacity-60">Connected live to Firebase</div>
                  </div>
                </>
              )}
              {zones.length === 0 && <p className="text-slate-500 col-span-full">No active zones.</p>}
            </div>
          </TabsContent>

          <TabsContent value="amenities">
            <div className="bg-white border-2 border-slate-200 rounded-xl overflow-hidden">
              <div className="divide-y divide-slate-100">
                {amenities.map(amenity => (
                  <div key={amenity.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="text-sm font-extrabold text-slate-900 uppercase">{amenity.name}</div>
                        <div className="text-[10px] bg-slate-100 font-bold px-2 py-0.5 rounded text-slate-400 uppercase tracking-widest">
                          {amenity.type}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                         <span className="text-xs text-slate-400 font-bold uppercase">Wait Time</span>
                         <span className="text-sm font-black text-slate-900">{amenity.waitTime} MIN</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => updateWaitTime(amenity, -5)}
                        disabled={amenity.waitTime <= 0}
                        className="h-8 w-8 rounded-lg border-2 border-slate-200"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={() => updateWaitTime(amenity, 5)}
                        className="h-8 w-8 rounded-lg border-2 border-slate-200"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {amenities.length === 0 && <p className="p-4 text-slate-500">No amenities found.</p>}
              </div>
            </div>
          </TabsContent>
        </Tabs>
        
      </div>
    </div>
  );
}
