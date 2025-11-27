"use client";

import Link from "next/link";
import { Search, Menu, X, Bell, User } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
            setIsSearchOpen(false);
        }
    };

    return (
        <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0">
                        <Link href="/" className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-primary tracking-tighter">
                                MOVIEBOX
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-8">
                            <NavLink href="/">Home</NavLink>
                            <NavLink href="/movies">Movies</NavLink>
                            <NavLink href="/series">TV Series</NavLink>
                            <NavLink href="/trending">Trending</NavLink>
                        </div>
                    </div>

                    {/* Right Side Icons */}
                    <div className="hidden md:flex items-center gap-6">
                        <div className="relative">
                            {isSearchOpen ? (
                                <form onSubmit={handleSearch} className="flex items-center bg-secondary/50 rounded-full px-4 py-1.5 border border-white/10">
                                    <Search className="w-4 h-4 text-muted-foreground mr-2" />
                                    <input
                                        type="text"
                                        placeholder="Search..."
                                        className="bg-transparent border-none focus:outline-none text-sm w-48 text-white placeholder:text-muted-foreground"
                                        autoFocus
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onBlur={() => {
                                            // Optional: close on blur if empty, but might be annoying
                                            // setIsSearchOpen(false) 
                                        }}
                                    />
                                </form>
                            ) : (
                                <button
                                    onClick={() => setIsSearchOpen(true)}
                                    className="text-gray-300 hover:text-white transition-colors"
                                >
                                    <Search className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                        <button className="text-gray-300 hover:text-white transition-colors">
                            <Bell className="w-5 h-5" />
                        </button>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                        </div>
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center gap-4">
                        <button
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            className="text-gray-300 hover:text-white"
                        >
                            <Search className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-gray-300 hover:text-white"
                        >
                            {isMenuOpen ? (
                                <X className="w-6 h-6" />
                            ) : (
                                <Menu className="w-6 h-6" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-background border-b border-white/10">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        <MobileNavLink href="/">Home</MobileNavLink>
                        <MobileNavLink href="/movies">Movies</MobileNavLink>
                        <MobileNavLink href="/series">TV Series</MobileNavLink>
                        <MobileNavLink href="/trending">Trending</MobileNavLink>
                    </div>
                </div>
            )}

            {/* Mobile Search */}
            {isSearchOpen && (
                <div className="md:hidden bg-background border-b border-white/10">
                    <div className="px-4 py-3">
                        <form onSubmit={handleSearch} className="flex items-center bg-secondary/50 rounded-full px-4 py-2 border border-white/10">
                            <Search className="w-4 h-4 text-muted-foreground mr-2" />
                            <input
                                type="text"
                                placeholder="Search movies..."
                                className="bg-transparent border-none focus:outline-none text-sm flex-1 text-white placeholder:text-muted-foreground"
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </form>
                    </div>
                </div>
            )}
        </nav>
    );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-white/5"
        >
            {children}
        </Link>
    );
}

function MobileNavLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium hover:bg-white/5"
        >
            {children}
        </Link>
    );
}
