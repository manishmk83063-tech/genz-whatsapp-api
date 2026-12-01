import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'GENZ WhatsApp API | WhatsApp Business Messaging Platform', description: 'Manage WhatsApp conversations, templates, campaigns and automation with GENZ WhatsApp API.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
