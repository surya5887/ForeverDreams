'use client';

import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import styles from '../../app/legal.module.css';

export default function LegalContactInfo() {
  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'settings', 'general');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSiteSettings(docSnap.data());
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, []);

  return (
    <div className={styles.contactInfo}>
      <p>Glossix Design Private Limited (GSTIN: 09CCAPA4733J2ZR)</p>
      <p>Village-Jalpura, Nearby SD International School, Greater Noida, Gautam Budh Nagar, Uttar Pradesh 201318</p>
      <p>Email: <a href="mailto:Glossixdesign981@gmail.com" style={{color: 'var(--color-accent)'}}>Glossixdesign981@gmail.com</a></p>
      <p>Phone: {siteSettings?.phone || '+91 9540005981'}</p>
    </div>
  );
}
