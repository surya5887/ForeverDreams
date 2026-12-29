'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiMenu, FiX, FiChevronDown, FiArrowRight } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useQuoteContext } from '@/context/QuoteContext';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import styles from './Navbar.module.css';

const CATEGORIES = [
  'Modular Kitchen', 'Living Room', 'Bedroom', 'Wardrobe', 
  'Kids Bedroom', 'Bathroom', 'Home Office', 'Dining Room', 
  'Pooja Room', '1 BHK Interior', '2 BHK Interior', '3 BHK Interior'
];

const SERVICES_NAV = [
  { label: 'Residential Interior', href: '/services/residential' },
  { label: 'Commercial Interior', href: '/services/commercial' },
  { label: 'Modular Kitchen', href: '/services/kitchen' },
  { label: 'Wardrobes & Furniture', href: '/services/furniture' },
  { label: 'Turnkey Execution', href: '/services/turnkey' },
  { label: '3D Design & Visual', href: '/services/3d-design' },
  { label: '2BHK / 3BHK Cost Guide', href: '/interior-design-cost-in-noida' },
  { label: 'Kitchen Price Guide', href: '/modular-kitchen-price-noida' },
  { label: 'Noida Interior Services', href: '/interior-designer-in-noida' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);
  const [isServicesHovered, setIsServicesHovered] = useState(false);
  const [siteName, setSiteName] = useState('Glossix Design');
  const pathname = usePathname();
  const { openQuote } = useQuoteContext();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().siteName) {
          setSiteName(docSnap.data().siteName);
        }
      } catch (error) {
        console.error("Error fetching site name:", error);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMobileMenuOpen]);

  const isActive = (path) => pathname === path || pathname.startsWith(path + '/');

  return (
    <>
      <header className={`${styles.header} ${(isScrolled || pathname !== '/') ? styles.scrolled : ''}`}>
        <div className={styles.container}>
          
          {/* Logo Area */}
          <Link href="/" className={styles.logoWrap}>
            <div className={styles.logoCircle}><img src="/logo.png" alt="Glossix Design - Top Interior Designer" className={styles.logoIconImage} /></div>
            <div className={styles.brandNameText}>
              {siteName}
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className={styles.desktopNav}>
            <Link href="/" className={`${styles.navLink} ${pathname === '/' ? styles.active : ''}`}>
              HOME
            </Link>
            
            <div 
              className={styles.dropdownWrap}
              onMouseEnter={() => setIsGalleryHovered(true)}
              onMouseLeave={() => setIsGalleryHovered(false)}
            >
              <Link href="/design-gallery" className={`${styles.navLink} ${isActive('/design-gallery') ? styles.active : ''}`}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                  DESIGN GALLERY <FiChevronDown className={`${styles.chevron} ${isGalleryHovered ? styles.chevronUp : ''}`} />
                </span>
              </Link>
              
              <div className={`${styles.dropdownMenu} ${isGalleryHovered ? styles.dropdownOpen : ''}`}>
                <div className={styles.dropdownGrid}>
                  {CATEGORIES.map((cat) => (
                    <Link 
                      key={cat} 
                      href={`/design-gallery?category=${cat.toLowerCase().replace(/ /g, '-')}`}
                      className={styles.dropdownItem}
                      onClick={() => setIsGalleryHovered(false)}
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={styles.dropdownWrap}
              onMouseEnter={() => setIsServicesHovered(true)}
              onMouseLeave={() => setIsServicesHovered(false)}
            >
              <Link href="/services/residential" className={`${styles.navLink} ${isActive('/services') || isActive('/interior-design') ? styles.active : ''}`}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                  SERVICES <FiChevronDown className={`${styles.chevron} ${isServicesHovered ? styles.chevronUp : ''}`} />
                </span>
              </Link>

              <div className={`${styles.dropdownMenu} ${isServicesHovered ? styles.dropdownOpen : ''}`}>
                <div className={styles.dropdownGrid}>
                  {SERVICES_NAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={styles.dropdownItem}
                      onClick={() => setIsServicesHovered(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link href="/recent-projects" className={`${styles.navLink} ${isActive('/recent-projects') ? styles.active : ''}`}>
              RECENT PROJECTS
            </Link>
            
            <Link href="/about-us" className={`${styles.navLink} ${isActive('/about-us') ? styles.active : ''}`}>
              ABOUT US
            </Link>
          </nav>

          {/* CTA & Mobile Toggle */}
          <div className={styles.rightActions}>
            <button onClick={() => openQuote()} className={styles.ctaBtn}>
              GET A FREE QUOTE <FiArrowRight style={{ color: '#e60000' }} /> <FaWhatsapp style={{ fontSize: '1.2em', color: '#25D366' }} />
            </button>
            
            <button 
              className={styles.mobileToggle} 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <div className={`${styles.mobileDrawer} ${isMobileMenuOpen ? styles.drawerOpen : ''}`}>
        <div className={styles.drawerContent}>
          <Link href="/" className={styles.mobileLink} onClick={() => setIsMobileMenuOpen(false)}>HOME</Link>
          <Link href="/design-gallery" className={styles.mobileLink} onClick={() => setIsMobileMenuOpen(false)}>DESIGN GALLERY</Link>
          <Link href="/services/residential" className={styles.mobileLink} onClick={() => setIsMobileMenuOpen(false)}>SERVICES</Link>
          <Link href="/interior-design-cost-in-noida" className={styles.mobileLink} onClick={() => setIsMobileMenuOpen(false)}>COST GUIDE</Link>
          <Link href="/recent-projects" className={styles.mobileLink} onClick={() => setIsMobileMenuOpen(false)}>RECENT PROJECTS</Link>
          <Link href="/about-us" className={styles.mobileLink} onClick={() => setIsMobileMenuOpen(false)}>ABOUT US</Link>
        </div>
      </div>
    </>
  );
}
