import React, { useEffect, useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import { api } from '../api';
import { useLanguage } from '../LanguageContext';
import profile1 from '../assets/g9.jpg';
import profile2 from '../assets/g10.jpg';
import profile3 from '../assets/g11.jpg';
import profile4 from '../assets/g12.jpg';
import profile5 from '../assets/g7.jpg';
import profile7 from '../assets/g8.jpg';
import profile8 from '../assets/g1.jpg';
import profile9 from '../assets/g3.jpg';
import profile10 from '../assets/profile5.png';
const galleryStyles = `
  .gallery-section {
    background-color: #ffffff;
    color: #121214;
    padding: 88px 0;
  }

  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
    gap: 24px;
  }

  .gallery-item {
    position: relative;
    border-radius: 12px;
    overflow: hidden;
    background: #f4f4f6;
    aspect-ratio: 4 / 3;
    cursor: pointer;
  }

  .gallery-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }

  .gallery-item:hover .gallery-image {
    transform: scale(1.05);
  }

  .gallery-see-more {
    display: none;
  }

  /* Lightbox Modal */
  .lightbox-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(12, 12, 14, 0.92);
    backdrop-filter: blur(8px);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .lightbox-content {
    position: relative;
    max-width: 900px;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .lightbox-img {
    max-width: 100%;
    max-height: 75vh;
    border-radius: 8px;
    object-fit: contain;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
  }

  .lightbox-caption {
    margin-top: 16px;
    text-align: center;
    color: #ffffff;
  }

  .lightbox-caption h4 {
    font-size: 20px;
    font-weight: 800;
    text-transform: uppercase;
    margin: 0 0 4px;
  }

  .lightbox-caption p {
    font-size: 13px;
    color: #a1a1aa;
    margin: 0;
  }

  .lightbox-close {
    position: absolute;
    top: -44px;
    right: 0;
    background: transparent;
    border: none;
    color: #ffffff;
    font-size: 28px;
    cursor: pointer;
  }

  .lightbox-nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #ffffff;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .lightbox-nav:hover {
    background: var(--primary-color, #ffb800);
    color: #121214;
  }

  .lightbox-prev {
    left: -60px;
  }

  .lightbox-next {
    right: -60px;
  }

  @media (max-width: 768px) {
    .gallery-grid:not(.expanded) .gallery-item:nth-child(n + 4) {
      display: none;
    }

    .gallery-see-more {
      display: block;
      width: fit-content;
      margin: 24px auto 0;
      padding: 10px 22px;
      border: 0;
      border-radius: 6px;
      background: var(--primary-color, #ffb800);
      color: #ffffff;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }

    .lightbox-prev { left: 10px; }
    .lightbox-next { right: 10px; }
  }
`;

const galleryItemsData = [
  {
    id: 1,
    image: profile1,
  },
  {
    id: 2,
    image: profile2,
  },
  {
    id: 3,
    image: profile3,
  },
  {
    id: 4,
    image: profile4,
   
  },
  {
    id: 5,
    image: profile5,
  
  },
  {
    id: 6,
    image: profile7,
   
  }
  , {
    id: 7,
    image: profile10,
   
  },
  {
    id: 8,
    image: profile8,
  
  },
  {
    id: 9,
    image: profile9,
   
  }
];

export default function GallerySection() {
  const { t } = useLanguage();
  const [galleryItems, setGalleryItems] = useState(galleryItemsData);
  const [galleryWarning, setGalleryWarning] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showAllImages, setShowAllImages] = useState(false);

  useEffect(() => {
    let active = true;

    const loadGallery = async () => {
      try {
        const items = await api.getGallery();
        if (!Array.isArray(items) || items.length === 0) {
          if (active) {
            setGalleryWarning('No gallery images are saved in the database. Showing built-in images.');
          }
          return;
        }

        if (active) {
          setGalleryItems(items);
          setGalleryWarning('');
        }
      } catch (error) {
        console.error('Failed to load gallery images:', error);
        if (active) {
          setGalleryWarning('Could not load live gallery images. Showing built-in images.');
        }
      }
    };

    loadGallery();
    return () => {
      active = false;
    };
  }, []);

  const handleNext = () => {
    setLightboxIndex((prev) => (prev + 1) % galleryItems.length);
  };

  const handlePrev = () => {
    setLightboxIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
  };

  const activeLightboxItem = lightboxIndex !== null ? galleryItems[lightboxIndex] : null;

  return (
    <section className="section gallery-section">
      <style>{galleryStyles}</style>

      <div className="container">
        <SectionTitle
          subtitle={t('OUR ATMOSPHERE')}
          title={t('INSIDE SWEATBOX APG')}
          centered
        />

        {galleryWarning && (
          <p className="api-status-message" role="status">{t(galleryWarning)}</p>
        )}

        {/* Gallery Grid */}
        <div id="gallery-grid" className={`gallery-grid ${showAllImages ? 'expanded' : ''}`}>
          {galleryItems.map((item, idx) => (
            <div
              key={item.id}
              className="gallery-item"
              onClick={() => setLightboxIndex(idx)}
            >
              <img
                src={item.image}
                alt={item.title ? t(item.title) : t('SweatBox Gym')}
                className="gallery-image"
                loading="lazy"
              />
            </div>
          ))}
        </div>
        {galleryItems.length > 3 && (
          <button
            type="button"
            className="gallery-see-more"
            aria-controls="gallery-grid"
            aria-expanded={showAllImages}
            onClick={() => setShowAllImages((showingAll) => !showingAll)}
          >
            {t(showAllImages ? 'Show Less' : 'See More')}
          </button>
        )}

        {/* Lightbox Modal */}
        {activeLightboxItem && (
          <div className="lightbox-backdrop" onClick={() => setLightboxIndex(null)}>
            <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setLightboxIndex(null)}
                aria-label={t('Close')}
              >
                ✕
              </button>

              <button
                type="button"
                className="lightbox-nav lightbox-prev"
                onClick={handlePrev}
                aria-label={t('Previous')}
              >
                ‹
              </button>

              <img
                src={activeLightboxItem.image}
                alt={activeLightboxItem.title ? t(activeLightboxItem.title) : t('SweatBox Gym')}
                className="lightbox-img"
              />

              <div className="lightbox-caption">
                {activeLightboxItem.title && <h4>{t(activeLightboxItem.title)}</h4>}
                {activeLightboxItem.description && <p>{t(activeLightboxItem.description)}</p>}
              </div>

              <button
                type="button"
                className="lightbox-nav lightbox-next"
                onClick={handleNext}
                aria-label={t('Next')}
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}