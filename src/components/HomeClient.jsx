'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { db } from '../lib/firebase';
import { collection, getDocs, query, limit, doc, getDoc } from 'firebase/firestore';
import { FiArrowRight, FiPhone, FiArrowLeft, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import {
  FaHome, FaCity, FaUtensils, FaCouch, FaKey, FaCubes,
  FaLightbulb, FaAward, FaClock, FaHeart, FaStar, FaQuoteLeft,
  FaUsers, FaClipboardList, FaPencilRuler, FaHardHat, FaCheckCircle,
} from 'react-icons/fa';
import { useQuoteContext } from '../context/QuoteContext';
import styles from '../app/page.module.css';

export default function HomeClient() {
  const { openQuote } = useQuoteContext();
  const [recentProjects, setRecentProjects] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [sliderIndex, setSliderIndex] = useState(0);
  const [sitePhone, setSitePhone] = useState('+91 9540005981');

  const [heroImages, setHeroImages] = useState([
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750257/forever_dreams/sijrevxyb3vfuoivdefr.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750258/forever_dreams/ulnfnjhhoe1y29givcqe.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750259/forever_dreams/lkcjgrskfalpfxlasdza.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750260/forever_dreams/acxkdjen0hjnd3cb6dkg.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750261/forever_dreams/uooub09ut76eeqvoe1iy.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750262/forever_dreams/aabv1jnbwy0n8k3dtacu.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750263/forever_dreams/aftvkqpzur1hvmnzmrrz.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750264/forever_dreams/dvizjbmofrotnqyylulf.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750265/forever_dreams/owkdkcxncs0w1smf6esm.jpg",
    "https://res.cloudinary.com/fnrtbqfx/image/upload/f_auto,q_auto/v1798472363/forever_dreams/client_glossix/pcubkg0iydhmf5bol2lw.jpg"
  ]);

  useEffect(() => {
    const fetchHeroImages = async () => {
      try {
        const docRef = doc(db, 'settings', 'heroImages');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().images && docSnap.data().images.length > 0) {
          const validImgs = docSnap.data().images.filter((u) => typeof u === 'string' && !u.includes('sod6iuec4rttivd74z44'));
          if (validImgs.length > 0) setHeroImages(validImgs);
        }
        const generalRef = doc(db, 'settings', 'general');
        const generalSnap = await getDoc(generalRef);
        if (generalSnap.exists() && generalSnap.data().phone) {
          setSitePhone(generalSnap.data().phone);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchHeroImages();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  useEffect(() => {
    const fetchRecentProjects = async () => {
      try {
        const q = query(collection(db, 'recentProjects'), limit(8));
        const snap = await getDocs(q);
        const projects = [];
        snap.forEach(docSnap => projects.push({ id: docSnap.id, ...docSnap.data() }));

        if (projects.length === 0) {
          setRecentProjects([
            { id: 1, title: 'Design & Execution: AWHO 4BHK Apartment | Client – Col. Jabar Chaudhary', category: 'Residential', images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80'] },
            { id: 2, title: 'Design & Execution: Purvanchal Height, ETA-2 – 4BHK Apartment | Client – Anil Chaudhary', category: 'Residential', images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80'] },
            { id: 3, title: 'Design Consultant: Rise Resort Residences – Sports Villa | Client – Adv. Rahul Singh', category: 'Residential', images: ['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80', 'https://images.unsplash.com/photo-1531835551805-16d864c8d311?w=1200&q=80', 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&q=80'] },
            { id: 4, title: 'Design Consultant: Windsor Society, Sector-50 | Client – Mr. Rajeev Chadha', category: 'Residential', images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80', 'https://images.unsplash.com/photo-1531835551805-16d864c8d311?w=1200&q=80'] }
          ]);
        } else {
          setRecentProjects(projects.map(p => ({
            ...p,
            images: p.images && p.images.length > 0 ? p.images : (p.imageUrl ? [p.imageUrl] : [])
          })));
        }
      } catch (error) {
        console.error("Error fetching projects: ", error);
      }
    };

    fetchRecentProjects();
  }, []);

  const nextImage = (e) => {
    e.stopPropagation();
    if (selectedProject && selectedProject.images) {
      setSliderIndex((prev) => (prev === selectedProject.images.length - 1 ? 0 : prev + 1));
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (selectedProject && selectedProject.images) {
      setSliderIndex((prev) => (prev === 0 ? selectedProject.images.length - 1 : prev - 1));
    }
  };

  const servicesList = [
    { slug: 'residential', icon: <FaCouch style={{ color: '#e91e63' }} />, title: 'Residential Interior', desc: 'Complete 2BHK, 3BHK, 4BHK & luxury villa home interiors.', color: '#e91e63', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750267/forever_dreams/qtfg2zckye75uggwnwf1.jpg' },
    { slug: 'commercial', icon: <FaCity style={{ color: '#00bcd4' }} />, title: 'Commercial Interior', desc: 'Functional offices, showrooms, salons & clinic fit-outs.', color: '#00bcd4', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750269/forever_dreams/dkllkmcgbttozt5zfrcj.jpg' },
    { slug: 'kitchen', icon: <FaUtensils style={{ color: '#ff9800' }} />, title: 'Modular Kitchen', desc: 'Waterproof HDHMR & BWP Marine Ply culinary spaces.', color: '#ff9800', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750269/forever_dreams/ocrmulfb3m4pv1aythgx.jpg' },
    { slug: 'furniture', icon: <FaLightbulb style={{ color: '#8b5cf6' }} />, title: 'Furniture & Decor', desc: 'Floor-to-ceiling wardrobes, TV consoles & bespoke joinery.', color: '#8b5cf6', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750271/forever_dreams/zeghr4goophlzwuzm8cv.jpg' },
    { slug: 'turnkey', icon: <FaKey style={{ color: '#3b82f6' }} />, title: 'Turnkey Projects', desc: 'Single-contract civil, ceiling, woodwork & key handover.', color: '#3b82f6', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750271/forever_dreams/ostzzbdzni37s4eaidlj.jpg' },
    { slug: '3d-design', icon: <FaCubes style={{ color: '#4caf50' }} />, title: '3D Design & Visual', desc: 'Photorealistic renders & lighting plans before work begins.', color: '#4caf50', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750272/forever_dreams/aftbvlqyl0oj4amvbce4.jpg' }
  ];

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        {heroImages.map((img, index) => (
          <div
            key={index}
            className={`${styles.heroImageSlide} ${index === currentImageIndex ? styles.activeSlide : ''}`}
            style={{ backgroundImage: `url(${img})` }}
          ></div>
        ))}
        <div className={styles.heroOverlay}></div>

        <div className={styles.heroContent}>
          <div className={styles.heroTitle}>
            Where Home<br />
            Breathes <span className={styles.heroTitleScript}>Beauty</span>
          </div>

          <h1 className={styles.heroSubtitle}>
            Top Rated Interior Designer in Noida, Greater Noida, Delhi NCR, Gurugram, Ghaziabad, Faridabad &amp; Western UP. We specialize in luxury residential interiors, turnkey commercial spaces, modular kitchens, and bespoke home decor.
          </h1>

          <div className={styles.heroActions} style={{ flexDirection: 'column', gap: '1rem' }}>
            <Link href="/recent-projects" className={styles.primaryBtn}>
              WATCH REAL SITE REELS &amp; WORK <FiArrowRight style={{ color: '#e60000' }} />
            </Link>
            <a href={`tel:${sitePhone.replace(/\D/g, '')}`} className={styles.callBtnAnimated}>
              <FiPhone style={{ marginRight: '0.5rem' }} /> CALL {sitePhone}
            </a>
          </div>
        </div>
      </section>

      {/* ── TOP FEATURES BAR ── */}
      <section className={styles.featuresBar}>
        <div className={styles.container}>
          <div className={styles.featuresGrid}>
            <div className={styles.featureItem}>
              <div className={styles.featureIconWrap} style={{ background: '#ff3366' }}>
                <FaLightbulb color="#fff" />
              </div>
              <div className={styles.featureTextWrap}>
                <h4 className={styles.featureTitle}>Creative Designs</h4>
                <p className={styles.featureDesc}>Unique ideas that bring your vision to life</p>
              </div>
            </div>
            <div className={styles.featureItem}>
              <div className={styles.featureIconWrap} style={{ background: '#f59e0b' }}>
                <FaAward color="#fff" />
              </div>
              <div className={styles.featureTextWrap}>
                <h4 className={styles.featureTitle}>Premium Quality</h4>
                <p className={styles.featureDesc}>Top quality materials with perfect finish</p>
              </div>
            </div>
            <div className={styles.featureItem}>
              <div className={styles.featureIconWrap} style={{ background: '#0ea5e9' }}>
                <FaClock color="#fff" />
              </div>
              <div className={styles.featureTextWrap}>
                <h4 className={styles.featureTitle}>On-Time Delivery</h4>
                <p className={styles.featureDesc}>Timely execution is our promise</p>
              </div>
            </div>
            <div className={styles.featureItem}>
              <div className={styles.featureIconWrap} style={{ background: '#8b5cf6' }}>
                <FaHeart color="#fff" />
              </div>
              <div className={styles.featureTextWrap}>
                <h4 className={styles.featureTitle}>Customer Satisfaction</h4>
                <p className={styles.featureDesc}>Your happiness is our success</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES SECTION ── */}
      <section id="services" className={styles.servicesSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeaderCentered}>
            <span className={styles.sectionLabelColored}>OUR SERVICES</span>
            <h2 className={styles.sectionTitleDark}>Designing Spaces You&apos;ll Love</h2>
          </div>

          <div className={styles.servicesGrid}>
            {servicesList.map((service) => (
              <div key={service.slug} className={styles.serviceCard}>
                <div className={styles.serviceImgWrap}>
                  <img src={service.img} alt={service.title} loading="lazy" className={styles.serviceImg} />
                  <div className={styles.serviceIconFloating}>
                    {service.icon}
                  </div>
                </div>
                <div className={styles.serviceContent}>
                  <h3 className={styles.serviceTitle}>{service.title}</h3>
                  <p className={styles.serviceDesc}>{service.desc}</p>
                  <Link href={`/services/${service.slug}`} className={styles.exploreLink} style={{ color: service.color }}>
                    DISCOVER MORE <FiArrowRight />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RECENT WORK ── */}
      <section id="recent-work" className={styles.recentWorkSection}>
        <div className={styles.container}>
          <div className={styles.recentHeader}>
            <div>
              <span className={styles.sectionLabelDark}>OUR RECENT WORK</span>
              <h2 className={styles.sectionTitleDark}>Spaces That Speak Style</h2>
            </div>
            <Link href="/recent-projects" className={styles.viewAllBtn}>
              VIEW ALL REELS &amp; PROJECTS <FiArrowRight />
            </Link>
          </div>

          <div className={styles.recentCarouselWrap}>
            <button className={styles.navBtnLeft} aria-label="Scroll left"><FiArrowLeft /></button>
            <div className={styles.recentCarousel}>
              {recentProjects.map((proj, idx) => (
                <div key={proj.id || idx} className={styles.recentCard}>
                  <img src={proj.images && proj.images[0] ? proj.images[0] : (proj.imageUrl || proj.img)} alt={proj.title} loading="lazy" className={styles.recentCardImg} />
                  <div className={styles.recentCardOverlay}>
                    <h4 className={styles.recentCardTitle}>{proj.title}</h4>
                    <p className={styles.recentCardLoc}>{proj.location || proj.loc}</p>
                    <button onClick={(e) => { e.preventDefault(); setSelectedProject(proj); setSliderIndex(0); }} style={{display: 'inline-block', marginTop: '10px', textAlign: 'center', border: 'none', cursor: 'pointer', padding: '0.6rem 1rem', borderRadius: '4px', backgroundColor: '#b98e46', color: '#fff', fontWeight: 'bold', fontSize: '0.85rem'}}>
                      More Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button className={styles.navBtnRight} aria-label="Scroll right"><FiArrowRight /></button>
          </div>
        </div>
      </section>

      {/* ── SIGNATURE SPACES (BENTO BOX GALLERY) ── */}
      <section id="curated-gallery" className={styles.bentoSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeaderCentered}>
            <span className={styles.sectionLabelColored}>SIGNATURE SPACES</span>
            <h2 className={styles.sectionTitleDark}>A Curated Gallery</h2>
          </div>

          <div className={styles.bentoGrid}>
            <div className={`${styles.bentoItem} ${styles.bentoLarge}`}>
              <img src="https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750273/forever_dreams/k1eppouctxyfzn50dhch.jpg" alt="Luxury Living" loading="lazy" className={styles.bentoImg} />
              <div className={styles.bentoOverlay}>
                <h4>The Minimalist Villa</h4>
                <p>Living Room</p>
              </div>
            </div>
            <div className={styles.bentoItem}>
              <img src="https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750274/forever_dreams/grvrxfyoi88nbrzr3cb3.jpg" alt="Modern Kitchen" loading="lazy" className={styles.bentoImg} />
              <div className={styles.bentoOverlay}>
                <h4>Urban Loft</h4>
                <p>Kitchen</p>
              </div>
            </div>
            <div className={styles.bentoItem}>
              <img src="https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750275/forever_dreams/y1va7tzuvlx6wmo6gbmx.jpg" alt="Elegant Bedroom" loading="lazy" className={styles.bentoImg} />
              <div className={styles.bentoOverlay}>
                <h4>Serene Suite</h4>
                <p>Bedroom</p>
              </div>
            </div>
            <div className={`${styles.bentoItem} ${styles.bentoWide}`}>
              <img src="https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750276/forever_dreams/j4xjiqm6q77hmtcg3oso.jpg" alt="Cozy Dining" loading="lazy" className={styles.bentoImg} />
              <div className={styles.bentoOverlay}>
                <h4>The Grand Estate</h4>
                <p>Dining Area</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── DESIGN PHILOSOPHY ── */}
      <section className={styles.philosophySection}>
        <div className={styles.philosophyLeft}>
          <img src="https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750278/forever_dreams/pjd34a1khyk6vmrccwlk.jpg" alt="Glossix Design Interior Philosophy" loading="lazy" className={styles.philosophyImg} />
        </div>
        <div className={styles.philosophyRight}>
          <span className={styles.sectionLabelColored}>OUR PHILOSOPHY</span>
          <h2 className={styles.philosophyTitle}>Art in Every Detail, Soul in Every Space.</h2>
          <p className={styles.philosophyText}>
            We believe that a well-designed space is a reflection of its inhabitants. Our approach blends timeless elegance with modern functionality, creating environments that don&apos;t just look beautiful, but feel intimately yours.
          </p>
          <div className={styles.philosophySignature}>
            Glossix Design Studio <br /> <span>Principal Architecture &amp; Turnkey Team</span>
          </div>
        </div>
      </section>

      {/* ── OUR PROCESS ── */}
      <section className={styles.processSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeaderCentered}>
            <span className={styles.sectionLabelColored}>OUR PROCESS</span>
            <h2 className={styles.sectionTitleDark}>From Concept To Creation</h2>
          </div>
        </div>

        <div className={styles.processWrap}>
          <img src="/process-bg.png" alt="Our Process" loading="lazy" className={styles.processBaseImage} />
          <div className={styles.processContentOverlay}>
            <div className={styles.timelineDottedLine}></div>
            {[
              { num: '01', icon: <FaUsers />, color: '#e91e63', title: 'Consultation', desc: 'We listen to your ideas and understand your requirements.' },
              { num: '02', icon: <FaClipboardList />, color: '#ff9800', title: 'Planning', desc: 'We plan the perfect design and layout for your space.' },
              { num: '03', icon: <FaPencilRuler />, color: '#00bcd4', title: 'Design & Develop', desc: 'Our experts design and develop your dream space.' },
              { num: '04', icon: <FaHardHat />, color: '#8b5cf6', title: 'Execution', desc: 'We execute the plan with precision and quality.' },
              { num: '05', icon: <FaCheckCircle />, color: '#4caf50', title: 'Handover', desc: 'On-time delivery with perfect finishing and satisfaction.' }
            ].map((step, idx) => (
              <div key={idx} className={styles.processStepOverlay}>
                <div className={styles.processIconWrapOverlay} style={{ color: step.color }}>
                  {step.icon}
                </div>
                <div className={styles.processTextWrapOverlay}>
                  <div className={styles.timelineNum} style={{ color: step.color }}>{step.num}</div>
                  <h4 className={styles.timelineTitle}>{step.title}</h4>
                  <p className={styles.timelineDesc}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className={styles.testimonialSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeaderCentered}>
            <span className={styles.sectionLabelColored}>TESTIMONIALS</span>
            <div className={styles.testimonialTitleWrap}>
              <span className={styles.testLine}></span>
              <h2 className={styles.sectionTitleDark}>What Our Clients Say</h2>
              <span className={styles.testLine}></span>
            </div>
          </div>

          <div className={styles.testGridWrapper}>
            <div className={styles.testGridTrack}>
              {[
                { name: 'Pooja Sharma', loc: 'Noida', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750280/forever_dreams/r1cyx1d0v4l0truhwxy5.jpg', text: 'Glossix Design transformed our house into a dream home. Their creativity and attention to detail is simply amazing!' },
                { name: 'Rahul Verma', loc: 'Delhi NCR', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750281/forever_dreams/ejiuhe9ubhjfutap3fqo.png', text: 'Professional team, on-time delivery and excellent execution. Highly recommended for interior design!' },
                { name: 'Anjali Mehta', loc: 'Greater Noida', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750282/forever_dreams/lcfnjoclfpzb6cydrqr6.jpg', text: 'They understood our needs perfectly and designed a space that feels just right. Thank you Glossix!' },
                { name: 'Sameer Desai', loc: 'Noida Ext.', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750283/forever_dreams/v1vxolsyl51huvvkcce2.jpg', text: 'The 3D visualizations were spot on. What we saw is exactly what we got. Brilliant work!' },
                { name: 'Kavita Singh', loc: 'Gurugram', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750284/forever_dreams/nzhpn6xfmrollx8cvube.jpg', text: 'Our modular kitchen is not only beautiful but incredibly functional. Glossix truly knows their craft.' },
                { name: 'Rohan Kapoor', loc: 'Ghaziabad', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750285/forever_dreams/iof9kib7kemgfxrazk73.jpg', text: 'From concept to execution, the process was seamless. The turnkey solution saved us so much time.' },
                { name: 'Pooja Sharma', loc: 'Noida', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750280/forever_dreams/r1cyx1d0v4l0truhwxy5.jpg', text: 'Glossix Design transformed our house into a dream home. Their creativity and attention to detail is simply amazing!' },
                { name: 'Rahul Verma', loc: 'Delhi NCR', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750281/forever_dreams/ejiuhe9ubhjfutap3fqo.png', text: 'Professional team, on-time delivery and excellent execution. Highly recommended for interior design!' },
                { name: 'Anjali Mehta', loc: 'Greater Noida', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750282/forever_dreams/lcfnjoclfpzb6cydrqr6.jpg', text: 'They understood our needs perfectly and designed a space that feels just right. Thank you Glossix!' },
                { name: 'Sameer Desai', loc: 'Noida Ext.', img: 'https://res.cloudinary.com/fnrtbqfx/image/upload/v1790750283/forever_dreams/v1vxolsyl51huvvkcce2.jpg', text: 'The 3D visualizations were spot on. What we saw is exactly what we got. Brilliant work!' }
              ].map((test, idx) => (
                <div key={idx} className={styles.testCard}>
                  <div className={styles.testCardContent}>
                    <div className={styles.testCardTop}>
                      <FaQuoteLeft className={styles.quoteIcon} />
                      <div className={styles.testUser}>
                        <img src={test.img} alt={test.name} loading="lazy" className={styles.testUserImg} />
                      </div>
                    </div>
                    <div className={styles.stars}>
                      <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                    </div>
                    <p className={styles.testText}>{test.text}</p>
                    <div className={styles.testUserInfo}>
                      <h5 className={styles.testUserName}>{test.name}</h5>
                      <span className={styles.testUserLoc}>- {test.loc}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE ROOM ── */}
      <section id="shop-the-look" className={styles.interactiveRoomSection}>
        <div className={styles.interactiveRoomHeader}>
          <span className={styles.sectionLabelColored}>EXPLORE THE DETAILS</span>
          <h2 className={styles.sectionTitleDark}>Shop The Look</h2>
        </div>
        <div className={styles.interactiveImageWrap}>
          <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" alt="Interactive Room" loading="lazy" className={styles.interactiveImg} />
        </div>
      </section>

      {/* ── SERVICE CITIES & PRICING GUIDES HUB (SEO INTERNAL LINKS) ── */}
      <section style={{ padding: '3rem 1.25rem 0.5rem', background: '#f8f9fa' }}>
        <div className={styles.container} style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div className={styles.sectionHeaderCentered} style={{ marginBottom: '1.5rem' }}>
            <span className={styles.sectionLabelColored}>NCR COVERAGE &amp; BUDGET GUIDES</span>
            <h2 className={styles.sectionTitleDark} style={{ fontSize: 'clamp(1.35rem, 2.2vw, 1.9rem)' }}>Explore City Services &amp; Interior Cost Guides</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.85rem' }}>
            {[
              { label: 'Interior Designer in Noida', href: '/interior-designer-in-noida' },
              { label: 'Interior Designer in Greater Noida', href: '/interior-designer-in-greater-noida' },
              { label: 'Noida Extension (Greater Noida West)', href: '/interior-designer-in-noida-extension' },
              { label: '2BHK / 3BHK Cost Guide (Noida)', href: '/interior-design-cost-in-noida' },
              { label: 'Modular Kitchen Price Per Sq Ft', href: '/modular-kitchen-price-noida' },
              { label: 'Interior Designer in Delhi NCR', href: '/interior-designer-in-delhi-ncr' },
              { label: 'Interior Designer in Ghaziabad', href: '/interior-designer-in-ghaziabad' },
              { label: 'Interior Designer in Gurugram', href: '/interior-designer-in-gurugram' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.9rem 1.1rem',
                  background: '#ffffff',
                  borderRadius: '10px',
                  border: '1px solid rgba(185, 142, 70, 0.3)',
                  color: '#011728',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  textDecoration: 'none',
                  boxShadow: '0 3px 10px rgba(1,23,40,0.04)',
                }}
              >
                <span>{item.label}</span>
                <FiArrowRight color="#b98e46" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaContainer}>
          <div className={styles.ctaBanner}>
            <div className={styles.ctaLeft}>
              <div className={styles.ctaChairIcon}>🪑</div>
            </div>
            <div className={styles.ctaCenter}>
              <h2 className={styles.ctaTitle}>Let&apos;s Create Something Beautiful Together!</h2>
              <p className={styles.ctaDesc}>Book a free consultation with our design experts.</p>
            </div>
            <div className={styles.ctaRight}>
              <button
                type="button"
                onClick={() => openQuote('Free Home Consultation')}
                className={styles.ctaBtnWhite}
                style={{ border: 'none', cursor: 'pointer' }}
              >
                BOOK FREE CONSULTATION <FiArrowRight />
              </button>
            </div>
          </div>
        </div>
      </section>

      {selectedProject && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}
          onClick={() => setSelectedProject(null)}
        >
          <button
            style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', zIndex: 10000 }}
            onClick={() => setSelectedProject(null)}
          >
            <FiX size={40} />
          </button>

          <div style={{ position: 'relative', width: '90%', maxWidth: '1000px', height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
            {selectedProject.images && selectedProject.images.length > 1 && (
              <button
                onClick={prevImage}
                style={{ position: 'absolute', left: '10px', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', color: 'white', padding: '15px', cursor: 'pointer', zIndex: 10 }}
              >
                <FiChevronLeft size={30} />
              </button>
            )}

            <img
              src={selectedProject.images ? selectedProject.images[sliderIndex] : selectedProject.image}
              alt={selectedProject.title || 'Project Image'}
              style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', borderRadius: '8px' }}
            />

            {selectedProject.images && selectedProject.images.length > 1 && (
              <button
                onClick={nextImage}
                style={{ position: 'absolute', right: '10px', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', color: 'white', padding: '15px', cursor: 'pointer', zIndex: 10 }}
              >
                <FiChevronRight size={30} />
              </button>
            )}
          </div>

          <div style={{ color: '#fff', marginTop: '20px', fontSize: '1.1rem', fontWeight: 'bold', textAlign: 'center', padding: '0 1rem' }}>
            {selectedProject.title}
          </div>
        </div>
      )}
    </div>
  );
}
