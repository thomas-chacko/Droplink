'use client'

import Link from 'next/link'
import { Home, ArrowLeft, Link2 } from 'lucide-react'

export default function NotFound() {
    return (
        <div className="min-h-screen bg-bg-primary text-text-primary overflow-hidden relative">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-brand/20 rounded-full animate-spin-slow"></div>
            </div>

            {/* Content */}
            <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 text-center">
                {/* 404 Number with Icon */}
                <div className="mb-8 relative">
                    <h1 className="text-9xl md:text-[12rem] font-bold text-text-primary/10 select-none">404</h1>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        <div className="w-24 h-24 bg-brand/15 rounded-full flex items-center justify-center backdrop-blur-sm border border-brand/30">
                            <Link2 className="w-12 h-12 text-brand-accent" />
                        </div>
                    </div>
                </div>

                {/* Title */}
                <h2 className="text-4xl md:text-5xl font-bold text-text-primary mb-4">
                    Oops! Link Not Found
                </h2>

                {/* Description */}
                <p className="text-xl text-text-muted mb-12 max-w-2xl leading-relaxed">
                    The page you&apos;re looking for seems to have wandered off.
                    <br className="hidden md:block" />
                    Let&apos;s get you back to connecting your links!
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-brand text-text-on-brand text-lg font-bold rounded-xl hover:bg-brand-hover transition shadow-2xl hover:scale-105 transform"
                    >
                        <Home className="w-5 h-5" />
                        Go Home
                    </Link>

                    <button
                        onClick={() => window.history.back()}
                        className="inline-flex items-center cursor-pointer gap-2 px-8 py-4 bg-surface-2 text-text-primary text-lg font-bold rounded-xl hover:bg-surface-3 transition border border-border-subtle backdrop-blur-sm hover:scale-105 transform"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Go Back
                    </button>
                </div>

                {/* Additional Info */}
                <div className="mt-16 text-text-muted/70 text-sm">
                    Error Code: 404 - Page Not Found
                </div>
            </div>
        </div>
    )
}
