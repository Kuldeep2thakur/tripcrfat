'use client';

import { useFirestore, useUser } from '@/firebase';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { AlertTriangle, Hammer } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function GlobalBanner() {
    const firestore = useFirestore();
    const { user } = useUser();
    const pathname = usePathname();

    const [config, setConfig] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        if (!firestore) return;

        const unsub = onSnapshot(doc(firestore, 'config', 'site'), (doc) => {
            setConfig(doc.data());
            setLoading(false);
        });

        return () => unsub();
    }, [firestore]);

    useEffect(() => {
        if (!firestore || !user) {
            setIsAdmin(false);
            return;
        }
        getDoc(doc(firestore, 'users', user.uid))
            .then((snap) => setIsAdmin(snap.exists() && snap.data()?.role === 'admin'))
            .catch(() => setIsAdmin(false));
    }, [firestore, user]);

    if (loading || !config) return null;

    // Maintenance Mode Overlay
    if (config.maintenanceMode) {
        if (!isAdmin && pathname !== '/admin') {
            return (
                <div className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center text-white space-y-4 p-4 text-center">
                    <Hammer className="h-16 w-16 text-orange-500 animate-bounce" />
                    <h1 className="text-4xl font-bold">Planned Maintenance</h1>
                    <p className="text-white/60 max-w-md">
                        {config.bannerText ||
                            'We are upgrading our systems. Please check back shortly.'}
                    </p>
                </div>
            );
        }
    }

    if (!config.showBanner) return null;

    return (
        <div className="bg-blue-600 text-white px-4 py-2 text-center text-sm font-medium flex items-center justify-center gap-2 animate-in slide-in-from-top">
            <AlertTriangle className="h-4 w-4 text-white/80" />
            <span>{config.bannerText}</span>
        </div>
    );
}
