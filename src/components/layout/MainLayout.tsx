import React from "react";
import { useLocation } from "react-router-dom";

interface MainLayoutProps {
    children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
    const location = useLocation();
    const isLanding = location.pathname === "/";

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {!isLanding && (
                <>
                    {/* Background Decorative Blobs for all internal pages */}
                    <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
                    <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px] pointer-events-none" />
                </>
            )}
            {children}
        </div>
    );
}
