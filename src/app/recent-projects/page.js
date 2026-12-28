'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { db } from '../../lib/firebase';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { FiChevronRight, FiMapPin, FiArrowRight, FiX, FiChevronLeft, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { FaTag, FaPlayCircle } from 'react-icons/fa';
import { useQuoteContext } from '@/context/QuoteContext';
import styles from './page.module.css';
import fallbackGlossixMedia from './glossix_media.json';
import GlossixVideoThumb from '../../components/GlossixVideoThumb';
import { getOptimizedImageUrl } from '../../lib/mediaOptimize';

const FILTERS = ['Glossix Gallery', 'Residential', 'Commercial'];

export default function RecentProjectsPage() {
  const [activeFilter, setActiveFilter] = useState('Glossix Gallery');
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [sliderIndex, setSliderIndex] = useState(0);
  
  // For Glossix Gallery specifically
  const [glossixMedia, setGlossixMedia] = useState(fallbackGlossixMedia);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [isModalMuted, setIsModalMuted] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const category = searchParams.get('category');
      if (category && FILTERS.includes(category)) {
        setActiveFilter(category);
      }
    }
  }, []);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const [snap, gallerySnap, metaSnap] = await Promise.all([
          getDocs(collection(db, 'recentProjects')),
          getDocs(collection(db, 'glossixGallery')),
          getDoc(doc(db, 'settings', 'glossixGalleryMeta')),
        ]);

        const fetched = [];
        snap.forEach(docSnap => {
          const data = docSnap.data();
          fetched.push({ id: docSnap.id, ...data, image: data.imageUrl || data.image });
        });
        
        if (fetched.length === 0) {
          setProjects([]);
        } else {
          setProjects(fetched.map(p => ({
            ...p,
            images: p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : [])
          })));
        }

        const fetchedGallery = gallerySnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (Number(a.order) ?? 999999) - (Number(b.order) ?? 999999));

        if (metaSnap.exists() || fetchedGallery.length > 0) {
          setGlossixMedia(fetchedGallery);
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter(p => p.category === activeFilter);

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

  const nextMedia = (e) => {
    e?.stopPropagation();
    const newIndex = mediaIndex === glossixMedia.length - 1 ? 0 : mediaIndex + 1;
    const item = glossixMedia[newIndex];
    setMediaIndex(newIndex);
    setSelectedMedia(item);
    setIsModalMuted(!item?.hasAudio);
    setIsVideoLoading(true);
  };

  const prevMedia = (e) => {
    e?.stopPropagation();
    const newIndex = mediaIndex === 0 ? glossixMedia.length - 1 : mediaIndex - 1;
    const item = glossixMedia[newIndex];
    setMediaIndex(newIndex);
    setSelectedMedia(item);
    setIsModalMuted(!item?.hasAudio);
    setIsVideoLoading(true);
  };

  return (
    <div className={styles.page}>
      {/* Hero Banner */}
      <section className={styles.heroBanner}>
        <div className={styles.heroOverlay}></div>
        <div className={styles.heroContent}>
          <span className={styles.heroLabel}>OUR PORTFOLIO</span>
          <h1 className={styles.heroTitle}>Our Recent Projects</h1>
          <p className={styles.heroSubtitle}>Take a look at our latest completed interior design projects across residential and commercial spaces.</p>
          <nav className={styles.breadcrumb}>
            <Link href="/">Home</Link>
            <FiChevronRight />
            <span>Recent Projects</span>
          </nav>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className={styles.filterSection}>
        <div className={styles.container}>
          <div className={styles.filterTabs}>
            {FILTERS.map(filter => (
              <button
                key={filter}
                className={`${styles.filterTab} ${activeFilter === filter ? styles.filterActive : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className={styles.projectsSection}>
        <div className={styles.container}>
          {activeFilter === 'Glossix Gallery' ? (
             <div className={styles.glossixMediaGrid}>
                {glossixMedia.map((media, i) => (
                  <div
                    key={media.id || media.url || i}
                    className={styles.glossixMediaItem}
                    onClick={() => {
                      setMediaIndex(i);
                      setSelectedMedia(media);
                      setIsModalMuted(!media?.hasAudio);
                      setIsVideoLoading(media?.type === 'video');
                    }}
                  >
                    {media.type === 'video' ? (
                      <GlossixVideoThumb
                        url={media.url}
                        title={media.title}
                        hasAudio={Boolean(media.hasAudio)}
                        eager={i < 6}
                        thumbClassName={styles.glossixThumb}
                        playBtnClassName={styles.glossixPlayBtn}
                      />
                    ) : (
                      <img
                        src={getOptimizedImageUrl(media.url, 640)}
                        alt={media.title || "Glossix Gallery"}
                        loading={i < 6 ? "eager" : "lazy"}
                        decoding="async"
                        className={styles.glossixThumb}
                      />
                    )}
                  </div>
                ))}
             </div>
          ) : (
            isLoading ? (
              <p style={{ textAlign: 'center', padding: '3rem 0', color: '#666' }}>Loading projects...</p>
            ) : (
              <div className={styles.projectsGrid}>
                {filteredProjects.map((project, i) => (
                  <div key={project.id} className={styles.projectCard} style={{ animationDelay: `${i * 0.1}s` }}>
                    <div className={styles.projectImageWrap}>
                      <img src={project.images && project.images[0] ? project.images[0] : project.image} alt={project.title} className={styles.projectImage} />
                      {project.category && (
                        <span className={styles.categoryBadge}>
                          <FaTag /> {project.category}
                        </span>
                      )}
                    </div>
                    <div className={styles.projectInfo}>
                      <h3 className={styles.projectTitle}>{project.title}</h3>
                      <div style={{ marginTop: '1rem' }}>
                        <button onClick={(e) => { e.preventDefault(); setSelectedProject(project); setSliderIndex(0); }} style={{display: 'inline-block', textAlign: 'center', border: 'none', cursor: 'pointer', width: '100%', padding: '0.8rem', borderRadius: '4px', backgroundColor: '#b98e46', color: '#fff', fontWeight: 'bold', fontSize: '0.9rem'}}>
                          More Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </section>

      {/* Modal for Normal Project Images Slider */}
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
              alt="Project Image" 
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
          
          <div style={{ color: '#fff', marginTop: '20px', fontSize: '1.2rem', fontWeight: 'bold' }}>
            {selectedProject.title}
          </div>
        </div>
      )}

      {/* Modal for Glossix Gallery (Images + Videos) */}
      {selectedMedia && (
        <div 
          style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.95)', zIndex: 9999,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}
          onClick={() => setSelectedMedia(null)}
        >
          <button 
            style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', zIndex: 10000 }}
            onClick={() => setSelectedMedia(null)}
          >
            <FiX size={40} />
          </button>
          
          <div style={{ position: 'relative', width: '90%', maxWidth: '1000px', height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={prevMedia} 
              style={{ position: 'absolute', left: '0px', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', color: 'white', padding: '15px', cursor: 'pointer', zIndex: 10 }}
            >
              <FiChevronLeft size={30} />
            </button>

            {selectedMedia.type === 'video' ? (
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', maxHeight: '100%', maxWidth: '100%' }}>
                {isVideoLoading && <div className={styles.videoSpinner}></div>}
                <video 
                  key={selectedMedia.url}
                  src={selectedMedia.url} 
                  autoPlay 
                  preload="auto"
                  muted={!selectedMedia.hasAudio || isModalMuted}
                  controls={Boolean(selectedMedia.hasAudio)}
                  loop
                  playsInline
                  onWaiting={() => setIsVideoLoading(true)}
                  onPlaying={() => setIsVideoLoading(false)}
                  onCanPlay={() => setIsVideoLoading(false)}
                  onLoadedData={(e) => {
                    const vid = e.currentTarget;
                    if (vid.paused) {
                      vid.play().catch(() => {
                        vid.muted = true;
                        setIsModalMuted(true);
                        vid.play().catch(() => {});
                      });
                    }
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!selectedMedia.hasAudio) {
                      e.target.paused ? e.target.play() : e.target.pause();
                    }
                  }}
                  style={{ maxHeight: '78vh', maxWidth: '100%', outline: 'none', borderRadius: '8px', boxShadow: '0 10px 40px rgba(185, 142, 70, 0.3)', cursor: 'pointer' }} 
                />
                {selectedMedia.hasAudio && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsModalMuted((prev) => !prev);
                    }}
                    title={isModalMuted ? 'Unmute Music' : 'Mute'}
                    style={{
                      position: 'absolute',
                      top: '14px',
                      right: '14px',
                      background: 'rgba(13, 24, 37, 0.85)',
                      color: '#f3d082',
                      border: '1px solid #d4af37',
                      borderRadius: '999px',
                      padding: '8px 14px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      zIndex: 12,
                    }}
                  >
                    {isModalMuted ? <FiVolumeX size={16} /> : <FiVolume2 size={16} />}
                    {isModalMuted ? 'Tap for Sound' : 'Sound On'}
                  </button>
                )}
              </div>
            ) : (
              <img 
                src={getOptimizedImageUrl(selectedMedia.url, 1600)} 
                alt={selectedMedia.title || "Glossix Fullscreen"} 
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 10px 40px rgba(185, 142, 70, 0.3)' }} 
              />
            )}

            <button 
              onClick={nextMedia} 
              style={{ position: 'absolute', right: '0px', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', color: 'white', padding: '15px', cursor: 'pointer', zIndex: 10 }}
            >
              <FiChevronRight size={30} />
            </button>
          </div>
          
          <div style={{ color: '#b98e46', marginTop: '20px', fontSize: '1.2rem', fontWeight: 'bold', textAlign: 'center' }}>
             {selectedMedia.title ? `${selectedMedia.title} — ` : ''}Glossix Gallery - {mediaIndex + 1} / {glossixMedia.length}
          </div>
        </div>
      )}

    </div>
  );
}
