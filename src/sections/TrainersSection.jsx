import React, { useEffect, useState, useRef } from 'react';
import SectionTitle from '../components/SectionTitle';
import { api } from '../api';
import { trainersData } from '../data/trainers';
import { useLanguage } from '../LanguageContext';

export default function TrainersSection() {
  const { t } = useLanguage();
  const [trainers, setTrainers] = useState(trainersData);
  const [hoveredId, setHoveredId] = useState(null);
  const trackRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.getTrainers()
      .then((records) => {
        if (!active || records.length === 0) return;
        setTrainers(records.map((trainer) => ({
          ...trainer,
          id: trainer._id,
          name: trainer.fullName,
          branch: {
            bole: 'Bole',
            bisrate: 'Bisrate Gebriel / Sarbet',
            summit: 'Summit'
          }[trainer.branchKey] || trainer.branchKey,
          image: trainer.imageUrl || '',
          specialties: trainer.specializations || []
        })));
      })
      .catch((error) => {
        console.error('Unable to load published trainer profiles:', error);
      });
    return () => { active = false; };
  }, []);

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = trackRef.current.clientWidth * 0.75;
    trackRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <SectionTitle
          subtitle="Our Trainers"
          title="The people behind the progress"
          centered
        />

        {/* Carousel Wrapper + Scroll Buttons */}
        <div style={styles.carouselWrapper}>
          <button
            type="button"
            aria-label={t('Scroll trainers left')}
            onClick={() => handleScroll('left')}
            style={{ ...styles.navBtn, ...styles.navBtnLeft }}
          >
            ‹
          </button>

          <div ref={trackRef} className="trainer-carousel-track" style={styles.trainersRow}>
            {trainers.map((trainer) => {
              const isHovered = hoveredId === trainer.id;
              return (
                <article
                  key={trainer.id}
                  className="trainer-carousel-card"
                  style={styles.trainerCard}
                  tabIndex={0}
                  onMouseEnter={() => setHoveredId(trainer.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <div className="trainer-carousel-image" style={styles.trainerImageBox}>
                    {trainer.image && (
                      <img
                        src={trainer.image}
                        alt={trainer.name}
                        style={{
                          ...styles.trainerImage,
                          ...(isHovered ? styles.trainerImageHover : {}),
                        }}
                      />
                    )}
                  </div>
                  <div style={styles.trainerInfo}>
                    <h3 style={styles.trainerName}>{trainer.name}</h3>
                    <p style={styles.trainerMeta}>
                      <span>{t(trainer.role)}</span>
                      {trainer.specialties?.length > 0 && (
                        <>
                          <span style={styles.dotSeparator}>•</span>
                          <span>{trainer.specialties.map((specialty) => t(specialty)).join(' · ')}</span>
                        </>
                      )}
                    </p>
                    {trainer.branch && <p style={styles.trainerBranch}>{trainer.branch}</p>}
                    {trainer.bio && <p style={styles.trainerBio}>{trainer.bio}</p>}
                    {trainer.qualifications?.length > 0 && (
                      <p style={styles.trainerQualifications}>
                        {trainer.qualifications.map((qualification) => t(qualification)).join(' · ')}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            aria-label={t('Scroll trainers right')}
            onClick={() => handleScroll('right')}
            style={{ ...styles.navBtn, ...styles.navBtnRight }}
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: {
    backgroundColor: '#0d0d0d',
    color: '#ffffff',
    padding: '60px 20px',
    textAlign: 'center',
  },
  container: {
    maxWidth: '1320px',
    margin: '0 auto',
  },
  carouselWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    marginTop: '36px',
  },
  trainersRow: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: '20px',
    overflowX: 'auto',
    scrollBehavior: 'smooth',
    scrollbarWidth: 'none', // Firefox
    msOverflowStyle: 'none', // IE/Edge
    width: '100%',
    padding: '4px 2px',
  },
  navBtn: {
    position: 'absolute',
    top: '38%',
    transform: 'translateY(-50%)',
    zIndex: 2,
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(13, 13, 13, 0.85)',
    color: '#ffffff',
    fontSize: '1.5rem',
    lineHeight: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
  },
  navBtnLeft: {
    left: '8px',
  },
  navBtnRight: {
    right: '8px',
  },
  trainerCard: {
    flex: '0 0 240px',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
    outline: 'none',
    cursor: 'pointer',
  },
  trainerImageBox: {
    width: '100%',
    aspectRatio: '3 / 4',
    borderRadius: '12px',
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
  trainerImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s ease',
  },
  trainerImageHover: {
    transform: 'scale(1.04)',
  },
  trainerInfo: {
    marginTop: '14px',
  },
  trainerName: {
    fontSize: '1.05rem',
    fontWeight: '600',
    color: '#ffffff',
    margin: '0 0 4px 0',
  },
  trainerMeta: {
    fontSize: '0.75rem',
    letterSpacing: '0.5px',
    color: '#888888',
    textTransform: 'uppercase',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  trainerBranch: {
    color: '#b8b6bd',
    fontSize: '0.72rem',
    margin: '6px 0 0',
  },
  trainerBio: {
    color: '#aaa9b0',
    fontSize: '0.72rem',
    lineHeight: 1.5,
    margin: '7px 0 0',
  },
  trainerQualifications: {
    color: '#ef987a',
    fontSize: '0.68rem',
    lineHeight: 1.5,
    margin: '6px 0 0',
  },
  dotSeparator: {
    fontSize: '0.6rem',
    color: '#555555',
  },
};