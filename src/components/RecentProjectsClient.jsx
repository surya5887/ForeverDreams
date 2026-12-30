'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { db } from '../lib/firebase';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import {
  FiChevronRight,
  FiArrowRight,
  FiX,
  FiChevronLeft,
  FiVolume2,
  FiVolumeX,
  FiExternalLink,
} from 'react-icons/fi';
import { FaTag } from 'react-icons/fa';
import styles from '../app/recent-projects/page.module.css';
import fallbackGlossixMedia from '../app/recent-projects/glossix_media.json';
import GlossixVideoThumb from './GlossixVideoThumb';
import { getOptimizedImageUrl, getOptimizedVideoUrl } from '../lib/mediaOptimize';

const FILTERS = ['Glossix Gallery', 'Residential', 'Commercial'];

export default function RecentProjectsClient({ initialMedia = [] }) {
  const [activeFilter, setActiveFilter] = useState('Glossix Gallery');
  const [mediaSubFilter, setMediaSubFilter] = useState('all'); // 'all' | 'video' | 'image'
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [sliderIndex, setSliderIndex] = useState(0);

  const [glossixMedia, setGlossixMedia] = useState(
    initialMedia.length > 0 ? initialMedia : fallbackGlossixMedia
  );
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
      const mediaType = searchParams.get('media');
      if (mediaType === 'video' || mediaType === 'image') {
        setMediaSubFilter(mediaType);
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
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          fetched.push({ id: docSnap.id, ...data, image: data.imageUrl || data.image });
        });

        if (fetched.length === 0) {
          setProjects([]);
        } else {
          setProjects(
            fetched.map((p) => ({
              ...p,
              images: p.images && p.images.length > 0 ? p.images : p.image ? [p.image] : [],
            }))
          );
        }

        const fetchedGallery = gallerySnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (Number(a.order) ?? 999999) - (Number(b.order) ?? 999999));

        if (metaSnap.exists() || fetchedGallery.length > 0) {
          setGlossixMedia(fetchedGallery);
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const displayedGlossixMedia = useMemo(() => {
    if (mediaSubFilter === 'all') return glossixMedia;
    if (mediaSubFilter === 'video') return glossixMedia.filter((m) => m.type === 'video');
    return glossixMedia.filter((m) => m.type !== 'video');
  }, [glossixMedia, mediaSubFilter]);

  const mediaCounts = useMemo(() => {
    const videos = glossixMedia.filter((m) => m.type === 'video').length;
    const photos = glossixMedia.length - videos;
    return { total: glossixMedia.length, videos, photos };
  }, [glossixMedia]);

  const filteredProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((p) => p.category === activeFilter);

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
    if (displayedGlossixMedia.length === 0) return;
    const newIndex = mediaIndex >= displayedGlossixMedia.length - 1 ? 0 : mediaIndex + 1;
    const item = displayedGlossixMedia[newIndex];
    setMediaIndex(newIndex);
    setSelectedMedia(item);
    setIsModalMuted(!item?.hasAudio);
    setIsVideoLoading(item?.type === 'video');
  };

  const prevMedia = (e) => {
    e?.stopPropagation();
    if (displayedGlossixMedia.length === 0) return;
    const newIndex = mediaIndex <= 0 ? displayedGlossixMedia.length - 1 : mediaIndex - 1;
    const item = displayedGlossixMedia[newIndex];
    setMediaIndex(newIndex);
    setSelectedMedia(item);
    setIsModalMuted(!item?.hasAudio);
    setIsVideoLoading(item?.type === 'video');
  };

  return (
    <div className={styles.page}>
      <section className={styles.heroBanner}>
        <div className={styles.heroOverlay}></div>
        <div className={styles.heroContent}>
          <span className={styles.heroLabel}>OUR PORTFOLIO</span>
          <h1 className={styles.heroTitle}>Our Recent Projects</h1>
          <p className={styles.heroSubtitle}>
            Take a look at our latest completed interior design projects and real site walkthrough videos across Noida, Greater Noida, and Delhi NCR.
          </p>
          <nav className={styles.breadcrumb}>
            <Link href="/">Home</Link>
            <FiChevronRight />
            <span>Recent Projects</span>
          </nav>
        </div>
      </section>

      <section className={styles.filterSection}>
        <div className={styles.container}>
          <div className={styles.filterTabs}>
            {FILTERS.map((filter) => (
              <button
                key={filter}
                className={`${styles.filterTab} ${activeFilter === filter ? styles.filterActive : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {activeFilter === 'Glossix Gallery' && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              {[
                { key: 'all', label: `All Media (${mediaCounts.total})` },
                { key: 'video', label: `Site Videos (${mediaCounts.videos})` },
                { key: 'image', label: `Photos (${mediaCounts.photos})` },
              ].map((sf) => (
                <button
                  key={sf.key}
                  type="button"
                  onClick={() => setMediaSubFilter(sf.key)}
                  style={{
                    padding: '0.45rem 1rem',
                    borderRadius: '999px',
                    border: mediaSubFilter === sf.key ? '1px solid #b98e46' : '1px solid #cbd5e1',
                    background: mediaSubFilter === sf.key ? '#011728' : '#ffffff',
                    color: mediaSubFilter === sf.key ? '#f3d082' : '#334155',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {sf.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={styles.projectsSection}>
        <div className={styles.container}>
          {activeFilter === 'Glossix Gallery' ? (
            <div className={styles.glossixMediaGrid}>
              {displayedGlossixMedia.map((media, i) => {
                const isVideo = media.type === 'video';
                const watchHref =
                  isVideo && media.id && !String(media.id).startsWith('fallback-')
                    ? `/project-video/${encodeURIComponent(media.id)}`
                    : null;

                return (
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
                    {isVideo ? (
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
                        alt={media.title || 'Glossix Design Completed Interior Photo'}
                        loading={i < 6 ? 'eager' : 'lazy'}
                        decoding="async"
                        className={styles.glossixThumb}
                      />
                    )}

                    {(media.title || watchHref) && (
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 0,
                          padding: '1.75rem 0.75rem 0.65rem',
                          background: 'linear-gradient(to top, rgba(1, 15, 28, 0.92) 0%, rgba(1, 15, 28, 0.55) 60%, transparent 100%)',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          pointerEvents: 'auto',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          {media.title && (
                            <div
                              style={{
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                lineHeight: 1.3,
                                color: '#f8fafc',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {media.title}
                            </div>
                          )}
                          {(media.location || media.category) && (
                            <div style={{ fontSize: '0.7rem', color: '#f3d082', fontWeight: 600, marginTop: '2px' }}>
                              {[media.location, media.category].filter(Boolean).join(' • ')}
                            </div>
                          )}
                        </div>
                        {watchHref && (
                          <Link
                            href={watchHref}
                            onClick={(e) => e.stopPropagation()}
                            title="Open dedicated shareable video page"
                            style={{
                              flexShrink: 0,
                              padding: '4px 8px',
                              borderRadius: '6px',
                              background: 'rgba(185, 142, 70, 0.25)',
                              border: '1px solid rgba(243, 208, 130, 0.55)',
                              color: '#f3d082',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                            }}
                          >
                            Page <FiExternalLink size={10} />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : isLoading ? (
            <p style={{ textAlign: 'center', padding: '3rem 0', color: '#666' }}>Loading projects...</p>
          ) : (
            <div className={styles.projectsGrid}>
              {filteredProjects.map((project, i) => (
                <div key={project.id} className={styles.projectCard} style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className={styles.projectImageWrap}>
                    <img
                      src={project.images && project.images[0] ? project.images[0] : project.image}
                      alt={project.title}
                      className={styles.projectImage}
                    />
                    {project.category && (
                      <span className={styles.categoryBadge}>
                        <FaTag /> {project.category}
                      </span>
                    )}
                  </div>
                  <div className={styles.projectInfo}>
                    <h3 className={styles.projectTitle}>{project.title}</h3>
                    <div style={{ marginTop: '1rem' }}>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedProject(project);
                          setSliderIndex(0);
                        }}
                        style={{
                          display: 'inline-block',
                          textAlign: 'center',
                          border: 'none',
                          cursor: 'pointer',
                          width: '100%',
                          padding: '0.8rem',
                          borderRadius: '4px',
                          backgroundColor: '#b98e46',
                          color: '#fff',
                          fontWeight: 'bold',
                          fontSize: '0.9rem',
                        }}
                      >
                        More Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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

          <div style={{ color: '#fff', marginTop: '20px', fontSize: '1.2rem', fontWeight: 'bold' }}>
            {selectedProject.title}
          </div>
        </div>
      )}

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

          <div style={{ position: 'relative', width: '90%', maxWidth: '1000px', height: '76vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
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
                  src={getOptimizedVideoUrl(selectedMedia.url, {
                    isEditedShowcase: Boolean(selectedMedia.isEditedShowcase),
                    rawPhoneUpload: Boolean(selectedMedia.rawPhoneUpload),
                  })}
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
                  style={{ maxHeight: '74vh', maxWidth: '100%', outline: 'none', borderRadius: '8px', boxShadow: '0 10px 40px rgba(185, 142, 70, 0.3)', cursor: 'pointer' }}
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
                alt={selectedMedia.title || 'Glossix Fullscreen'}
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

          <div style={{ color: '#b98e46', marginTop: '16px', fontSize: '1.05rem', fontWeight: 'bold', textAlign: 'center', padding: '0 1rem' }}>
            {selectedMedia.title ? `${selectedMedia.title} — ` : ''}Glossix Gallery - {mediaIndex + 1} / {displayedGlossixMedia.length}
          </div>

          {selectedMedia.type === 'video' && selectedMedia.id && !String(selectedMedia.id).startsWith('fallback-') && (
            <Link
              href={`/project-video/${encodeURIComponent(selectedMedia.id)}`}
              onClick={(e) => e.stopPropagation()}
              style={{
                marginTop: '10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '999px',
                border: '1px solid rgba(243, 208, 130, 0.6)',
                background: 'rgba(1, 23, 40, 0.9)',
                color: '#f3d082',
                fontSize: '0.82rem',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Open Full Video Page &amp; Share Link <FiArrowRight size={13} />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
