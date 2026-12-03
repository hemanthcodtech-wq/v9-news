import React, { createContext, useContext, useState, useEffect } from 'react';
import { categoryApi, breakingNewsApi, settingsApi } from './api';

export interface Category {
  id: string;
  name: string;
  path: string;
  parent_id?: string | null;
  sort_order?: number;
  is_header?: boolean;
}

export interface BreakingNews {
  id: number | string;
  text: string;
  is_active: boolean;
  created_at: string;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'andhra', name: 'ఆంధ్రప్రదేశ్', path: '/category/andhra', sort_order: 1, is_header: true },
  { id: 'telangana', name: 'తెలంగాణ', path: '/category/telangana', sort_order: 2, is_header: true },
  { id: 'politics', name: 'రాజకీయాలు', path: '/category/politics', sort_order: 3, is_header: true },
  { id: 'breaking', name: 'బ్రేకింగ్ న్యూస్', path: '/category/breaking', sort_order: 4, is_header: true },
  { id: 'crime', name: 'క్రైమ్', path: '/category/crime', sort_order: 5, is_header: true },
  { id: 'sports', name: 'క్రీడలు', path: '/category/sports', sort_order: 6, is_header: true },
  { id: 'health', name: 'ఆరోగ్యం', path: '/category/health', sort_order: 7, is_header: true },
  { id: 'latest', name: 'తాజా వార్తలు', path: '/category/latest', sort_order: 8, is_header: true },
  { id: 'movies', name: 'సినిమా', path: '/category/movies', sort_order: 9, is_header: true },
  { id: 'business', name: 'బిజినెస్', path: '/category/business', sort_order: 10, is_header: true },
  { id: 'national', name: 'జాతీయం', path: '/category/national', sort_order: 11, is_header: true },
  { id: 'international', name: 'అంతర్జాతీయం', path: '/category/international', sort_order: 12, is_header: true },
  { id: 'epaper', name: 'ఈ-పేపర్', path: '/epaper', sort_order: 13, is_header: false },

  // Telangana Subcategories (Districts)
  { id: 'ts-hyderabad', name: 'హైదరాబాద్', path: '/category/ts-hyderabad', parent_id: 'telangana', sort_order: 1 },
  { id: 'ts-warangal', name: 'వరంగల్', path: '/category/ts-warangal', parent_id: 'telangana', sort_order: 2 },
  { id: 'ts-karimnagar', name: 'కరీంనగర్', path: '/category/ts-karimnagar', parent_id: 'telangana', sort_order: 3 },
  { id: 'ts-khammam', name: 'ఖమ్మం', path: '/category/ts-khammam', parent_id: 'telangana', sort_order: 4 },
  { id: 'ts-nizamabad', name: 'నిజామాబాద్', path: '/category/ts-nizamabad', parent_id: 'telangana', sort_order: 5 },
  { id: 'ts-nalgonda', name: 'నల్గొండ', path: '/category/ts-nalgonda', parent_id: 'telangana', sort_order: 6 },
  { id: 'ts-rangareddy', name: 'రంగారెడ్డి', path: '/category/ts-rangareddy', parent_id: 'telangana', sort_order: 7 },
  { id: 'ts-medchal', name: 'మేడ్చల్ మల్కాజ్‌గిరి', path: '/category/ts-medchal', parent_id: 'telangana', sort_order: 8 },
  { id: 'ts-sangareddy', name: 'సంగారెడ్డి', path: '/category/ts-sangareddy', parent_id: 'telangana', sort_order: 9 },
  { id: 'ts-mahabubnagar', name: 'మహబూబ్ నగర్', path: '/category/ts-mahabubnagar', parent_id: 'telangana', sort_order: 10 },
  { id: 'ts-adilabad', name: 'ఆదిలాబాద్', path: '/category/ts-adilabad', parent_id: 'telangana', sort_order: 11 },
  { id: 'ts-hanumakonda', name: 'హన్మకొండ', path: '/category/ts-hanumakonda', parent_id: 'telangana', sort_order: 12 },
  { id: 'ts-siddipet', name: 'సిద్దిపేట', path: '/category/ts-siddipet', parent_id: 'telangana', sort_order: 13 },
  { id: 'ts-suryapet', name: 'సూర్యాపేట', path: '/category/ts-suryapet', parent_id: 'telangana', sort_order: 14 },
  { id: 'ts-mancherial', name: 'మంచిర్యాల', path: '/category/ts-mancherial', parent_id: 'telangana', sort_order: 15 },
  { id: 'ts-bhadradri', name: 'భద్రాద్రి కొత్తగూడెం', path: '/category/ts-bhadradri', parent_id: 'telangana', sort_order: 16 },
  { id: 'ts-jagtial', name: 'జగిత్యాల', path: '/category/ts-jagtial', parent_id: 'telangana', sort_order: 17 },
  { id: 'ts-peddapalli', name: 'పెద్దపల్లి', path: '/category/ts-peddapalli', parent_id: 'telangana', sort_order: 18 },
  { id: 'ts-sircilla', name: 'రాజన్న సిరిసిల్ల', path: '/category/ts-sircilla', parent_id: 'telangana', sort_order: 19 },
  { id: 'ts-kamareddy', name: 'కామారెడ్డి', path: '/category/ts-kamareddy', parent_id: 'telangana', sort_order: 20 },
  { id: 'ts-nirmal', name: 'నిర్మల్', path: '/category/ts-nirmal', parent_id: 'telangana', sort_order: 21 },
  { id: 'ts-medak', name: 'మెదక్', path: '/category/ts-medak', parent_id: 'telangana', sort_order: 22 },
  { id: 'ts-vikarabad', name: 'వికారాబాద్', path: '/category/ts-vikarabad', parent_id: 'telangana', sort_order: 23 },
  { id: 'ts-bhuvanagiri', name: 'యాదాద్రి భువనగిరి', path: '/category/ts-bhuvanagiri', parent_id: 'telangana', sort_order: 24 },
  { id: 'ts-jangaon', name: 'జనగామ', path: '/category/ts-jangaon', parent_id: 'telangana', sort_order: 25 },
  { id: 'ts-mahabubabad', name: 'మహబూబాబాద్', path: '/category/ts-mahabubabad', parent_id: 'telangana', sort_order: 26 },
  { id: 'ts-mulugu', name: 'ములుగు', path: '/category/ts-mulugu', parent_id: 'telangana', sort_order: 27 },
  { id: 'ts-bhupalpally', name: 'జయశంకర్ భూపాలపల్లి', path: '/category/ts-bhupalpally', parent_id: 'telangana', sort_order: 28 },
  { id: 'ts-nagarkurnool', name: 'నాగర్ కర్నూల్', path: '/category/ts-nagarkurnool', parent_id: 'telangana', sort_order: 29 },
  { id: 'ts-wanaparthy', name: 'వనపర్తి', path: '/category/ts-wanaparthy', parent_id: 'telangana', sort_order: 30 },
  { id: 'ts-gadwal', name: 'జోగులాంబ గద్వాల', path: '/category/ts-gadwal', parent_id: 'telangana', sort_order: 31 },
  { id: 'ts-narayanpet', name: 'నారాయణ్ పేట్', path: '/category/ts-narayanpet', parent_id: 'telangana', sort_order: 32 },
  { id: 'ts-asifabad', name: 'కుమురం భీమ్ ఆసిఫాబాద్', path: '/category/ts-asifabad', parent_id: 'telangana', sort_order: 33 },

  // Andhra Pradesh Subcategories (Cities & Districts)
  { id: 'ap-vijayawada', name: 'విజయవాడ', path: '/category/ap-vijayawada', parent_id: 'andhra', sort_order: 1 },
  { id: 'ap-guntur', name: 'గుంటూరు', path: '/category/ap-guntur', parent_id: 'andhra', sort_order: 2 },
  { id: 'ap-visakhapatnam', name: 'విశాఖపట్నం', path: '/category/ap-visakhapatnam', parent_id: 'andhra', sort_order: 3 },
  { id: 'ap-tirupati', name: 'తిరుపతి', path: '/category/ap-tirupati', parent_id: 'andhra', sort_order: 4 },
  { id: 'ap-kakinada', name: 'కాకినాడ', path: '/category/ap-kakinada', parent_id: 'andhra', sort_order: 5 },
  { id: 'ap-nellore', name: 'నెల్లూరు', path: '/category/ap-nellore', parent_id: 'andhra', sort_order: 6 },
  { id: 'ap-kurnool', name: 'కర్నూలు', path: '/category/ap-kurnool', parent_id: 'andhra', sort_order: 7 },
  { id: 'ap-kadapa', name: 'వైఎస్ఆర్ కడప', path: '/category/ap-kadapa', parent_id: 'andhra', sort_order: 8 },
  { id: 'ap-anantapur', name: 'అనంతపురం', path: '/category/ap-anantapur', parent_id: 'andhra', sort_order: 9 },
  { id: 'ap-chittoor', name: 'చిత్తూరు', path: '/category/ap-chittoor', parent_id: 'andhra', sort_order: 10 },
  { id: 'ap-krishna', name: 'కృష్ణా', path: '/category/ap-krishna', parent_id: 'andhra', sort_order: 11 },
  { id: 'ap-ntr', name: 'ఎన్టీఆర్', path: '/category/ap-ntr', parent_id: 'andhra', sort_order: 12 },
  { id: 'ap-east-godavari', name: 'తూర్పు గోదావరి', path: '/category/ap-east-godavari', parent_id: 'andhra', sort_order: 13 },
  { id: 'ap-west-godavari', name: 'పశ్చిమ గోదావరి', path: '/category/ap-west-godavari', parent_id: 'andhra', sort_order: 14 },
  { id: 'ap-eluru', name: 'ఏలూరు', path: '/category/ap-eluru', parent_id: 'andhra', sort_order: 15 },
  { id: 'ap-prakasam', name: 'ప్రకాశం', path: '/category/ap-prakasam', parent_id: 'andhra', sort_order: 16 },
  { id: 'ap-srikakulam', name: 'శ్రీకాకుళం', path: '/category/ap-srikakulam', parent_id: 'andhra', sort_order: 17 },
  { id: 'ap-vizianagaram', name: 'విజయనగరం', path: '/category/ap-vizianagaram', parent_id: 'andhra', sort_order: 18 },
  { id: 'ap-konaseema', name: 'కోనసీమ', path: '/category/ap-konaseema', parent_id: 'andhra', sort_order: 19 },
  { id: 'ap-anakapalli', name: 'అనకాపల్లి', path: '/category/ap-anakapalli', parent_id: 'andhra', sort_order: 20 },
  { id: 'ap-bapatla', name: 'బాపట్ల', path: '/category/ap-bapatla', parent_id: 'andhra', sort_order: 21 },
  { id: 'ap-palnadu', name: 'పల్నాడు', path: '/category/ap-palnadu', parent_id: 'andhra', sort_order: 22 },
  { id: 'ap-nandyal', name: 'నంద్యాల', path: '/category/ap-nandyal', parent_id: 'andhra', sort_order: 23 },
  { id: 'ap-sathya-sai', name: 'శ్రీ సత్యసాయి', path: '/category/ap-sathya-sai', parent_id: 'andhra', sort_order: 24 },
  { id: 'ap-annamayya', name: 'అన్నమయ్య', path: '/category/ap-annamayya', parent_id: 'andhra', sort_order: 25 },
  { id: 'ap-manyam', name: 'పార్వతీపురం మన్యం', path: '/category/ap-manyam', parent_id: 'andhra', sort_order: 26 },
  { id: 'ap-asr', name: 'అల్లూరి సీతారామరాజు', path: '/category/ap-asr', parent_id: 'andhra', sort_order: 27 }
];

export const DEFAULT_SETTINGS = {
  facebook_url: "https://www.facebook.com/",
  twitter_url: "https://x.com/VNINESTUDIONEWS",
  instagram_url: "https://www.instagram.com/v9studionews/",
  youtube_url: "https://www.youtube.com/@V9STUDIONEWS",
  whatsapp_channel_url: "https://whatsapp.com/channel/0029VbEO4Sj4NVihFMQmuY1I",
  whatsapp_number: "919666456689",
  contact_phone: "+919666456689",
  contact_email: "v9studionews@gmail.com"
};

interface DataContextType {
  categories: Category[];
  breakingNews: BreakingNews[];
  settings: Record<string, string>;
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  fetchCategories: () => Promise<void>;
  fetchBreakingNews: () => Promise<void>;
  fetchSettings: () => Promise<void>;
}

export const DataContext = createContext<DataContextType>({
  categories: [],
  breakingNews: [],
  settings: {},
  setCategories: () => {},
  fetchCategories: async () => {},
  fetchBreakingNews: async () => {},
  fetchSettings: async () => {},
});

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [breakingNews, setBreakingNews] = useState<BreakingNews[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_SETTINGS);

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.getAll();
      // API errors / HTML / plain text can land in res.data as a non-array; never assign that to state.
      let raw = res.data;
      if (typeof raw === 'string') {
        try {
          raw = JSON.parse(raw);
        } catch (e) {
          console.error('Failed to parse categories as JSON:', e);
          raw = [];
        }
      }
      console.log('Categories raw data received:', raw);
      let list = Array.isArray(raw) ? raw : [];
      
      // Normalize data to prevent crashes in components
      const hasAnyHeaderFlag = list.some((c: any) => Boolean(c?.is_header));
      list = list.map((c: any, idx: number) => {
        const id = String(c?.id || '');
        const rawParent = (c?.parent_id && String(c.parent_id) !== '0') ? String(c.parent_id) : null;
        const parent_id = rawParent === 'ap' ? 'andhra' : rawParent;
        return {
          id,
          name: String(c?.name || c?.id || 'Unknown').trim(),
          path: String(c?.path || `/category/${id}`),
          parent_id,
          sort_order: Number(c?.sort_order ?? idx + 1),
          is_header: hasAnyHeaderFlag ? Boolean(c?.is_header) : (!parent_id && id !== 'epaper')
        };
      }).filter(c => c.id);

      if (list.length === 0) {
        setCategories(DEFAULT_CATEGORIES);
      } else {
        if (!list.some((c: any) => Boolean(c.parent_id))) {
          const existingIds = new Set(list.map((c: any) => c.id));
          const defaultSubs = DEFAULT_CATEGORIES.filter(c => c.parent_id && !existingIds.has(c.id));
          list = [...list, ...defaultSubs];
        }
        if (!list.some((c: any) => c.id === 'epaper')) {
          list.push({ id: 'epaper', name: 'ఈ-పేపర్', path: '/epaper' });
        }
        setCategories(list);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setCategories(DEFAULT_CATEGORIES);
    }
  };

  const fetchBreakingNews = async () => {
    try {
      const res = await breakingNewsApi.getAll();
      let raw = res.data;
      if (typeof raw === 'string') {
        try {
          raw = JSON.parse(raw);
        } catch {
          raw = [];
        }
      }
      const newsArray = Array.isArray(raw) ? raw : [];
      const normalized = newsArray
        .filter((n: any) => n?.is_active !== false)
        .map((n: any, idx: number) => ({
          id: n?.id ?? `bn-${idx}`,
          text: typeof n === 'string' ? n : (n?.text || n?.message || ''),
          is_active: n?.is_active ?? true,
          created_at: n?.created_at || '',
          article_slug: n?.article_slug || null
        }))
        .filter((n: any) => !!n.text);
      setBreakingNews(normalized as any);
    } catch (err) {
      console.error('Error fetching breaking news:', err);
      setBreakingNews([]);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await settingsApi.getAll();
      let raw = res.data;
      if (typeof raw === 'string') {
        try {
          raw = JSON.parse(raw);
        } catch {
          raw = {};
        }
      }
      setSettings(prev => ({ ...prev, ...raw }));
    } catch (err) {
      console.error('Error fetching settings:', err);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchBreakingNews();
    fetchSettings();
  }, []);

  return (
    <DataContext.Provider value={{ categories, breakingNews, settings, setCategories, fetchCategories, fetchBreakingNews, fetchSettings }}>
      {children}
    </DataContext.Provider>
  );
};
