'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export interface PublicHomepageSettings {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  siteName: string;
  logoUrl: string;
}

const DEFAULT_PUBLIC_SETTINGS: PublicHomepageSettings = {
  phone: '919148528115',
  whatsapp: '919148528115',
  email: '',
  address: '',
  siteName: 'StudyAxis',
  logoUrl: '/images/studyaxis-logo.png',
};

export function useHomepageSettings() {
  const [settings, setSettings] = useState(DEFAULT_PUBLIC_SETTINGS);

  useEffect(() => {
    axios.get('/api/settings/homepage').then(({ data }) => {
      setSettings((current) => ({
        ...current,
        ...(data || {}),
        whatsapp: String(data?.whatsapp || current.whatsapp).replace(/\D/g, ''),
        phone: String(data?.phone || current.phone),
      }));
    }).catch(() => {});
  }, []);

  return settings;
}

