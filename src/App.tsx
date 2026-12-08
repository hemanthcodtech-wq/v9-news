import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useLocation,
  useNavigate,
  useSearchParams,
  Navigate
} from 'react-router-dom';
import {
  Search,
  Menu,
  X,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  ChevronRight,
  PlayCircle,
  Image as ImageIcon,
  TrendingUp,
  Clock,
  Share2,
  ChevronDown,
  Home as HomeIcon,
  MapPin,
  ArrowUp,
  ArrowDown,
  Bookmark,
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  Plus,
  CheckCircle,
  Clock as ClockIcon,
  AlertCircle,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  Lock,
  Unlock,
  Save,
  Undo,
  ArrowLeft,
  User,
  LogOut,
  Send,
  Check,
  XCircle,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  MessageSquare,
  Smartphone,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  MoreVertical,
  RefreshCw,
  LayoutGrid,
  Bell,
  Newspaper,
  Download,
  Calendar,
  Scissors,
  Share,
  Mail,
  Phone,
  Link as LinkIcon,
  ExternalLink,
  Zap,
  Building2,
  Compass,
  Landmark,
  ShieldAlert,
  Trophy,
  HeartPulse,
  Flame,
  Clapperboard,
  Briefcase,
  Flag,
  Globe,
  Video,
  BookOpen,
  Radio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DataProvider, useData, DEFAULT_SETTINGS } from "./DataContext";
import { AuthProvider, useAuth } from "./AuthContext";
import RichEditor from "./components/RichEditor";
import ImageUpload from "./components/ImageUpload";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import {
  articleApi,
  categoryApi,
  employeeStatsApi,
  adminStatsApi,
  userApi,
  notificationApi,
  breakingNewsApi,
  cmsApi,
  authApi,
  epaperApi,
  videoApi,
  uploadApi,
  savedApi,
  settingsApi,
  editorsApi,
  adsApi
} from "./api";
import api from "./api";
import * as pdfjsLib from 'pdfjs-dist';

const watermarkAndDownloadPDF = async (pdfUrl: string, editionName: string, editionDate: string, pageNum: number | null = null) => {
  try {
    const response = await fetch(pdfUrl);
    const existingPdfBytes = await response.arrayBuffer();
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const pages = pdfDoc.getPages();

    // Fetch and embed logo for header
    const logoUrl = '/v9_logo.png';
    const logoResponse = await fetch(logoUrl);
    const logoBytes = await logoResponse.arrayBuffer();
    const logoImage = await pdfDoc.embedPng(logoBytes);
    const logoDims = logoImage.scale(0.12); // Smaller scale to avoid overlap

    const dateStr = new Date(editionDate).toLocaleDateString('en-IN', { 
      day: '2-digit', month: 'short', year: 'numeric' 
    });

    pages.forEach((page, index) => {
      const { width, height } = page.getSize();
      const actualPageNum = pageNum || (index + 1);
      
      /* Letterhead Watermark - Commented out per request
      const headerHeight = 80;
      page.setSize(width, height + headerHeight);
      const newHeight = height + headerHeight;

      page.drawRectangle({
        x: 0,
        y: height,
        width: width,
        height: headerHeight,
        color: rgb(1, 1, 1),
      });

      const logoScale = 0.22;
      const logoWidth = logoImage.width * logoScale;
      const logoH = logoImage.height * logoScale;
      page.drawImage(logoImage, {
        x: (width / 2) - (logoWidth / 2),
        y: newHeight - 55,
        width: logoWidth,
        height: logoH,
      });

      const headerText = `${editionName} | ${dateStr} | Page ${actualPageNum}`;
      const fontSize = 11;
      const textWidth = helveticaFont.widthOfTextAtSize(headerText, fontSize);
      page.drawText(headerText, {
        x: (width / 2) - (textWidth / 2),
        y: newHeight - 70,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0.1, 0.1, 0.1),
      });
      */

      // 5. Bottom Watermark (keeping subtle identification)
      page.drawText(`V9 Studio News • Our News For You`, {
        x: 20,
        y: 15,
        size: 8,
        font: helveticaFont,
        color: rgb(0.7, 0.7, 0.7),
      });
    });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `V9StudioNews_${editionName.replace(/\s+/g, '_')}_${dateStr.replace(/\s+/g, '_')}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('PDF Watermarking failed:', err);
    window.open(pdfUrl, '_blank');
  }
};

// Set PDF.js worker source with a reliable CDN fallback
const pdfjsVersion = '4.10.38'; // Matches package.json
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsVersion}/pdf.worker.min.mjs`;

import { UiProvider, useUi, cn } from "./UiContext";
import 'react-quill-new/dist/quill.snow.css';
import ClippingOverlay from './components/ClippingOverlay';



const BRAND_ICONS = {
  whatsapp: (props: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.438 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.711 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  ),
  facebook: (props: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
  x: (props: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  ),
  instagram: (props: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.984 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.584.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.584-.071 4.85c-.055 1.17-.249 1.805-.415 2.227-.217.562-.477.96-.896 1.382-.42.419-.819.679-1.381.896-.422.164-1.057.36-2.227.413-1.266.057-1.646.07-4.85.07s-3.584-.015-4.85-.071c-1.17-.055-1.805-.249-2.227-.415-.562-.217-.96-.477-1.382-.896-.419-.42-.679-.819-.896-1.381-.164-.422-.36-1.057-.413-2.227-.057-1.266-.07-1.646-.07-4.85s.016-3.584.071-4.85c.055-1.17.249-1.805.415-2.227.217-.562.477-.96.896-1.382.42-.419.819-.679 1.381-.896.422-.164 1.057-.36 2.227-.413 1.266-.057 1.646-.07 4.85-.07zm0 3.678c-3.405 0-6.162 2.757-6.162 6.162 0 3.405 2.757 6.162 6.162 6.162 3.405 0 6.162-2.757 6.162-6.162 0-3.405-2.757-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.645-1.44-1.44 0-.794.645-1.439 1.44-1.439.794 0 1.44.645 1.44 1.439z" />
    </svg>
  ),
  youtube: (props: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
};

const shareContent = async (data: { title: string; text: string; url: string; files?: File[] }, ui?: any) => {
  if (navigator.share && navigator.canShare && navigator.canShare(data)) {
    try {
      await navigator.share(data);
    } catch (err) {
      console.log('Error sharing:', err);
    }
  } else {
    try {
      await navigator.clipboard.writeText(data.url);
      if (ui) ui.toast("Link copied to clipboard!", "success");
      else alert("Link copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  }
};

const getYouTubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const extractYouTubeThumbnail = (content: string) => {
  if (!content) return null;
  const regExp = /https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
  const match = content.match(regExp);
  if (match && match[1]) {
    return `https://img.youtube.com/vi/${match[1]}/maxresdefault.jpg`;
  }
  return null;
};

const formatDateToIST = (dateStr: string | null | undefined, options: Intl.DateTimeFormatOptions = {}) => {
  if (!dateStr) return 'ఇప్పుడే';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr || '';
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      ...options
    }).format(date);
  } catch (err) {
    return dateStr || '';
  }
};




// --- Types ---

interface Employee {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  allowedCategories: string[]; // IDs from categories
  status: 'active' | 'inactive';
  joinedDate: string;
  avatar?: string;
}

interface AdminArticle extends Article {
  status: 'pending' | 'approved' | 'rejected';
  authorId: string;
  authorName: string;
  submittedAt: string;
}

interface Article {
  id: number;
  slug: string;
  title: string;
  category: string;
  category_id?: string;
  image: string;
  time: string;
  excerpt: string;
  content: string;
  likes_count?: number;
  dislikes_count?: number;
  comments_count?: number;
  submitted_at?: string;
  video_url?: string;
}

// --- Constants & Mock Data ---

const FALLBACK_ARTICLES = [
  {
    id: 1,
    title: 'రాష్ట్ర రాజధాని అమరావతి నిర్మాణ పనులపై ముఖ్యమంత్రి కీలక సమీక్ష',
    excerpt: 'అమరావతి నిర్మాణ పనులను వేగవంతం చేయాలని అధికారులను ముఖ్యమంత్రి ఆదేశించారు. రాజధాని అభివృద్ధికి అవసరమైన నిధుల విడుదలపై చర్చించారు.',
    content: '<p>అమరావతి రాజధాని నిర్మాణ పనులను యుద్ధప్రాతిపదికన పూర్తి చేయాలని ముఖ్యమంత్రి అధికారులకు సూచించారు. ప్రధాన రహదారులు, ప్రభుత్వ భవనాల నిర్మాణ స్థితిగతులపై ఆయన సుదీర్ఘంగా సమీక్షించారు.</p><p>రాజధాని ప్రాంతంలో నిలిచిపోయిన పనులను వెంటనే పునఃప్రారంభించాలని, నాణ్యత విషయంలో రాజీ పడకూడదని స్పష్టం చేశారు. ఐకానిక్ భవనాల డిజైన్ల గురించి కూడా ఈ సమావేశంలో చర్చ జరిగింది.</p>',
    image: 'https://picsum.photos/seed/n1/800/600',
    category: 'తెలంగాణ',
    time: '2 గంటల క్రితం'
  },
  {
    id: 2,
    title: 'ఎన్టీఆర్-ప్రశాంత్ నీల్ మూవీ ‘డ్రాగన్’.. ఫ్యాన్స్‌కు అదిరిపోయే అప్‌డేట్',
    excerpt: 'యంగ్ టైగర్ ఎన్టీఆర్ మరియు ప్రశాంత్ నీల్ కాంబినేషన్లో రాబోతున్న ‘డ్రాగన్’ చిత్రం షూటింగ్ షెడ్యూల్ ఖరారైంది.',
    content: '<p>గ్లోబల్ స్టార్ ఎన్టీఆర్ హీరోగా ప్రశాంత్ నీల్ దర్శకత్వంలో భారీ బడ్జెట్ యాక్షన్ ఎంటర్టైనర్ ‘డ్రాగన్’ రూపొందుతోంది. ఈ సినిమా తాజా అప్‌డేట్ కోసం అభిమానులు వెయ్యి కళ్లతో ఎదురుచూస్తున్నారు.</p><p>నిర్మాతలు తెలిపిన వివరాల ప్రకారం, ఈ సినిమా తొలి షెడ్యూల్ వచ్చే నెలలో ప్రారంభం కానుంది. ఇందులో ఎన్టీఆర్ మునుపెన్నడూ చూడని కొత్త లుక్‌లో కనిపించబోతున్నారు.</p>',
    image: 'https://picsum.photos/seed/n2/800/600',
    category: 'సినిమా',
    time: '3 గంటల క్రితం'
  },
  {
    id: 3,
    title: 'బంగారం ధరల్లో భారీ మార్పు.. నేటి రేట్లు ఇవే!',
    excerpt: 'అంతర్జాతీయ మార్కెట్ ప్రభావంతో దేశీయంగా బంగారం ధరలు స్వల్పంగా తగ్గాయి. హైదరాబాద్‌లో 10 గ్రాముల బంగారం ధర వివరాలు ఇక్కడ ఉన్నాయి.',
    content: '<p>పసిడి ప్రేమికులకు ఊరట లభించింది. గత కొన్ని రోజులుగా పెరుగుతున్న బంగారం ధరలు ఈరోజు కాస్త తగ్గుముఖం పట్టాయి. అంతర్జాతీయ మార్కెట్లో డాలర్ బలపడటంతో బంగారంపై ఒత్తిడి పెరిగింది.</p><p>హైదరాబాద్‌లో 24 క్యారెట్ల 10 గ్రాముల బంగారం ధర సుమారు ₹200 మేర తగ్గింది. పెళ్లిళ్ల సీజన్ కావడంతో ధరలు తగ్గడం వినియోగదారులకు కలిసొచ్చే అంశం.</p>',
    image: 'https://picsum.photos/seed/n3/800/600',
    category: 'బిజినెస్',
    time: '4 గంటల క్రితం'
  },
  {
    id: 4,
    title: 'ఐపీఎల్ 2026: ఉత్కంఠ పోరులో గెలిచిన ముంబై ఇండియన్స్',
    excerpt: 'ముంబై ఇండియన్స్ మరియు చెన్నై సూపర్ కింగ్స్ మధ్య జరిగిన మ్యాచ్‌లో ముంబై విజయం సాధించింది. చివరి ఓవర్ వరకు ఉత్కంఠ కొనసాగింది.',
    content: '<p>ఐపీఎల్ 2026 సీజన్‌లో భాగంగా జరిగిన హై-వోల్టేజ్ మ్యాచ్‌లో ముంబై ఇండియన్స్ అద్భుత విజయాన్ని అందుకుంది. చివరి బంతి వరకు విజయం ఎవరిని వరిస్తుందో తెలియని ఉత్కంఠ నెలకొంది.</p><p>ముంబై బ్యాటర్ల మెరుపు ఇన్నింగ్స్‌తో భారీ లక్ష్యాన్ని ఛేదించారు. బౌలర్లు కూడా కీలక సమయంలో వికెట్లు తీసి జట్టు విజయంలో కీలక పాత్ర పోషించారు.</p>',
    image: 'https://picsum.photos/seed/n4/800/600',
    category: 'క్రీడలు',
    time: '5 గంటల క్రితం'
  },
  {
    id: 5,
    title: 'రాష్ట్రంలో రానున్న మూడు రోజులు భారీ వర్షాలు.. ఎల్లో అలర్ట్ జారీ',
    excerpt: 'బంగాళాఖాతంలో ఏర్పడిన అల్పపీడనం ప్రభావంతో తెలుగు రాష్ట్రాల్లో భారీ వర్షాలు కురిసే అవకాశం ఉందని వాతావరణ శాఖ హెచ్చరించింది.',
    content: '<p>రానున్న మూడు రోజుల పాటు రాష్ట్రంలో విస్తారంగా వర్షాలు కురుస్తాయని వాతావరణ కేంద్రం తెలిపింది. పలు జిల్లాలకు ఎల్లో అలర్ట్ జారీ చేశారు. మత్స్యకారులు సముద్రంలోకి వేటకు వెళ్లవద్దని సూచించారు.</p><p>ప్రజలు అప్రమత్తంగా ఉండాలని, లోతట్టు ప్రాంతాల ప్రజలను సురక్షిత ప్రాంతాలకు తరలించాలని ప్రభుత్వం అధికారులను ఆదేశించింది.</p>',
    image: 'https://picsum.photos/seed/n5/800/600',
    category: 'తెలంగాణ',
    time: '6 గంటల క్రితం'
  },
  {
    id: 6,
    title: 'భారతీయ రైల్వే కీలక నిర్ణయం.. కొత్తగా 100 వందే భారత్ రైళ్లు',
    excerpt: 'ప్రయాణికుల సౌకర్యార్థం భారతీయ రైల్వే మరిన్ని వందే భారత్ రైళ్లను ప్రవేశపెట్టనుంది. వీటిలో స్లీపర్ కోచ్‌లు కూడా ఉండనున్నాయి.',
    content: '<p>దేశవ్యాప్తంగా రైల్వే నెట్‌వర్క్‌ను ఆధునీకరించే ప్రక్రియలో భాగంగా కేంద్ర ప్రభుత్వం మరో కీలక నిర్ణయం తీసుకుంది. వచ్చే ఏడాదిలోగా 100 కొత్త వందే భారత్ ఎక్స్‌ప్రెస్ రైళ్లను పట్టాలెక్కించనున్నారు.</p><p>వీటిలో దూరప్రాంత ప్రయాణికుల కోసం స్లీపర్ క్లాస్ సదుపాయం కూడా కల్పిస్తున్నారు. దీంతో ప్రయాణ సమయం తగ్గడంతో పాటు ప్రయాణం సుఖమయం కానుంది.</p>',
    image: 'https://picsum.photos/seed/n6/800/600',
    category: 'జాతీయం',
    time: '7 గంటల క్రితం'
  },
  {
    id: 7,
    title: 'అంతర్జాతీయ మార్కెట్‌లో క్రూడాయిల్ ధరల తగ్గుదల',
    excerpt: 'అంతర్జాతీయ మార్కెట్‌లో ముడిచమురు ధరలు తగ్గడంతో పెట్రోల్, డీజిల్ ధరలు తగ్గే అవకాశం ఉందని మార్కెట్ నిపుణులు భావిస్తున్నారు.',
    content: '<p>ప్రపంచ మార్కెట్లో క్రూడాయిల్ ధరలు స్థిరంగా తగ్గుతున్నాయి. రష్యా-ఉక్రెయిన్ సంక్షోభం తర్వాత పెరిగిన ధరలు ఇప్పుడు క్రమంగా సాధారణ స్థితికి వస్తున్నాయి.</p><p>ముడిచమురు ధరలు తగ్గడం వల్ల భారత్ వంటి దిగుమతి చేసుకునే దేశాలకు ఇది పెద్ద ఊరట. దేశీయంగా చమురు కంపెనీలు ధరల తగ్గింపుపై ఆలోచిస్తున్నాయి.</p>',
    image: 'https://picsum.photos/seed/n7/800/600',
    category: 'అంతర్జాతీయం',
    time: '8 గంటల క్రితం'
  },
  {
    id: 8,
    title: 'తెలంగాణలో కొత్త ఐటీ పాలసీ.. లక్ష ఉద్యోగాలే లక్ష్యం',
    excerpt: 'తెలంగాణ ప్రభుత్వం ఐటీ రంగంలో మరిన్ని పెట్టుబడులను ఆకర్షించేందుకు కొత్త ఐటీ పాలసీని ప్రకటించింది. దీనివల్ల భారీగా ఉద్యోగాలు రానున్నాయి.',
    content: '<p>ఐటీ రంగంలో ఇప్పటికే అగ్రగామిగా ఉన్న తెలంగాణ, ఇప్పుడు తన స్థానాన్ని మరింత పటిష్టం చేసుకుంటోంది. రాష్ట్ర ప్రభుత్వం ప్రకటించిన కొత్త ఐటీ పాలసీ 2.0 కింద లక్ష మందికి పైగా యువతకు ఉద్యోగాలు కల్పించడమే లక్ష్యంగా పెట్టుకుంది.</p><p>టైర్-2 నగరాలకు ఐటీని విస్తరించడంపై ఈ పాలసీలో ప్రత్యేక దృష్టి సారించారు. దీని కోసం ఇన్సెంటివ్‌లను కూడా ప్రకటించారు.</p>',
    image: 'https://picsum.photos/seed/n8/800/600',
    category: 'తెలంగాణ',
    time: '9 గంటల క్రితం'
  },
  {
    id: 9,
    title: 'చంద్రుడిపైకి మరో ప్రయోగం.. ఇస్రో సిద్ధం',
    excerpt: 'చంద్రయాన్-3 విజయవంతమైన తర్వాత ఇస్రో తదుపరి మూన్ మిషన్ కోసం సన్నాహాలు చేస్తోంది. ఈసారి రోబోటిక్ ల్యాండర్‌ను పంపనున్నారు.',
    content: '<p>భారత అంతరిక్ష పరిశోధనా సంస్థ (ఇస్రో) మరో మైలురాయిని అధిగమించేందుకు సిద్ధమవుతోంది. చంద్రుడి దక్షిణ ధ్రువంపై పరిశోధనలను మరింత లోతుగా చేసేందుకు చంద్రయాన్-4 మిషన్‌ను డిజైన్ చేస్తున్నారు.</p><p>ఈసారి ఇతర దేశాల సహకారంతో కలిసి ఈ ప్రయోగాన్ని నిర్వహించనున్నారు. చంద్రుడిపై మట్టి నమూనాలను భూమికి తీసుకురావడం ఈ మిషన్ ప్రధాన లక్ష్యం.</p>',
    image: 'https://picsum.photos/seed/n9/800/600',
    category: 'జాతీయం',
    time: '10 గంటల క్రితం'
  },
  {
    id: 10,
    title: 'క్రీడారంగంలో సత్తా చాటుతున్న తెలుగు క్రీడాకారులు',
    excerpt: 'జాతీయ మరియు అంతర్జాతీయ స్థాయిలో తెలుగు రాష్ట్రాల క్రీడాకారులు పతకాలతో మెరుస్తున్నారు. ప్రభుత్వం ప్రోత్సాహకాలు ప్రకటించింది.',
    content: '<p>తెలుగు నేల మీద పుట్టిన ఎంతోమంది క్రీడాకారులు నేడు ప్రపంచ స్థాయిలో దేశం గర్వపడేలా చేస్తున్నారు. బ్యాడ్మింటన్, క్రికెట్, అథ్లెటిక్స్ వంటి విభాగాల్లో మన క్రీడాకారులు పతకాల వేట కొనసాగిస్తున్నారు.</p><p>యువ క్రీడాకారులను ప్రోత్సహించేందుకు ప్రభుత్వం క్రీడా అకాడమీలను ఏర్పాటు చేస్తోంది. పతకాలు సాధించిన వారికి నగదు బహుమతులతో పాటు ఉద్యోగ అవకాశాలు కూడా కల్పిస్తోంది.</p>',
    image: 'https://picsum.photos/seed/n10/800/600',
    category: 'క్రీడలు',
    time: '11 గంటల క్రితం'
  },
  {
    id: 11,
    title: 'ఆరోగ్యమే మహాభాగ్యం: వేసవిలో తీసుకోవాల్సిన జాగ్రత్తలు',
    excerpt: 'పెరుగుతున్న ఎండల దృష్ట్యా ప్రజలు ఆరోగ్య పట్ల అప్రమత్తంగా ఉండాలి. వడదెబ్బ తగలకుండా వైద్యుల సూచనలు ఇవే.',
    content: '<p>వేసవి కాలం ప్రారంభమైంది. ఉష్ణోగ్రతలు రోజురోజుకూ పెరుగుతున్నాయి. ఈ సమయంలో డీహైడ్రేషన్ బారిన పడకుండా ఉండటానికి రోజుకు కనీసం 4-5 లీటర్ల నీరు తాగాలి.</p><p>మజ్జిగ, కొబ్బరి నీళ్లు, పండ్ల రసాలు తీసుకోవడం వల్ల శరీరం చల్లగా ఉంటుంది. మధ్యాహ్నం 12 గంటల నుంచి 4 గంటల వరకు బయటకు వెళ్లకపోవడం ఉత్తమం.</p>',
    image: 'https://picsum.photos/seed/n11/800/600',
    category: 'ఆరోగ్యం',
    time: '12 గంటల క్రితం'
  },
  {
    id: 12,
    title: 'టెక్నాలజీ రంగంలో విప్లవం: ఏఐ (AI) తో మారుతున్న ప్రపంచం',
    excerpt: 'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ మన జీవన విధానాన్ని పూర్తిగా మార్చేస్తోంది. భవిష్యత్తులో ఏఐ పాత్ర ఎలా ఉండబోతుందో చూద్దాం.',
    content: '<p>కృత్రిమ మేధ (AI) ఇప్పుడు అన్ని రంగాల్లోనూ విస్తరిస్తోంది. విద్య, వైద్యం, వ్యాపారం ఇలా ప్రతి చోటా ఏఐ టెక్నాలజీ కీలక పాత్ర పోషిస్తోంది.</p><p>దీనివల్ల పనులు వేగంగా జరగడమే కాకుండా ఖచ్చితత్వం కూడా పెరుగుతోంది. అయితే ఏఐ వల్ల ఉద్యోగాలకు ముప్పు ఉందన్న ఆందోళన కూడా వ్యక్తమవుతోంది.</p>',
    image: 'https://picsum.photos/seed/n12/800/600',
    category: 'టెక్నాలజీ',
    time: '13 గంటల క్రితం'
  },
  {
    id: 13,
    title: 'విద్యార్థులకు శుభవార్త: విదేశీ విద్య కోసం భారీగా స్కాలర్‌షిప్పులు',
    excerpt: 'ఉన్నత చదువుల కోసం విదేశాలకు వెళ్లాలనుకునే విద్యార్థుల కోసం పలు అంతర్జాతీయ సంస్థలు స్కాలర్‌షిప్పులను ప్రకటించాయి.',
    content: '<p>విదేశాల్లో చదువుకోవాలనే కల కలిగిన ప్రతిభావంతులైన విద్యార్థులకు ఇది ఒక అద్భుత అవకాశం. అమెరికా, యూకే, కెనడా వంటి దేశాల్లోని టాప్ యూనివర్సిటీలు మెరిట్ స్కాలర్‌షిప్పులు అందిస్తున్నాయి.</p><p>ఈ స్కాలర్‌షిప్పులకు దరఖాస్తు చేసుకునే విధానం, అర్హతలు మరియు గడువు తేదీల గురించి పూర్తి వివరాలు ఇక్కడ ఉన్నాయి.</p>',
    image: 'https://picsum.photos/seed/n13/800/600',
    category: 'విద్య',
    time: '14 గంటల క్రితం'
  },
  {
    id: 14,
    title: 'హీరోయిన్ సమంత తదుపరి సినిమా అప్‌డేట్.. షూటింగ్ మొదలయ్యేది అప్పుడే!',
    excerpt: 'స్టార్ హీరోయిన్ సమంత కొత్త ప్రాజెక్ట్ గురించి సోషల్ మీడియాలో చర్చ జరుగుతోంది. ఈ సినిమా ఒక పీరియడ్ డ్రామా అని తెలుస్తోంది.',
    content: '<p>సమంత తన తదుపరి సినిమా కోసం సిద్ధమవుతోంది. భారీ స్థాయిలో తెరకెక్కుతున్న ఈ సినిమా కథాంశం ఎంతో కొత్తగా ఉండబోతోందట. దర్శకుడు ఇప్పటికే ప్రీ-ప్రొడక్షన్ పనులను పూర్తి చేశారు.</p><p>వచ్చే నెలలో ఈ సినిమా రెగ్యులర్ షూటింగ్ ప్రారంభం కానుంది. ఇందులో సమంత ఒక శక్తివంతమైన పాత్రలో కనిపించబోతోంది.</p>',
    image: 'https://picsum.photos/seed/n14/800/600',
    category: 'సినిమా',
    time: '15 గంటల క్రితం'
  },
  {
    id: 15,
    title: 'స్టాక్ మార్కెట్లలో జోరు.. రికార్డు స్థాయికి సెన్సెక్స్',
    excerpt: 'పెట్టుబడిదారుల ఉత్సాహంతో దేశీయ స్టాక్ మార్కెట్లు సరికొత్త శిఖరాలను తాకాయి. ఐటీ మరియు బ్యాంకింగ్ షేర్లలో భారీ కొనుగోళ్లు జరిగాయి.',
    content: '<p>భారతీయ స్టాక్ మార్కెట్లు ఈరోజు అద్భుతమైన రీతిలో రాణించాయి. సెన్సెక్స్ మరియు నిఫ్టీ రెండూ రికార్డు స్థాయి వద్ద ముగిశాయి. విదేశీ సంస్థాగత పెట్టుబడిదారులు భారీగా పెట్టుబడులు పెట్టడం కలిసొచ్చింది.</p><p>ముఖ్యంగా రిలయన్స్, హెచ్‌డీఎఫ్‌సీ బ్యాంక్ వంటి షేర్లు లాభాల బాట పట్టాయి. దీనివల్ల ఇన్వెస్టర్ల సంపద కొన్ని లక్షల కోట్లు పెరిగింది.</p>',
    image: 'https://picsum.photos/seed/n15/800/600',
    category: 'బిజినెస్',
    time: '16 గంటల క్రితం'
  },
  {
    id: 16,
    title: 'ఒలింపిక్స్ 2028 కోసం భారత్ సన్నద్ధం.. ఈసారి మరిన్ని పతకాలు లక్ష్యం',
    excerpt: 'రాబోయే ఒలింపిక్ క్రీడల్లో అత్యుత్తమ ప్రతిభ కనబరిచేందుకు భారత క్రీడాకారులు ఇప్పుడే శిక్షణ ప్రారంభించారు.',
    content: '<p>టార్గెట్ ఒలింపిక్ పోడియం స్కీమ్ (TOPS) కింద క్రీడాకారులకు అంతర్జాతీయ స్థాయి శిక్షణ అందిస్తున్నారు. విదేశీ కోచ్‌ల పర్యవేక్షణలో మన అథ్లెట్లు ప్రాక్టీస్ చేస్తున్నారు.</p><p>ఈసారి షూటింగ్, రెజ్లింగ్ మరియు అథ్లెటిక్స్ విభాగాల్లో మరిన్ని పతకాలు వస్తాయని క్రీడా విశ్లేషకులు అంచనా వేస్తున్నారు.</p>',
    image: 'https://picsum.photos/seed/n16/800/600',
    category: 'క్రీడలు',
    time: '17 గంటల క్రితం'
  },
  {
    id: 17,
    title: 'ప్రపంచ ఆర్థిక వ్యవస్థలో వృద్ధి.. ఐఎంఎఫ్ నివేదిక',
    excerpt: 'అంతర్జాతీయ ద్రవ్య నిధి (IMF) తన తాజా నివేదికలో ప్రపంచ ఆర్థిక వృద్ధి రేటుపై ఆశాభావం వ్యక్తం చేసింది.',
    content: '<p>ప్రపంచవ్యాప్తంగా ద్రవ్యోల్బణం తగ్గుముఖం పట్టడం వల్ల ఆర్థిక వ్యవస్థలు పుంజుకుంటున్నాయని ఐఎంఎఫ్ తెలిపింది. ముఖ్యంగా ఆసియా దేశాల వృద్ధి రేటు బాగుందని పేర్కొంది.</p><p>భారత్ ప్రపంచంలోనే వేగంగా అభివృద్ధి చెందుతున్న ఆర్థిక వ్యవస్థగా కొనసాగుతుందని నివేదిక వెల్లడించింది.</p>',
    image: 'https://picsum.photos/seed/n17/800/600',
    category: 'అంతర్జాతీయం',
    time: '18 గంటల క్రితం'
  },
  {
    id: 18,
    title: 'ఆధునిక జీవనశైలిలో యోగా ప్రాముఖ్యత.. నిపుణుల సలహాలు',
    excerpt: 'మానసిక ప్రశాంతత మరియు శారీరక దృఢత్వం కోసం ప్రతిరోజూ యోగా చేయడం అవసరమని ఆరోగ్య నిపుణులు చెబుతున్నారు.',
    content: '<p>ఒత్తిడితో కూడిన నేటి జీవనశైలిలో యోగా ఒక దివ్యౌషధంగా పనిచేస్తుంది. క్రమం తప్పకుండా ఆసనాలు వేయడం వల్ల రక్తప్రసరణ మెరుగుపడుతుంది.</p><p>ధ్యానం చేయడం వల్ల ఏకాగ్రత పెరుగుతుంది. రోజుకు కనీసం 30 నిమిషాలు యోగా కోసం కేటాయించడం వల్ల అద్భుతమైన ఫలితాలు ఉంటాయి.</p>',
    image: 'https://picsum.photos/seed/n18/800/600',
    category: 'ఆరోగ్యం',
    time: '19 గంటల క్రితం'
  },
  {
    id: 19,
    title: 'భారతదేశంలో 6G నెట్‌వర్క్.. పనులు వేగవంతం చేసిన టెలికాం శాఖ',
    excerpt: '5G తర్వాత ఇప్పుడు 6G కోసం ప్రభుత్వం సిద్ధమవుతోంది. దీనివల్ల ఇంటర్నెట్ వేగం ఊహించని రీతిలో పెరగనుంది.',
    content: '<p>టెలికాం శాఖ 6G టెక్నాలజీపై ఇప్పటికే పరిశోధనలు ప్రారంభించింది. స్వదేశీ సాంకేతికతతో 6G ని అభివృద్ధి చేయాలని లక్ష్యంగా పెట్టుకుంది.</p><p>భవిష్యత్తులో ఈ నెట్‌వర్క్ అందుబాటులోకి వస్తే డేటా ట్రాన్స్‌ఫర్ సెకన్లలో జరిగిపోతుంది. ఇది టెక్నాలజీ రంగంలో ఒక విప్లవం కానుంది.</p>',
    image: 'https://picsum.photos/seed/n19/800/600',
    category: 'టెక్నాలజీ',
    time: '20 గంటల క్రితం'
  },
  {
    id: 20,
    title: 'జాతీయ విద్యా విధానం (NEP): పాఠశాల విద్యా రంగంలో మార్పులు',
    excerpt: 'కొత్త విద్యా విధానం అమలుతో పాఠశాల స్థాయి నుంచి విద్యార్థులకు నైపుణ్యాధారిత విద్య లభించనుంది.',
    content: '<p>కేంద్ర ప్రభుత్వం తీసుకొచ్చిన కొత్త విద్యా విధానం ద్వారా విద్యార్థులలో సృజనాత్మకతను వెలికితీసే అవకాశం ఉంది. కంఠస్థం చేసే పద్ధతికి స్వస్తి పలికి, ప్రాక్టికల్ నాలెడ్జ్ పై దృష్టి పెడుతున్నారు.</p><p>ఆరో తరగతి నుంచే వృత్తి విద్యా కోర్సులను ప్రవేశపెట్టడం వల్ల భవిష్యత్తులో ఉపాధి అవకాశాలు మెరుగుపడతాయి.</p>',
    image: 'https://picsum.photos/seed/n20/800/600',
    category: 'విద్య',
    time: '21 గంటల క్రితం'
  },
  {
    id: 21,
    title: 'రాష్ట్ర రాజకీయాల్లో పెను మార్పులు.. పొత్తులపై జోరుగా చర్చ',
    excerpt: 'ఎన్నికలు సమీపిస్తున్న వేళ ప్రధాన పార్టీల మధ్య పొత్తుల అంశం ఆసక్తికరంగా మారింది. పలువురు నేతలు పార్టీ మారుతున్నట్లు సమాచారం.',
    content: '<p>రాష్ట్ర రాజకీయాలు ఒక్కసారిగా వేడెక్కాయి. ప్రధాన పార్టీల అధినేతలు వ్యూహ ప్రతివ్యూహాల్లో మునిగిపోయారు. పొత్తుల విషయంలో ఇప్పటికే పలు దఫాలుగా చర్చలు జరిగాయి.</p><p>కొందరు కీలక నేతలు సొంత పార్టీని వీడి ఇతర పార్టీల్లో చేరడానికి సిద్ధమవుతున్నారు. ఇది రాబోయే ఎన్నికల్లో ఎలాంటి ప్రభావం చూపుతుందో చూడాలి.</p>',
    image: 'https://picsum.photos/seed/n21/800/600',
    category: 'రాజకీయాలు',
    time: '22 గంటల క్రితం'
  },
  {
    id: 22,
    title: 'ఆంధ్రప్రదేశ్ తీరంలో హై అలర్ట్.. భారీ వర్షాలు కురిసే అవకాశం',
    excerpt: 'బంగాళాఖాతంలో ఏర్పడిన అల్పపీడనం వల్ల ఏపీ తీర ప్రాంత జిల్లాల్లో భారీ నుంచి అతి భారీ వర్షాలు కురిసే అవకాశం ఉందని అధికారులు తెలిపారు.',
    content: '<p>ఆంధ్రప్రదేశ్ వాతావరణ శాఖ తీర ప్రాంత ప్రజలకు హెచ్చరికలు జారీ చేసింది. ముఖ్యంగా విశాఖపట్నం, కాకినాడ ప్రాంతాల్లో సముద్రం అల్లకల్లోలంగా ఉంటుందని పేర్కొంది.</p><p>తీరం వెంబడి గాలి వేగం పెరిగే అవకాశం ఉంది. లోతట్టు ప్రాంతాల ప్రజలు అప్రమత్తంగా ఉండాలని, అవసరమైతే సురక్షిత ప్రాంతాలకు వెళ్లాలని సూచించారు.</p>',
    image: 'https://picsum.photos/seed/n22/800/600',
    category: 'ఆంధ్రప్రదేశ్',
    time: '23 గంటల క్రితం'
  },
  {
    id: 23,
    title: 'భారతదేశ ఆర్థికాభివృద్ధిపై ప్రపంచ బ్యాంకు ప్రశంసలు',
    excerpt: 'భారత్ ప్రపంచంలోనే అత్యంత వేగంగా అభివృద్ధి చెందుతున్న ఆర్థిక వ్యవస్థగా అవతరించడంపై ప్రపంచ బ్యాంకు సంతృప్తి వ్యక్తం చేసింది.',
    content: '<p>ప్రపంచవ్యాప్తంగా ఆర్థిక మందగమనం ఉన్నప్పటికీ భారత్ మెరుగైన వృద్ధి రేటును సాధిస్తోంది. డిజిటల్ ఆర్థిక వ్యవస్థ మరియు మౌలిక సదుపాయాల కల్పనలో భారత్ సాధించిన పురోగతిని ప్రపంచ బ్యాంకు కొనియాడింది.</p><p>రాబోయే దశాబ్ద కాలంలో భారత్ మూడో అతిపెద్ద ఆర్థిక వ్యవస్థగా మారుతుందని నివేదిక వెల్లడించింది.</p>',
    image: 'https://picsum.photos/seed/n23/800/600',
    category: 'జాతీయం',
    time: '1 రోజు క్రితం'
  },
  {
    id: 24,
    title: 'అంతర్జాతీయ అంతరిక్ష కేంద్రం (ISS) లో సాంకేతిక లోపం.. శాస్త్రవేత్తల కృషి',
    excerpt: 'అంతర్జాతీయ అంతరిక్ష కేంద్రంలో స్వల్ప సాంకేతిక లోపం తలెత్తింది. అక్కడ ఉన్న వ్యోమగాములు దీనిని సరిచేసే పనిలో నిమగ్నమయ్యారు.',
    content: '<p>నాసా మరియు ఇతర అంతరిక్ష సంస్థలు ఈ లోపం గురించి పరిశీలిస్తున్నాయి. ప్రాణాపాయం ఏమీ లేదని, త్వరలోనే సమస్య పరిష్కారమవుతుందని స్పష్టం చేశాయి.</p><p>అంతరిక్షంలో చేపడుతున్న పరిశోధనలకు ఎలాంటి ఆటంకం కలగకుండా చర్యలు తీసుకుంటున్నారు.</p>',
    image: 'https://picsum.photos/seed/n24/800/600',
    category: 'అంతర్జాతీయం',
    time: '1 రోజు క్రితం'
  }
];

const FALLBACK_TRENDING = FALLBACK_ARTICLES.slice(0, 5);


const TRENDING_NEWS = [
  "అమరావతి నిర్మాణ పనులపై సీఎం సమీక్ష",
  "ఎన్టీఆర్ 'డ్రాగన్' మూవీ అప్‌డేట్",
  "రాష్ట్రంలో భారీ వర్షాలు.. అప్రమత్తమైన యంత్రాంగం",
  "ఐపీఎల్ 2026: నేడు ముంబై vs చెన్నై",
  "కొత్త ఐఫోన్ లాంచ్.. ఫీచర్లు ఇవే!"
];

// --- Components ---

const CATEGORY_ICON_MAP: Record<string, any> = {
  telangana: Building2,
  andhra: Compass,
  'andhra-pradesh': Compass,
  ap: Compass,
  politics: Landmark,
  breaking: Zap,
  crime: ShieldAlert,
  sports: Trophy,
  health: HeartPulse,
  latest: Flame,
  movies: Clapperboard,
  cinema: Clapperboard,
  business: Briefcase,
  national: Flag,
  india: Flag,
  international: Globe,
  world: Globe,
  videos: Video,
  stories: BookOpen,
  editorial: BookOpen,
  epaper: Newspaper,
};

const getCategoryIcon = (id?: string, parentId?: string | null) => {
  const key = (id || '').toLowerCase();
  if (parentId || key.startsWith('ts-') || key.startsWith('ap-')) {
    return MapPin;
  }
  return CATEGORY_ICON_MAP[key] || Radio;
};

const Header = ({ onMenuToggle }: { onMenuToggle: () => void }) => {
  const { categories, breakingNews, settings } = useData();
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Top Broadcast Utility Bar */}
      <div className="bg-gradient-to-r from-[#0A0D18] via-[#1E1B84] to-[#0A0D18] text-white py-2 text-xs md:text-sm font-bold border-b border-v9-gold/30">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex gap-5 items-center">
            <span className="flex items-center gap-2 text-slate-100">
              <Clock size={14} className="text-v9-gold" />
              {new Intl.DateTimeFormat('te-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                timeZone: 'Asia/Kolkata'
              }).format(new Date())}
            </span>
            <span className="hidden md:flex items-center gap-1.5 text-slate-200"><MapPin size={14} className="text-v9-gold" /> Telangana and Andhra Pradesh</span>
          </div>
          <div className="flex gap-4 items-center">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 border border-v9-gold/30 text-[11px] font-brand font-bold uppercase tracking-widest text-v9-gold">
              Our News For You
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className={cn(
        "transition-all duration-300 z-50",
        isScrolled ? "sticky top-0 bg-white/95 backdrop-blur-md shadow-xl border-b border-slate-200" : "relative bg-white border-b border-slate-100"
      )}>
        <div className="h-1 w-full v9-accent-strip" />
        <div className="container mx-auto px-4 py-2.5 flex justify-between items-center">
          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={onMenuToggle}
              className="p-2 hover:bg-slate-100 rounded-full lg:hidden transition-colors"
            >
              <Menu size={24} className="text-slate-700" />
            </button>
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative rounded-xl overflow-hidden shadow-md ring-1 ring-slate-200/80 bg-white p-0.5 transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/v9_logo.png"
                  alt="V9 Studio News"
                  className={cn(
                    "w-auto object-contain transition-all duration-300 rounded-lg",
                    isScrolled ? "h-10 md:h-11" : "h-12 md:h-14"
                  )}
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1.5 font-brand">
                  <span className={cn(
                    "font-extrabold tracking-tight text-star-blue transition-all",
                    isScrolled ? "text-lg md:text-xl" : "text-xl md:text-2xl"
                  )}>
                    V9 STUDIO
                  </span>
                  <span className={cn(
                    "font-extrabold tracking-tight text-star-red transition-all",
                    isScrolled ? "text-lg md:text-xl" : "text-xl md:text-2xl"
                  )}>
                    NEWS
                  </span>
                </div>
                {!isScrolled && (
                  <span className="text-[11px] md:text-xs font-brand font-bold uppercase tracking-[0.18em] text-slate-500 -mt-0.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-v9-gold inline-block ring-2 ring-star-red/30" />
                    Our News For You
                  </span>
                )}
              </div>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-6">
            <div className="relative group">
              <input
                type="text"
                placeholder="వార్తల కోసం వెతకండి..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const q = (e.target as HTMLInputElement).value;
                    if (q.trim()) navigate(`/?search=${encodeURIComponent(q.trim())}`);
                  }
                }}
                className="pl-10 pr-4 py-2.5 bg-slate-100 rounded-full text-sm w-64 focus:w-80 focus:bg-white focus:ring-2 focus:ring-star-blue/30 transition-all outline-none border border-slate-200/70 focus:border-star-blue font-bold"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-star-blue transition-colors" size={16} />
            </div>
            <div className="flex items-center gap-3.5 pl-2 border-l border-slate-200">
              <div className="hidden md:flex gap-3">
                <a href={settings.facebook_url || DEFAULT_SETTINGS.facebook_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-[#1877F2] transition-all"><BRAND_ICONS.facebook className="w-4 h-4" /></a>
                <a href={settings.twitter_url || DEFAULT_SETTINGS.twitter_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-slate-50 hover:bg-slate-200 text-slate-500 hover:text-black transition-all"><BRAND_ICONS.x className="w-4 h-4" /></a>
                <a href={settings.instagram_url || DEFAULT_SETTINGS.instagram_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-slate-50 hover:bg-pink-50 text-slate-500 hover:text-[#E4405F] transition-all"><BRAND_ICONS.instagram className="w-4 h-4" /></a>
                <a href={settings.youtube_url || DEFAULT_SETTINGS.youtube_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-[#FF0000] transition-all"><BRAND_ICONS.youtube className="w-4 h-4" /></a>
              </div>
            </div>
          </div>

          <div className="lg:hidden">
            <button onClick={() => navigate('/?search=')} className="p-2 hover:bg-slate-100 rounded-full">
              <Search size={20} className="text-slate-700" />
            </button>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex justify-center bg-gradient-to-r from-[#1E1B84] via-[#27239E] to-[#1E1B84] border-t border-white/10 shadow-inner">
          <div className="container mx-auto flex justify-center flex-wrap">
            {(() => {
              const fallbackNav = [
                { id: 'andhra', name: 'ఆంధ్రప్రదేశ్', path: '/category/andhra', is_header: true, sort_order: 1 },
                { id: 'telangana', name: 'తెలంగాణ', path: '/category/telangana', is_header: true, sort_order: 2 },
                { id: 'politics', name: 'రాజకీయాలు', path: '/category/politics', is_header: true, sort_order: 3 },
                { id: 'breaking', name: 'బ్రేకింగ్ న్యూస్', path: '/category/breaking', is_header: true, sort_order: 4 },
                { id: 'crime', name: 'క్రైమ్', path: '/category/crime', is_header: true, sort_order: 5 },
                { id: 'sports', name: 'క్రీడలు', path: '/category/sports', is_header: true, sort_order: 6 },
                { id: 'health', name: 'ఆరోగ్యం', path: '/category/health', is_header: true, sort_order: 7 },
                { id: 'latest', name: 'తాజా వార్తలు', path: '/category/latest', is_header: true, sort_order: 8 },
                { id: 'national', name: 'జాతీయం', path: '/category/national', is_header: true, sort_order: 11 },
                { id: 'international', name: 'అంతర్జాతీయం', path: '/category/international', is_header: true, sort_order: 12 }
              ];
              const nonEpaper = Array.isArray(categories) ? categories.filter(c => c.id !== 'epaper') : [];
              const headerMarked = nonEpaper.filter(c => !c.parent_id && c.is_header);
              const topLevelFallback = nonEpaper.filter(c => !c.parent_id);
              const navSource = headerMarked.length > 0
                ? headerMarked
                : (topLevelFallback.length > 0 ? topLevelFallback : fallbackNav);
              return [...navSource].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
            })().map((cat) => {
              const isActive = location.pathname === cat.path || (cat.id === 'latest' && location.pathname === '/');
              const subCategories = (Array.isArray(categories) ? categories : []).filter(
                sub => sub.parent_id === cat.id || (cat.id === 'andhra' && sub.parent_id === 'ap')
              );
              const hasDropdown = subCategories.length > 0;
              const isMultiCol = subCategories.length > 8;
              const NavIcon = getCategoryIcon(cat.id, cat.parent_id);

              return (
                <div key={cat.id} className="relative group">
                  <Link
                    to={cat.path}
                    className={cn(
                      "px-3.5 py-3 text-sm font-black transition-all hover:bg-white/10 text-white border-b-2 border-transparent flex items-center gap-1.5",
                      isActive && "bg-white text-star-blue border-b-v9-gold shadow-sm"
                    )}
                  >
                    <NavIcon size={15} className={cn("shrink-0 transition-colors", isActive ? "text-star-red" : "text-v9-gold/90 group-hover:text-v9-gold")} />
                    <span>{cat.name}</span>
                    {hasDropdown && <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />}
                  </Link>
                  {hasDropdown && (
                    <div
                      className={cn(
                        "absolute left-0 top-full hidden group-hover:block bg-white shadow-2xl z-50 rounded-b-2xl border border-slate-200/90 overflow-hidden",
                        isMultiCol ? "w-[440px]" : "w-64"
                      )}
                    >
                      <Link
                        to={cat.path}
                        className="flex items-center justify-between px-4 py-2.5 text-xs font-black uppercase tracking-wider bg-slate-50 text-star-blue hover:bg-star-red hover:text-white transition-colors border-b border-slate-100"
                      >
                        <span className="flex items-center gap-2">
                          <NavIcon size={14} />
                          అన్ని {cat.name} వార్తలు
                        </span>
                        <ChevronRight size={14} />
                      </Link>
                      <div
                        className={cn(
                          "max-h-[70vh] overflow-y-auto custom-scrollbar",
                          isMultiCol ? "grid grid-cols-2 gap-1 p-2" : "py-1"
                        )}
                      >
                        {[...subCategories]
                          .sort((a, b) => (a.sort_order || 999) - (b.sort_order || 999) || a.name.localeCompare(b.name))
                          .map(sub => {
                            const SubIcon = getCategoryIcon(sub.id, sub.parent_id);
                            return (
                              <Link
                                key={sub.id}
                                to={sub.path}
                                className={cn(
                                  "flex items-center gap-2 px-3 py-2 text-sm font-bold text-slate-800 hover:bg-star-blue hover:text-white transition-colors group/sub",
                                  isMultiCol ? "rounded-lg" : "border-b border-slate-50 last:border-0"
                                )}
                              >
                                <SubIcon size={13} className="shrink-0 text-star-red group-hover/sub:text-v9-gold transition-colors" />
                                <span className="truncate">{sub.name}</span>
                              </Link>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <Link
              to="/epaper"
              className={cn(
                "px-3.5 py-3 text-sm font-black transition-all hover:bg-white/10 text-v9-gold border-b-2 border-transparent flex items-center gap-1.5",
                location.pathname === '/epaper' && "bg-white text-star-blue border-b-v9-gold shadow-sm"
              )}
            >
              <Newspaper size={15} className={location.pathname === '/epaper' ? "text-star-red" : "text-v9-gold"} />
              <span>ఈ-పేపర్</span>
            </Link>
            <Link
              to="/check-editors"
              className={cn(
                "px-3.5 py-3 text-sm font-black transition-all hover:bg-white/10 text-white border-b-2 border-transparent flex items-center gap-1.5",
                location.pathname === '/check-editors' && "bg-white text-star-blue border-b-v9-gold shadow-sm"
              )}
            >
              <Users size={15} className={location.pathname === '/check-editors' ? "text-star-red" : "text-v9-gold"} />
              <span>Reporter ID</span>
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
};

const Footer = () => {
  const { categories, breakingNews, settings } = useData();
  return (
    <footer className="bg-[#0A0D18] text-white pt-0 pb-8 mt-12">
      <div className="h-1.5 w-full v9-accent-strip mb-14" />
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-3.5">
              <img src="/v9_logo.png" alt="V9 Studio News" className="h-14 w-14 rounded-xl object-contain bg-white p-0.5 shadow-lg" />
              <div>
                <h2 className="text-3xl font-brand font-extrabold tracking-tight text-white">
                  V9 STUDIO <span className="text-star-red">NEWS</span>
                </h2>
                <p className="text-xs font-brand font-bold uppercase tracking-[0.2em] text-v9-gold">Our News For You</p>
              </div>
            </div>
            <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm">
              నిష్పక్షపాత వార్తలు, తాజా విశ్లేషణలు మరియు వేగవంతమైన డిజిటల్ ఈ-పేపర్ అనుభవం కోసం V9 Studio News — Our News For You.
            </p>
            <div className="flex gap-4">
              <a href={settings.facebook_url || DEFAULT_SETTINGS.facebook_url} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl bg-white/5 hover:bg-[#1877F2] text-slate-300 hover:text-white transition-all hover:scale-105"><BRAND_ICONS.facebook className="w-5 h-5" /></a>
              <a href={settings.twitter_url || DEFAULT_SETTINGS.twitter_url} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl bg-white/5 hover:bg-black text-slate-300 hover:text-white transition-all hover:scale-105"><BRAND_ICONS.x className="w-5 h-5" /></a>
              <a href={settings.instagram_url || DEFAULT_SETTINGS.instagram_url} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl bg-white/5 hover:bg-[#E4405F] text-slate-300 hover:text-white transition-all hover:scale-105"><BRAND_ICONS.instagram className="w-5 h-5" /></a>
              <a href={settings.youtube_url || DEFAULT_SETTINGS.youtube_url} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl bg-white/5 hover:bg-[#FF0000] text-slate-300 hover:text-white transition-all hover:scale-105"><BRAND_ICONS.youtube className="w-5 h-5" /></a>
            </div>
          </div>
          <div>
            <h4 className="font-black text-lg mb-6 border-b border-v9-gold/30 pb-2 text-v9-gold">విభాగాలు</h4>
            <ul className="space-y-3 text-sm text-slate-200 font-bold">
              {categories.slice(0, 6).map(cat => (
                <li key={cat.id} className="hover:text-v9-gold cursor-pointer transition-colors"><Link to={cat.path}>{cat.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-black text-lg mb-6 border-b border-v9-gold/30 pb-2 text-v9-gold">సమాచారం</h4>
            <ul className="space-y-3 text-sm text-slate-200 font-bold">
              <li><Link to="/about" className="hover:text-v9-gold transition-colors">మా గురించి</Link></li>
              <li><Link to="/contact" className="hover:text-v9-gold transition-colors">సంప్రదించండి</Link></li>
              <li><Link to="/epaper" className="hover:text-v9-gold transition-colors">ఈ-పేపర్</Link></li>
              <li><Link to="/check-editors" className="hover:text-v9-gold transition-colors">Check Editors</Link></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="font-black text-lg mb-6 border-b border-v9-gold/30 pb-2 text-v9-gold">చిరునామా</h4>
            <div className="space-y-3 text-xs text-slate-200 leading-relaxed">
              <div>
                <p className="font-black text-v9-gold uppercase tracking-wider text-[10px]">Corporate Office</p>
                <p>9-2-401/, Road No. 4B, Banjara Hills, Hyderabad, Telangana – 500034.</p>
                <p className="font-bold text-slate-300 mt-1 break-all">headoffice@v9studionews.com</p>
              </div>
              <div>
                <p className="font-black text-v9-gold uppercase tracking-wider text-[10px]">Branch Office</p>
                <p>Door No. 3-19, Arundalpet, Governor Peta, Vijayawada, AP – 520001.</p>
                <p className="font-bold text-slate-300 mt-1 break-all">v9studionews@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="text-center mt-8 border-t border-white/10 pt-8 pb-4">
        <p className="text-sm text-v9-gold font-brand font-extrabold tracking-wide">
          © {new Date().getFullYear()} V9 Studio News • Our News For You
        </p>
      </div>
      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="fixed bottom-8 right-8 bg-star-red hover:bg-star-blue text-white p-3.5 rounded-full shadow-2xl shadow-star-red/30 transition-all z-40 active:scale-95"><ArrowUp size={22} /></button>
    </footer>
  );
};

const CategorySection = ({ title, color, articles, link, layout = 'default' }: { title: string, color: string, articles: any[], link: string, layout?: 'default' | 'stacked' | 'vertical' }) => {
  const getDisplayImage = (article: any) => article?.image || (article?.content ? extractYouTubeThumbnail(article.content) : null) || '/placeholder.png';
  const slugId = link.split('/').filter(Boolean).pop() || '';
  const SectionIcon = getCategoryIcon(slugId);

  if (!articles || articles.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex justify-between items-center border-b-4 mb-4" style={{ borderColor: color }}>
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-10" style={{ backgroundColor: color }} />
          <SectionIcon size={24} style={{ color: color }} className="shrink-0" />
          <h3 className="text-3xl font-medium py-2" style={{ color: color }}>{title}</h3>
        </div>
        <Link to={link} className="text-sm font-semibold flex items-center hover:opacity-80 transition-opacity" style={{ color: color }}>
          మరిన్ని <ChevronRight size={18} />
        </Link>
      </div>
      {layout === 'vertical' ? (
        <div className="space-y-6">
          <Link to={`/article/${articles[0]?.slug || articles[0]?.id || 1}`} className="block group cursor-pointer">
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg mb-4">
              <img src={getDisplayImage(articles[0])} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt={articles[0]?.title} />
            </div>
            <h4 className="text-2xl font-semibold leading-tight group-hover:text-star-red transition-colors line-clamp-2">{articles[0]?.title}</h4>
          </Link>
          <div className="space-y-4">
            {articles.slice(1, 4).map((article, i) => (
              <Link key={article.id} to={`/article/${article.slug || article.id}`} className="flex gap-4 group cursor-pointer border-b border-gray-100 pb-4 last:border-0 items-center">
                <div className="w-20 h-14 shrink-0 rounded-xl overflow-hidden shadow-sm">
                  <img src={getDisplayImage(article)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={article.title} />
                </div>
                <div className="flex-1">
                  <h5 className="font-medium text-xl md:text-2xl leading-tight line-clamp-2 group-hover:text-star-red transition-colors text-slate-700">{article.title}</h5>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : layout === 'stacked' ? (
        <div className="space-y-8">
          <Link to={`/article/${articles[0]?.slug || articles[0]?.id || 1}`} className="block group cursor-pointer">
            <div className="relative aspect-[16/10] rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white">
              <img src={getDisplayImage(articles[0])} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={articles[0]?.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-8">
                <h4 className="text-2xl font-medium !text-white leading-tight mb-3 group-hover:text-star-red transition-colors">{articles[0]?.title}</h4>
              </div>
            </div>
          </Link>
          <div className="space-y-4">
            {articles.slice(1, 4).map((article, i) => (
              <Link key={article.id} to={`/article/${article.slug || article.id}`} className="flex gap-6 group cursor-pointer bg-white p-4 rounded-2xl border border-gray-100 hover:shadow-xl transition-all items-center">
                <div className="w-32 aspect-[3/2] shrink-0 rounded-xl overflow-hidden shadow-sm">
                  <img src={getDisplayImage(article)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={article.title} />
                </div>
                <h5 className="font-medium text-xl md:text-2xl leading-tight group-hover:text-star-red transition-colors line-clamp-2 text-slate-700">{article.title}</h5>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link to={`/article/${articles[0]?.slug || articles[0]?.id || 1}`} className="space-y-4 group cursor-pointer">
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg">
              <img src={getDisplayImage(articles[0])} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt={articles[0]?.title} />
            </div>
            <h4 className="text-3xl font-semibold leading-tight group-hover:text-star-red transition-colors" style={{ color: color }}>{articles[0]?.title}</h4>
          </Link>
          <div className="space-y-4">
            {articles.slice(1, 4).map((article, i) => (
              <Link key={article.id} to={`/article/${article.slug || article.id}`} className="flex gap-4 group cursor-pointer border-b border-gray-100 pb-4 last:border-0">
                <div className="w-24 h-16 shrink-0 rounded-xl overflow-hidden shadow-sm">
                  <img src={getDisplayImage(article)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={article.title} />
                </div>
                <h5 className="font-medium text-xl md:text-2xl leading-snug group-hover:text-star-red transition-colors line-clamp-2 text-slate-700">{article.title}</h5>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};


const VideoGalleryCard = ({ video, index }: { video: Article; index: number }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const navigate = useNavigate();
  const ytId = getYouTubeId(video.video_url || video.content);

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 group transition-all hover:shadow-xl">
      <div className="relative aspect-video overflow-hidden bg-slate-900">
        {isPlaying && ytId ? (
          <div className="relative w-full h-full">
            <iframe
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <button
              onClick={() => window.open(`https://youtube.com/watch?v=${ytId}`, '_blank')}
              className="absolute bottom-2 right-2 bg-black/60 hover:bg-star-red text-white p-2 rounded-lg backdrop-blur-sm transition-all flex items-center gap-2 text-[10px] font-black"
            >
              <ExternalLink size={12} /> REDIRECT TO YOUTUBE
            </button>
          </div>
        ) : (
          <>
            <img
              src={video.image || extractYouTubeThumbnail(video.content) || (ytId ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg` : '/placeholder.png')}
              alt={video.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <button
              onClick={() => ytId ? setIsPlaying(true) : navigate(`/article/${video.slug || video.id}`)}
              className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors"
            >
              <PlayCircle size={60} className="text-white drop-shadow-2xl opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all" />
            </button>
          </>
        )}
      </div>
      <div className="p-6 space-y-4">
        <Link to={`/article/${video.slug || video.id}`} className="block">
          <p className="text-lg font-bold leading-snug line-clamp-2 text-slate-900 group-hover:text-star-red transition-colors">
            {video.title}
          </p>
        </Link>
        <div className="flex justify-between items-center pt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest border-t border-slate-50">
          <span className="flex items-center gap-1"><Clock size={12} /> {video.submitted_at ? formatDateToIST(video.submitted_at) : (video.time || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}</span>
          <button onClick={() => handleShare(video.title, video.excerpt || '', window.location.origin + '/article/' + (video.slug || video.id))} className="flex items-center gap-1 hover:text-star-red transition-colors">
            <Share2 size={12} /> షేర్
          </button>
        </div>
      </div>
    </div>
  );
};


const AdSlot = ({ placement, ads }: { placement: 'header_banner' | 'sidebar' | 'in_article'; ads: any[] }) => {
  const matching = (Array.isArray(ads) ? ads : []).filter(a => a.placement === placement && a.is_active !== false);
  if (matching.length === 0) return null;

  return (
    <div className="space-y-4">
      {matching.map(ad => {
        const img = (
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 shadow-sm hover:shadow-md transition-all group">
            <span className="absolute top-2 right-2 z-10 px-2 py-0.5 rounded bg-black/55 text-white text-[9px] font-brand font-bold uppercase tracking-widest">
              Ad
            </span>
            <img
              src={ad.image_url}
              alt={ad.title}
              className="w-full h-auto object-contain block"
            />
          </div>
        );
        return ad.link_url ? (
          <a key={ad.id} href={ad.link_url} target="_blank" rel="noopener noreferrer" className="block">
            {img}
          </a>
        ) : (
          <div key={ad.id}>{img}</div>
        );
      })}
    </div>
  );
};

const HomePage = () => {
  const { categories, breakingNews, settings } = useData();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search');
  const [articles, setArticles] = useState<any[]>([]);
  const [trending, setTrending] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);

  useEffect(() => {
    adsApi.getPublic().then(res => setAds(Array.isArray(res.data) ? res.data : [])).catch(() => {});
  }, []);

  const getCategoryArticles = (catId: string, fallbackOffset: number) => {
    const catArts = articles.filter(a => a.category_id === catId || (Array.isArray(a.category_ids) && a.category_ids.includes(catId)));
    if (catArts.length >= 4) return catArts.slice(0, 4);
    const fallback = articles.filter(a => !['jobs', 'videos', 'epaper'].includes(a.category_id) && !catArts.some(c => c.id === a.id));
    return [...catArts, ...fallback.slice(fallbackOffset, fallbackOffset + 4)].slice(0, 4);
  };

  useEffect(() => {
    mounted.current = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [resA, resT] = await Promise.all([
          articleApi.getAll({ limit: 60, search: searchQuery }),
          articleApi.getTrending(5)
        ]);
        if (mounted.current) {
          const fetchedArticles = resA.data.articles || [];
          // If searching and no results, don't show fallback
          if (searchQuery && fetchedArticles.length === 0) {
            setArticles([]);
          } else {
            setArticles(fetchedArticles.length > 0 ? fetchedArticles : FALLBACK_ARTICLES);
          }
          setTrending(resT.data && resT.data.length > 0 ? resT.data : FALLBACK_TRENDING);
        }
      } catch (err) {
        console.error('Error in HomePage:', err);
      } finally {
        if (mounted.current) setLoading(false);
      }
    };
    fetchData();
    return () => { mounted.current = false; };
  }, [searchQuery]);

  const isMobile = useIsMobile();

  if (isMobile) {
    return <MobileNewsFeed />;
  }

  return (
    <div className="space-y-16 bg-white min-h-screen">
      <AdSlot placement="header_banner" ads={ads} />
      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-star-red border-t-transparent"></div></div>
      ) : articles.length > 0 ? (
        <>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Main Big News */}
            <Link to={`/article/${articles[0].slug || articles[0].id}`} className="lg:col-span-8 group cursor-pointer">
              <div className="relative overflow-hidden rounded-3xl h-[450px] md:h-[620px] shadow-2xl border border-slate-200/80 ring-1 ring-black/5">
                <img
                  src={articles[0].image}
                  alt={articles[0].title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D18]/95 via-[#0A0D18]/40 to-transparent flex flex-col justify-end p-8 md:p-10">
                  <span className="bg-star-red text-white px-4 py-1.5 text-sm font-semibold w-fit mb-5 rounded-full shadow-lg border border-v9-gold/40 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-v9-gold animate-pulse" />
                    ముఖ్య వార్త
                  </span>
                  <h2 className="text-3xl md:text-5xl font-medium !text-white leading-tight mb-4 tracking-tight">
                    {articles[0].title}
                  </h2>
                  <p className="text-slate-200 text-lg md:text-xl line-clamp-2 mb-6 max-w-4xl font-medium">
                    {articles[0].excerpt}
                  </p>
                  <div className="flex gap-8 text-slate-300 text-sm font-bold">
                    <span className="flex items-center gap-2"><Clock size={18} className="text-v9-gold" /> {articles[0].submitted_at ? formatDateToIST(articles[0].submitted_at) : (articles[0].time || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}</span>
                    {extractYouTubeThumbnail(articles[0].content) && <span className="flex items-center gap-2 text-v9-gold"><PlayCircle size={18} /> వీడియో వార్త</span>}
                  </div>
                </div>
              </div>
            </Link>

            {/* Side Top News */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {articles.slice(1, 3).map((news) => (
                <Link key={news.id} to={`/article/${news.slug || news.id}`} className="flex-1 group cursor-pointer border border-slate-200/80 rounded-3xl overflow-hidden bg-white shadow-md hover:shadow-2xl hover:border-star-blue/30 transition-all hover:-translate-y-1">
                  <div className="relative h-52">
                    <img src={news.image || extractYouTubeThumbnail(news.content) || '/placeholder.png'} alt={news.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute top-4 left-4 bg-star-blue text-white px-3.5 py-1 text-xs font-semibold rounded-full shadow-md border border-v9-gold/30">
                      {news.category || 'వార్తలు'}
                    </span>
                  </div>
                  <div className="p-6 bg-white">
                    <h3 className="text-xl md:text-2xl font-semibold leading-tight group-hover:text-star-red transition-colors text-slate-800">
                      {news.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 font-normal">{news.submitted_at ? formatDateToIST(news.submitted_at) : (news.time || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Main Content Area (8 Columns) + Sidebar (4 Columns) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-16">
              {/* Latest News and Cinema Side by Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <CategorySection
                  title="తాజా వార్తలు"
                  color="#E11D24"
                  articles={articles}
                  link="/category/latest"
                  layout="vertical"
                />
                <CategorySection
                  title="సినిమా"
                  color="#1E1B84"
                  articles={articles.slice().reverse()}
                  link="/category/movies"
                  layout="vertical"
                />
              </div>

              {/* Video Gallery Section */}
              <section className="bg-gradient-to-br from-[#0A0D18] via-[#121633] to-[#0A0D18] rounded-3xl p-8 md:p-10 text-white shadow-2xl border border-white/10">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="text-3xl md:text-4xl font-semibold flex items-center gap-4">
                    <PlayCircle className="text-v9-gold" size={38} /> వీడియో గ్యాలరీ
                  </h3>
                  <Link to="/category/videos" className="text-sm font-black text-v9-gold hover:text-white transition-colors border-b border-v9-gold/40 pb-1">అన్నీ చూడండి</Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {articles.filter(a => {
                    const isVideoCategory = a.category_id === 'videos' || a.category === 'వీడియోలు';
                    const hasVideoUrl = !!a.video_url;
                    // Auto-detect YouTube links in content if not explicitly set
                    const hasYoutubeLink = a.content && (a.content.includes('youtube.com') || a.content.includes('youtu.be'));
                    return isVideoCategory || hasVideoUrl || hasYoutubeLink;
                  }).slice(0, 2).map((video, idx) => (
                    <VideoGalleryCard key={video.id} video={video} index={idx} />
                  ))}
                  {articles.filter(a => {
                    const isVideoCategory = a.category_id === 'videos' || a.category === 'వీడియోలు';
                    const hasVideoUrl = !!a.video_url;
                    const hasYoutubeLink = a.content && (a.content.includes('youtube.com') || a.content.includes('youtu.be'));
                    return isVideoCategory || hasVideoUrl || hasYoutubeLink;
                  }).length === 0 && (
                    <div className="col-span-full py-10 text-center text-slate-400 font-bold">వీడియోలు ఏమీ లేవు.</div>
                  )}
                </div>
              </section>

            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-4 space-y-10">
              <AdSlot placement="sidebar" ads={ads} />
              <section className="bg-star-gray p-7 rounded-3xl shadow-sm border border-slate-200/80">
                <h3 className="text-2xl font-semibold border-b-4 border-star-red pb-4 mb-7 flex items-center gap-3 text-slate-900">
                  <TrendingUp size={26} className="text-star-red" /> ట్రెండింగ్ వార్తలు
                </h3>
                <div className="space-y-6">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Link key={i} to={`/article/${(i % 4) + 1}`} className="flex gap-5 group cursor-pointer items-start pb-4 border-b border-slate-200/60 last:border-0 last:pb-0">
                      <span className="text-4xl font-brand font-extrabold text-slate-300 group-hover:text-star-red transition-colors leading-none">
                        {i}
                      </span>
                      <div className="space-y-1.5">
                        <p className="text-lg font-semibold leading-tight group-hover:text-star-red transition-colors text-slate-900">
                          {TRENDING_NEWS[i - 1] || "వార్త వివరాలు లోడ్ అవుతున్నాయి..."}
                        </p>
                        <span className="text-xs text-slate-400 font-bold">1200 మంది చదివారు</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>

              <section className="bg-gradient-to-br from-[#1E1B84] via-[#27239E] to-[#0A0D18] rounded-3xl p-8 text-white text-center space-y-5 shadow-2xl relative overflow-hidden group border border-white/10">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                  <BRAND_ICONS.whatsapp className="w-32 h-32" />
                </div>
                <div className="relative z-10 space-y-3">
                  <img src="/v9_logo.png" alt="V9 Studio News" className="h-14 w-14 mx-auto rounded-2xl bg-white p-0.5 shadow-lg object-contain" />
                  <h3 className="text-2xl font-brand font-extrabold tracking-tight">V9 STUDIO NEWS</h3>
                  <p className="text-[11px] font-brand font-bold uppercase tracking-[0.2em] text-v9-gold">Our News For You</p>
                  <p className="text-sm text-indigo-100 font-medium leading-relaxed">తాజా వార్తల కోసం మా వాట్సాప్ ఛానెల్‌లో చేరండి మరియు అప్‌డేట్‌లు పొందండి.</p>
                  <a
                    href={settings.whatsapp_channel_url || DEFAULT_SETTINGS.whatsapp_channel_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full bg-v9-gold text-slate-950 py-3.5 rounded-2xl font-brand font-extrabold hover:bg-star-red hover:text-white transition-all shadow-xl active:scale-95"
                  >
                    Join WhatsApp Channel
                  </a>
                </div>
              </section>
            </aside>
          </div>

          {/* Secondary Rows (Full Width / 12 Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 border-t border-slate-200 pt-16">
            <CategorySection
              title="జాతీయం"
              color="#D97706"
              articles={getCategoryArticles('national', 0)}
              link="/category/national"
              layout="stacked"
            />
            <CategorySection
              title="అంతర్జాతీయం"
              color="#2563EB"
              articles={getCategoryArticles('international', 1)}
              link="/category/international"
              layout="stacked"
            />
            <CategorySection
              title="ఆంధ్రప్రదేశ్"
              color="#1E1B84"
              articles={getCategoryArticles('andhra', 2)}
              link="/category/andhra"
              layout="stacked"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <CategorySection
              title="తెలంగాణ"
              color="#E11D24"
              articles={getCategoryArticles('telangana', 0)}
              link="/category/telangana"
              layout="stacked"
            />
            <CategorySection
              title="బిజినెస్"
              color="#1E1B84"
              articles={getCategoryArticles('business', 1)}
              link="/category/business"
              layout="stacked"
            />
            <CategorySection
              title="క్రీడలు"
              color="#059669"
              articles={getCategoryArticles('sports', 2)}
              link="/category/sports"
              layout="stacked"
            />
          </div>

           {/* Editorial Row */}
          <section className="bg-indigo-50/50 p-10 md:p-12 rounded-3xl border border-indigo-100 shadow-sm">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-4xl font-semibold text-star-blue flex items-center gap-4">
                <div className="w-3 h-10 bg-star-blue" /> సంపాదకీయం
              </h3>
              <Link to="/category/editorial" className="text-sm font-black text-star-blue hover:underline">మరిన్ని</Link>
            </div>
            <div className="flex flex-col md:flex-row gap-12">
              <div className="md:w-1/3">
                <img src="https://picsum.photos/seed/editorial/400/400" className="w-full aspect-square object-cover rounded-3xl shadow-xl border-4 border-white" />
              </div>
              <div className="md:w-2/3 space-y-6">
                <h4 className="text-3xl font-medium leading-tight text-slate-700">ప్రగతి ప్రేరకంగా క్వాంటమ్‌ వ్యాలీ</h4>
                <p className="text-gray-600 text-xl leading-relaxed">
                  దేశాభివృద్ధిలో సాంకేతికత పాత్ర అత్యంత కీలకం. క్వాంటం టెక్నాలజీ రంగంలో భారత్ అగ్రగామిగా ఎదిగేందుకు ఈ వ్యాలీ దోహదపడుతుంది...
                </p>
                <Link to="/article/4" className="inline-block text-star-blue font-black text-lg hover:underline">పూర్తిగా చదవండి →</Link>
              </div>
            </div>
          </section>

          {/* Dynamic Extra Categories in 3-column grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 pt-20 border-t">
            {categories
              .filter(c => !c.parent_id && !['latest', 'movies', 'india', 'national', 'world', 'international', 'andhra-pradesh', 'andhra', 'telangana', 'business', 'sports', 'videos', 'editorial', 'epaper'].includes(c.id))
              .sort((a, b) => (a.sort_order || 999) - (b.sort_order || 999))
              .map((cat, idx) => {
                const catArts = articles.filter(a => a.category_id === cat.id || (Array.isArray(a.category_ids) && a.category_ids.includes(cat.id)));
                if (catArts.length === 0) return null;
                return (
                  <CategorySection
                    key={cat.id}
                    title={cat.name}
                    color="#E11D24"
                    articles={getCategoryArticles(cat.id, idx % 5)}
                    link={cat.path}
                    layout="stacked"
                  />
                );
              })}
          </div>
        </>
      ) : (
        <div className="text-center py-20 text-gray-400 font-bold">ఈ విభాగంలో వార్తలు లేవు.</div>
      )}
    </div>
  );
};

const CategoryPage = () => {

  const { categories } = useData();
  const { categoryId } = useParams();
  const category = Array.isArray(categories) ? categories.find(c => c.id === categoryId || (c.path && c.path.includes(categoryId || ''))) : null;

  const [articles, setArticles] = useState<any[]>([]);
  useEffect(() => {
    let m = true;
    const fetchId = category?.id || categoryId;
    const categoryName = category?.name || '';

    if (fetchId) {
      articleApi.getAll({ category: fetchId, status: 'approved' }).then(res => {
        if (m) {
          const fetched = res.data.articles || [];
          setArticles(fetched);
        }
      }).catch(() => {
        if (m) {
          const filtered = FALLBACK_ARTICLES.filter(a =>
            a.category === categoryName ||
            a.category.toLowerCase() === String(fetchId).toLowerCase()
          );
          setArticles(filtered.length > 0 ? filtered : FALLBACK_ARTICLES.slice(0, 6));
        }
      });
    }
    return () => { m = false; };
  }, [category?.id, categoryId, category?.name]);

  const pageTitle = category?.name || decodeURIComponent(categoryId || '') || "విభాగం";

  return (
    <div className="space-y-8">
      <div className="border-b-4 border-star-red pb-4">
        <h2 className="text-4xl font-black text-star-red">
          {pageTitle}
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-slate-50 rounded-3xl border border-slate-200/80 text-slate-500 font-bold">
            ఈ విభాగంలో ఇంకా వార్తలు లేవు.
          </div>
        ) : articles.map((article, i) => {
          const isVideo = categoryId === 'videos' || article.category_id === 'videos' || article.category === 'వీడియోలు';

          if (isVideo) {
            return (
              <VideoGalleryCard key={article.id} video={article} index={i} />
            );
          }

          return (
            <Link key={article.id} to={'/article/' + (article.slug || article.id)} className="group cursor-pointer border rounded-2xl overflow-hidden bg-white hover:shadow-xl transition-all">
              <div className="relative h-56 overflow-hidden">
                <img src={article.image + '?v=' + i} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6 space-y-3">
                <h3 className="text-xl font-black leading-tight group-hover:text-star-red transition-colors">
                  {article.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-3 font-medium">
                  {article.excerpt}
                </p>
                <div className="flex justify-between items-center pt-4 border-t text-xs text-gray-400 font-bold">
                  <span>{article.time}</span>
                  <span className="flex items-center gap-1"><Share2 size={12} /> షేర్</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const handleShare = (title: string, text: string, url: string) => {
  if (navigator.share) {
    navigator.share({ title, text, url }).catch(console.error);
  } else {
    navigator.clipboard.writeText(url);
  }
};

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return isMobile;
};

const MobileNewsCard = ({ article, index, total, isFullMode, onToggleFullMode, onNext, onLockSwiper }: { article: Article, index: number, total: number, isFullMode: boolean, onToggleFullMode: (full: boolean) => void, onNext: () => void, onLockSwiper: (lock: boolean) => void }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const [isSwiperLocked, setIsSwiperLocked] = useState(false);
  const [showHint, setShowHint] = useState(index === 0);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const touchStartY = useRef(0);
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  useEffect(() => {
    if (index !== 0) return;
    const hideHint = () => setShowHint(false);
    window.addEventListener('touchstart', hideHint, { once: true });
    window.addEventListener('mousedown', hideHint, { once: true });
    return () => {
      window.removeEventListener('touchstart', hideHint);
      window.removeEventListener('mousedown', hideHint);
    };
  }, [index]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const atBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 10;
    const atTop = target.scrollTop <= 5;
    setIsAtBottom(atBottom);

    if (isFullMode) {
      const lock = !atBottom && !atTop;
      setIsSwiperLocked(lock);
      onLockSwiper(lock);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    if (isFullMode) {
      // Proactively lock swiper when touching the content in full mode
      setIsSwiperLocked(true);
      onLockSwiper(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isFullMode) return;

    const target = e.currentTarget as HTMLDivElement;
    const touchCurrentY = e.touches[0].clientY;
    const deltaY = touchStartY.current - touchCurrentY;

    const atTop = target.scrollTop <= 5;
    const atBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 5;

    // deltaY > 0 means swiping UP (scrolling DOWN)
    // deltaY < 0 means swiping DOWN (scrolling UP)

    if (atTop && deltaY < 0) {
      // At top and swiping down -> allow swiper to go to previous
      setIsSwiperLocked(false);
      onLockSwiper(false);
    } else if (atBottom && deltaY > 0) {
      // At bottom and swiping up -> allow swiper to go to next
      setIsSwiperLocked(false);
      onLockSwiper(false);
    } else {
      // In the middle or swiping into content -> lock swiper and allow internal scroll
      setIsSwiperLocked(true);
      onLockSwiper(true);
      e.stopPropagation();
    }
  };

  const [isSaved, setIsSaved] = useState(false);
  const ui = useUi();

  const readLocalIds = () => {
    try {
      const raw = localStorage.getItem('saved_article_ids');
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.map((n) => Number(n)).filter((n) => Number.isFinite(n)) : [];
    } catch {
      return [];
    }
  };

  const writeLocalIds = (ids: number[]) => {
    localStorage.setItem('saved_article_ids', JSON.stringify(ids));
  };

  useEffect(() => {
    const idNum = Number(article.id);
    if (Number.isFinite(idNum)) {
      setIsSaved(readLocalIds().includes(idNum));
    }
  }, [article.id]);

  const toggleSaved = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const idNum = Number(article.id);
    if (!Number.isFinite(idNum)) return;
    try {
      const hasUserToken = !!localStorage.getItem('user_token');
      if (hasUserToken) {
        if (isSaved) await savedApi.unsave(idNum);
        else await savedApi.save(idNum);
      } else {
        const ids = readLocalIds();
        const next = isSaved ? ids.filter((id) => id !== idNum) : [...ids, idNum];
        writeLocalIds(next);
      }
      setIsSaved((v) => !v);
      ui.toast(isSaved ? 'Removed from saved' : 'Saved', 'success');
    } catch (err) {
      console.error(err);
      ui.toast('Failed to update saved', 'error');
    }
  };

  useEffect(() => {
    if (!isFullMode) {
      setIsAtBottom(true);
      setIsSwiperLocked(false);
      onLockSwiper(false);
    } else {
      setIsAtBottom(false);
      setIsSwiperLocked(true);
      onLockSwiper(true);
    }
  }, [isFullMode, onLockSwiper]);

  const handleShare = async () => {
    const shareData = {
      title: article.title,
      text: article.excerpt,
      url: `${window.location.origin}/article/${article.slug || article.id}`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(shareData.url);
      ui.toast('Link copied to clipboard', 'info');
    }
  };

  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likeCount, setLikeCount] = useState(article.likes_count || 0);
  const [dislikeCount, setDislikeCount] = useState(article.dislikes_count || 0);
  const [showComments, setShowComments] = useState(false);

  const formatTime = (dateStr: string) => {
    if (!dateStr) return 'ఇప్పుడే';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHrs < 1) {
      const mins = Math.floor(diffMs / (1000 * 60));
      return mins <= 1 ? 'ఇప్పుడే' : `${mins} నిమిషాల క్రితం`;
    }
    if (diffHrs < 24) {
      return `${diffHrs} గంటల క్రితం`;
    }

    return new Intl.DateTimeFormat('te-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  };

  const handleLike = async () => {
    if (!user) {
      ui.toast('Please login to like articles', 'info');
      navigate('/profile');
      return;
    }
    try {
      if (liked) {
        setLiked(false);
        setLikeCount(prev => prev - 1);
      } else {
        setLiked(true);
        setLikeCount(prev => prev + 1);
        if (disliked) {
          setDisliked(false);
          setDislikeCount(prev => prev - 1);
        }
        await articleApi.react(article.id, 'like');
      }
    } catch (err) { console.error(err); }
  };

  const handleDislike = async () => {
    if (!user) {
      ui.toast('Please login to interact', 'info');
      navigate('/profile');
      return;
    }
    try {
      if (disliked) {
        setDisliked(false);
        setDislikeCount(prev => prev - 1);
      } else {
        setDisliked(true);
        setDislikeCount(prev => prev + 1);
        if (liked) {
          setLiked(false);
          setLikeCount(prev => prev - 1);
        }
        await articleApi.react(article.id, 'dislike');
      }
    } catch (err) { console.error(err); }
  };

  const handleComment = () => {
    if (!user) {
      ui.toast('Please login to comment', 'info');
      navigate('/profile');
      return;
    }
    setShowComments(true);
  };

  const handleMore = () => {
    // Show a simple action menu via toast for now, or just share
    handleShare();
  };

  return (
    <div className="h-screen w-full bg-white flex flex-col relative overflow-hidden">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        className={`h-full w-full overflow-y-scroll scrollbar-hide flex flex-col overscroll-contain ${isSwiperLocked ? 'swiper-no-swiping' : ''}`}
        style={{ touchAction: isFullMode ? 'pan-y' : 'auto' }}
      >
        {/* Image Section */}
        <div className="relative w-full aspect-[4/3] shrink-0">
          <img
            src={article.image || extractYouTubeThumbnail(article.content) || '/placeholder.png'}
            alt={article.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-2 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/15 shadow-lg">
            <img
              src="/v9_logo.png"
              alt="V9 Studio News"
              className="h-8 w-8 rounded-lg object-contain bg-white p-0.5"
            />
            <div className="flex flex-col leading-none">
              <span className="text-[10px] font-brand font-extrabold text-white tracking-tight">V9 STUDIO NEWS</span>
              <span className="text-[8px] font-brand font-bold text-v9-gold uppercase tracking-wider">Our News For You</span>
            </div>
          </div>

          {/* Client-side Watermark Overlay */}
          <div className="absolute bottom-2 right-2 pointer-events-none z-10">
            <div style={{
              backgroundColor: 'rgba(10,13,24,0.65)',
              padding: '3px 8px',
              borderRadius: '6px',
              backdropFilter: 'blur(4px)',
              border: '1px solid rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}>
              <img src="/v9_logo.png" className="h-5 w-5 rounded object-contain bg-white" alt="" />
              <span style={{
                color: '#ffffff',
                fontSize: '11px',
                fontFamily: 'Arial, Helvetica, sans-serif',
                fontWeight: '900',
                letterSpacing: '0.2px',
                textTransform: 'lowercase'
              }}>
                v9studionews.com
              </span>
            </div>
          </div>
          <div className="absolute top-6 right-6 flex flex-row gap-2 items-center z-20">
            <button
              onClick={() => navigate('/profile')}
              className="p-1.5 backdrop-blur-md rounded-full border bg-black/30 text-white border-white/10 shadow-lg active:scale-90 transition-all"
            >
              <User size={18} />
            </button>
            <button
              onClick={toggleSaved}
              className={cn(
                "p-1.5 backdrop-blur-md rounded-full border transition-all active:scale-90",
                isSaved
                  ? "bg-star-red text-white border-star-red shadow-lg"
                  : "bg-black/30 text-white border-white/10"
              )}
            >
              <Bookmark size={16} />
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-6 space-y-4 pb-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-star-red rounded-full animate-pulse" />
              <span className="text-star-red text-[11px] font-semibold uppercase tracking-wider">
                {article.category}
              </span>
            </div>
          </div>

          <h1 className="text-3xl md:text-4xl font-medium text-slate-700 leading-[1.2] tracking-tight">
            {article.title}
          </h1>

          <div className={`transition-all duration-500 ${!isFullMode ? 'relative mb-6 pb-20' : ''}`}>
            {!isFullMode ? (
              <div className="space-y-6">
                <div className="relative">
                  <p className="text-[1.25rem] font-telugu-heading font-light leading-relaxed text-slate-600 px-0 line-clamp-[10]">
                    {article.excerpt || (article.content ? article.content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').substring(0, 250) + '...' : 'వార్త వివరాలు లోడ్ అవుతున్నాయి...')}
                  </p>
                  <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent pointer-events-none" />
                </div>
              </div>
            ) : (
              <div className="prose prose-lg max-w-none text-gray-700 font-medium leading-relaxed pb-10">
                <div
                  className="text-[1.25rem] font-telugu-heading font-light leading-relaxed text-slate-600 ql-editor !p-0 rich-content"
                  dangerouslySetInnerHTML={{ __html: (article.content || article.excerpt || "").replace(/&nbsp;/g, ' ') }}
                />
              </div>
            )}
          </div>


          {isFullMode && (
            <div className="pt-12 pb-20 space-y-12">
              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-4 bg-white px-8 py-4 rounded-[2rem] shadow-sm border border-gray-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleLike(); }}
                    className={cn("flex items-center gap-2 transition-colors", liked ? "text-star-red" : "text-gray-400")}
                  >
                    <ThumbsUp size={24} fill={liked ? "currentColor" : "none"} />
                    <span className="font-black text-sm">{likeCount}</span>
                  </button>
                  <div className="w-px h-6 bg-gray-100 mx-2" />
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDislike(); }}
                    className={cn("flex items-center gap-2 transition-colors", disliked ? "text-star-blue" : "text-gray-400")}
                  >
                    <ThumbsDown size={24} fill={disliked ? "currentColor" : "none"} />
                  </button>
                  <div className="w-px h-6 bg-gray-100 mx-2" />
                  <button
                    onClick={(e) => { e.stopPropagation(); handleComment(); }}
                    className="flex items-center gap-2 text-gray-400"
                  >
                    <MessageCircle size={24} />
                    <span className="font-black text-sm">{article.comments_count || 0}</span>
                  </button>
                  <div className="w-px h-6 bg-gray-100 mx-2" />
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowShareOptions(true); }}
                    className="text-gray-400 hover:text-star-red transition-colors"
                  >
                    <Share2 size={24} />
                  </button>
                </div>
                <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">End of Article</p>
              </div>

              <div className="text-center">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="inline-flex items-center gap-2 text-gray-400 font-bold text-sm"
                >
                  <ArrowDown size={16} /> తదుపరి వార్త కోసం వేచి ఉండండి (Loading Next Story...)
                </motion.div>
                <button
                  onClick={() => {
                    onToggleFullMode(false);
                    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full mt-8 py-5 bg-white border border-gray-100 rounded-3xl font-black text-gray-500 hover:bg-gray-50 active:scale-95 transition-all shadow-sm"
                >
                  BACK TO COVER
                </button>
              </div>
            </div>
          )}
        </div>
        {/* Reduced Bottom Spacer for tighter layout */}
        <div className="h-[120px] w-full shrink-0" />
      </div>

      <AnimatePresence>
        {showShareOptions && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareOptions(false)}
              className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-sm bg-white z-[110] rounded-[2.5rem] p-8 shadow-2xl overflow-hidden border border-gray-100"
            >
              <h3 className="text-xl font-black text-gray-900 mb-8 text-center">వార్తను షేర్ చేయండి</h3>
              <div className="grid grid-cols-4 gap-2 mb-8">
                <button
                  onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(article.title + ' ' + window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-[#25D366] rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
                    <BRAND_ICONS.whatsapp className="w-8 h-8" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">WhatsApp</span>
                </button>
                <button
                  onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-[#1877F2] rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
                    <BRAND_ICONS.facebook className="w-8 h-8" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">Facebook</span>
                </button>
                <button
                  onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
                    <BRAND_ICONS.x className="w-7 h-7" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">X (Twitter)</span>
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/article/${article.slug || article.id}`);
                    ui.toast('లింక్ కాపీ చేయబడింది!', 'success');
                    setShowShareOptions(false);
                  }}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-600 shadow-lg active:scale-90 transition-all">
                    <LinkIcon size={22} />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">Copy Link</span>
                </button>
              </div>
              <button
                onClick={() => setShowShareOptions(false)}
                className="w-full py-4 bg-gray-100 text-gray-900 font-black rounded-2xl text-sm hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Fixed Sticky 'Read More' Button - Positioned perfectly just above the footer */}
      {!isFullMode && (
        <div className="absolute bottom-[66px] left-0 right-0 z-40 flex justify-center bg-gradient-to-t from-white via-white/95 to-transparent pt-16 pb-4 px-6">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFullMode(true);
            }}
            className="px-10 py-3.5 bg-star-red text-white font-black rounded-full flex items-center justify-center gap-3 active:scale-95 transition-all text-base shadow-xl shadow-star-red/20 z-10"
          >
            పూర్తిగా చదవండి <ChevronDown size={20} />
          </button>
        </div>
      )}

      {/* Comment Drawer Placeholder */}
      <AnimatePresence>
        {showComments && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowComments(false)}
              className="absolute inset-0 bg-black/40 z-[200]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="absolute inset-x-0 bottom-0 bg-white rounded-t-[2.5rem] p-8 pb-28 z-[210] shadow-2xl h-[70vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black">కామెంట్స్ (12)</h3>
                <button onClick={() => setShowComments(false)} className="p-2 bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
                <a
                  href="https://wa.me/918341662662"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fixed bottom-16 right-4 z-[999] bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all active:scale-95 group"
                >
                  <BRAND_ICONS.whatsapp size={24} />
                </a>
                {[1, 2, 3].map((c) => (
                  <div key={c} className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-400 shrink-0">
                      U{c}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-gray-900">User {c}</span>
                        <span className="text-[10px] text-gray-400 font-bold">2h ago</span>
                      </div>
                      <p className="text-sm text-gray-600 font-medium leading-relaxed">
                        {c === 1 ? 'చాలా మంచి వార్త! అమరావతి అభివృద్ధి పనులు వేగవంతం కావడం సంతోషకరం.' :
                          c === 2 ? 'నిజమైన అభివృద్ధి అంటే ఇదే. ప్రభుత్వం తీసుకున్న ఈ నిర్ణయం అభినందనీయం.' :
                            'మరిన్ని వివరాలు అందిస్తారని ఆశిస్తున్నాం. మంచి కవరేజ్!'}
                      </p>
                      <div className="flex items-center gap-4 pt-1">
                        <button className="text-[10px] font-black text-gray-400 hover:text-star-red transition-colors">LIKE</button>
                        <button className="text-[10px] font-black text-gray-400 hover:text-star-red transition-colors">REPLY</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t flex gap-3">
                <input
                  type="text"
                  placeholder="మీ అభిప్రాయాన్ని తెలపండి..."
                  className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-star-red outline-none"
                />
                <button className="bg-star-red text-white p-3 rounded-xl shadow-lg shadow-star-red/20 active:scale-95 transition-transform">
                  <Send size={20} />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Flip Hint Overlay */}
      {showHint && !isFullMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center bg-black/40 z-[100]"
        >
          <div className="text-white text-center space-y-4">
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              <ArrowUp size={48} className="text-star-red" />
            </motion.div>
            <p className="text-2xl font-black tracking-widest">పైకి స్క్రోల్ చేయండి</p>
            <p className="text-xs font-bold opacity-60 uppercase tracking-[0.3em]">Swipe up for more</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

const MobileBottomNav = () => {
  const { categories } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [showCategories, setShowCategories] = useState(false);
  const [activeParent, setActiveParent] = useState<string | null>(null);
  const ui = useUi();

  // Fixed footer visibility as per user request
  const isVisible = true;

  const handleShare = () => {
    const isArticle = location.pathname.startsWith('/article/');
    const url = window.location.href;
    const title = isArticle ? document.title : 'V9 Studio News - Our News For You';

    const waUrl = `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`;
    window.open(waUrl, '_blank');
  };
  const displayedCategories = activeParent
    ? categories.filter(c => c.parent_id === activeParent)
    : categories.filter(c => !c.parent_id);

  return (
    <>
      <div className={cn(
        "fixed bottom-0 left-0 right-0 z-[150] bg-gray-950 px-2 py-1 flex justify-between items-center border-t border-white/5 transition-transform duration-300",
        !isVisible && "translate-y-full"
      )}>
        <button
          onClick={() => { navigate('/'); setActiveParent(null); }}
          className="flex-1 flex flex-col items-center gap-0.5 text-gray-500 hover:text-white transition-colors"
        >
          <HomeIcon size={20} />
          <span className="text-[9px] font-black uppercase">News</span>
        </button>

        <button
          onClick={() => setShowCategories(true)}
          className="flex-1 flex flex-col items-center gap-0.5 text-gray-500 hover:text-white transition-colors"
        >
          <LayoutGrid size={20} />
          <span className="text-[9px] font-black uppercase">Categories</span>
        </button>

        <button
          onClick={handleShare}
          className="flex-1 flex flex-col items-center gap-0.5 relative"
        >
          <div className="w-12 h-12 bg-[#25D366] rounded-full flex items-center justify-center text-white -mt-8 shadow-lg shadow-[#25D366]/20 border-4 border-gray-950 active:scale-90 transition-transform">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
          </div>
          <span className="text-[9px] font-black uppercase mt-0.5 text-[#25D366]">Share</span>
        </button>

        <button
          onClick={() => { navigate('/category/latest'); setActiveParent(null); }}
          className="flex-1 flex flex-col items-center gap-0.5 text-gray-500 hover:text-white transition-colors"
        >
          <TrendingUp size={20} />
          <span className="text-[9px] font-black uppercase">Viral</span>
        </button>

        <button
          onClick={() => { navigate('/epaper'); }}
          className="flex-1 flex flex-col items-center gap-0.5 text-gray-500 hover:text-white transition-colors"
        >
          <Newspaper size={20} />
          <span className="text-[9px] font-black uppercase">E-Paper</span>
        </button>
      </div>

      <AnimatePresence>
        {showCategories && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="fixed inset-x-0 bottom-0 z-[160] bg-white rounded-t-[3rem] p-8 shadow-2xl border-t border-gray-100 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-2">
                {activeParent && (
                  <button onClick={() => setActiveParent(null)} className="p-2 bg-gray-100 rounded-full mr-2">
                    <ChevronLeft size={18} />
                  </button>
                )}
                <h3 className="text-2xl font-black text-gray-900">
                  {activeParent ? categories.find(c => c.id === activeParent)?.name : "వార్తా విభాగాలు (Live)"}
                </h3>
              </div>
              <button onClick={() => setShowCategories(false)} className="p-2 bg-gray-100 rounded-full">
                <X size={20} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3.5">
              {displayedCategories.map(cat => {
                const hasChildren = categories.some(c => c.parent_id === cat.id || (cat.id === 'andhra' && c.parent_id === 'ap'));
                const CatIcon = getCategoryIcon(cat.id, cat.parent_id);
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      if (hasChildren && !activeParent) {
                        setActiveParent(cat.id);
                      } else {
                        navigate(`/category/${cat.id}`);
                        setShowCategories(false);
                      }
                    }}
                    className="flex flex-col items-center gap-2 p-3.5 bg-slate-50 border border-slate-200/70 rounded-2xl hover:bg-star-blue/5 hover:border-star-blue/30 transition-all group"
                  >
                    <div className="w-11 h-11 bg-gradient-to-br from-star-blue/10 via-white to-star-red/10 rounded-xl flex items-center justify-center shadow-sm text-star-blue group-hover:text-star-red ring-1 ring-slate-200/60 transition-colors">
                      <CatIcon size={20} />
                    </div>
                    <span className="text-[11px] font-black text-slate-700 line-clamp-1">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const MobileNewsFeed = () => {

  const { categories } = useData();
  const swiperRef = useRef<any>(null);
  const [isFullMode, setIsFullMode] = useState(false);
  const [articles, setArticles] = useState<any[]>([]);

  useEffect(() => {
    let m = true;
    articleApi.getAll({ limit: 50 }).then(res => {
      if (m) {
        const fetched = res.data?.articles;
        setArticles(Array.isArray(fetched) && fetched.length > 0 ? fetched : FALLBACK_ARTICLES);
      }
    }).catch(() => {
      if (m) setArticles(FALLBACK_ARTICLES);
    });
    return () => { m = false; };
  }, []);

  const handleLockSwiper = (lock: boolean) => {
    if (swiperRef.current) {
      swiperRef.current.allowTouchMove = !lock;
      swiperRef.current.mousewheel.enabled = !lock;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black">
      <Swiper
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        direction={'vertical'}
        mousewheel={true}
        noSwiping={true}
        noSwipingClass="swiper-no-swiping"
        onSlideChange={(swiper) => {
          const art = articles[swiper.activeIndex];
          if (art) {
            // Update URL for deep linking without adding to history
            window.history.replaceState(null, '', `/article/${art.slug || art.id}`);
            // Update document title for sharing
            document.title = art.title;
          }
        }}
        modules={[Mousewheel]}
        className="h-full w-full"
      >
        {articles.map((article, i) => (
          <SwiperSlide key={article.id}>
            <MobileNewsCard
              article={article}
              index={i}
              total={articles.length}
              isFullMode={isFullMode}
              onToggleFullMode={(full) => setIsFullMode(full)}
              onNext={() => swiperRef.current?.slideNext()}
              onLockSwiper={handleLockSwiper}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

const CheckEditorsPage = () => {
  const { categories } = useData();
  const [editors, setEditors] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setEditors([]);
      setHasSearched(false);
      return;
    }
    setLoading(true);
    setHasSearched(true);
    try {
      const res = await editorsApi.getAll(trimmed);
      setEditors(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching editors:', err);
      setEditors([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-star-blue/10 text-star-blue text-xs font-brand font-extrabold uppercase tracking-widest">
          <CheckCircle size={14} className="text-star-red" /> Official Verification
        </span>
        <h1 className="text-3xl md:text-5xl font-brand font-extrabold text-slate-900">
          Check <span className="text-star-red">Reporter ID</span>
        </h1>
        <p className="text-slate-500 font-medium max-w-xl mx-auto text-sm md:text-base">
          Enter a Reporter / Employee ID or Email to view and verify their official V9 Studio News ID.
        </p>
      </div>

      <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Employee ID (e.g. V9-101) or Email..."
            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-star-blue/30 focus:border-star-blue outline-none transition-all"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3.5 bg-star-blue hover:bg-star-red text-white font-brand font-extrabold rounded-2xl shadow-lg transition-all active:scale-95"
        >
          Verify
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-star-red border-t-transparent" />
        </div>
      ) : !hasSearched ? (
        <div className="text-center py-16 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-2">
          <Users size={36} className="mx-auto text-slate-300" />
          <p className="text-slate-600 font-bold">Enter an Employee ID or Email to verify.</p>
          <p className="text-xs text-slate-400 font-medium">Editor details are only shown when verified by ID or Email.</p>
        </div>
      ) : editors.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-2">
          <Users size={36} className="mx-auto text-slate-300" />
          <p className="text-slate-600 font-bold">No verified editor found.</p>
          <p className="text-xs text-slate-400 font-medium">Please check the Employee ID or Email and try again.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {editors.map((ed) => (
            <div key={ed.id} className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col gap-4">
              {ed.avatar && (
                <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                  <img
                    src={ed.avatar}
                    alt={ed.name}
                    className="w-full h-auto max-h-72 object-contain mx-auto"
                  />
                </div>
              )}
              <div className="flex items-center gap-4">
                {!ed.avatar && (
                  <img
                    src="/v9_logo.png"
                    alt={ed.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-200 bg-slate-50 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-brand font-extrabold text-lg text-slate-900 truncate">{ed.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-black border border-emerald-200">
                      <CheckCircle size={11} /> Verified
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {ed.role === 'admin' ? 'Chief Editor' : 'Reporter / Editor'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs font-bold">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 uppercase tracking-wider">Reporter ID</span>
                  <span className="px-3 py-1 rounded-lg bg-star-blue/10 text-star-blue font-brand font-extrabold">
                    {ed.emp_id || 'Assigned'}
                  </span>
                </div>
                {ed.email && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 uppercase tracking-wider">Email</span>
                    <span className="text-slate-700 truncate">{ed.email}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 uppercase tracking-wider">News Posted</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-star-red/10 text-star-red font-brand font-extrabold">
                    {ed.post_count ?? 0} Articles
                  </span>
                </div>
                {ed.joined_date && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 uppercase tracking-wider">Joined</span>
                    <span className="text-slate-600">{new Date(ed.joined_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                )}
                {Array.isArray(ed.allowed_categories) && ed.allowed_categories.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <span className="text-slate-400 uppercase tracking-wider block">Assigned Categories</span>
                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto custom-scrollbar">
                      {ed.allowed_categories.map((catId: string) => {
                        const catObj = categories.find(c => c.id === catId);
                        return (
                          <span key={catId} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                            {catObj?.name || catId}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ContactPage = () => {
  const { settings } = useData();
  const [formData, setFormData] = useState({ name: '', message: '' });
  const ui = useUi();

  const handleWhatsAppForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.message) {
      ui.toast('Please fill all fields', 'error');
      return;
    }
    const text = `Name: ${formData.name}\nMessage: ${formData.message}`;
    const url = `https://wa.me/${settings.whatsapp_number || '919666456689'}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-black text-gray-900">సంప్రదించండి</h1>
        <p className="text-gray-500 font-bold max-w-xl mx-auto">V9 Studio News (Our News For You) తో కనెక్ట్ అవ్వండి. మీకు ఏవైనా సందేహాలు ఉన్నా, సమాచారం అందించాలన్నా ఈ క్రింది మార్గాల ద్వారా మమ్మల్ని సంప్రదించవచ్చు.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Primary Actions */}
        <div className="space-y-6">
          <a
            href={settings.whatsapp_channel_url || DEFAULT_SETTINGS.whatsapp_channel_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-6 bg-green-50 rounded-3xl border-2 border-green-100 hover:border-green-500 transition-all group shadow-sm hover:shadow-md"
          >
            <div className="w-14 h-14 bg-[#25D366] text-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <BRAND_ICONS.whatsapp className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-lg">Join WhatsApp Channel</h3>
              <p className="text-sm text-green-700 font-bold">తాజా వార్తల అప్‌డేట్స్ కోసం</p>
            </div>
          </a>

          <a
            href={`https://wa.me/${settings.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-6 bg-blue-50 rounded-3xl border-2 border-blue-100 hover:border-blue-500 transition-all group shadow-sm hover:shadow-md"
          >
            <div className="w-14 h-14 bg-[#25D366] text-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <BRAND_ICONS.whatsapp className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-lg">Contact on WhatsApp</h3>
              <p className="text-sm text-blue-700 font-bold">మా టీమ్‌తో నేరుగా చాట్ చేయండి</p>
            </div>
          </a>

          <div className="grid grid-cols-2 gap-4">
            <a href={`tel:${settings.contact_phone || DEFAULT_SETTINGS.contact_phone}`} className="flex flex-col items-center gap-2 p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:bg-gray-100 transition-all group shadow-sm text-center">
              <Phone className="text-star-red group-hover:scale-110 transition-transform" size={24} />
              <span className="font-black text-sm text-gray-700">Call Us</span>
              <span className="text-xs font-bold text-gray-500">+91 9666456689</span>
            </a>
            <a href={`mailto:${settings.contact_email || DEFAULT_SETTINGS.contact_email}`} className="flex flex-col items-center gap-2 p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:bg-gray-100 transition-all group shadow-sm text-center">
              <Mail className="text-star-red group-hover:scale-110 transition-transform" size={24} />
              <span className="font-black text-sm text-gray-700">Email Us</span>
              <span className="text-xs font-bold text-gray-500 break-all">v9studionews@gmail.com</span>
            </a>
          </div>

          <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/70 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="text-star-blue shrink-0 mt-1" size={18} />
              <div>
                <h4 className="font-black text-xs uppercase tracking-wider text-star-blue">Registered / Corporate Address</h4>
                <p className="text-sm font-medium text-slate-600 mt-0.5">
                  9-2-401/, Road No. 4B, Banjara Hills, Hyderabad, Telangana – 500034.
                </p>
                <p className="text-xs font-bold text-star-blue mt-1">headoffice@v9studionews.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-3 border-t border-slate-200/70">
              <Building2 className="text-star-red shrink-0 mt-1" size={18} />
              <div>
                <h4 className="font-black text-xs uppercase tracking-wider text-star-red">Branch Office</h4>
                <p className="text-sm font-medium text-slate-600 mt-0.5">
                  Door No. 3-19, Arundalpet, Governor Peta, Vijayawada, Andhra Pradesh – 520001.
                </p>
                <p className="text-xs font-bold text-star-red mt-1">v9studionews@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
          <h3 className="text-2xl font-black text-gray-900">మాకు సందేశం పంపండి</h3>
          <form onSubmit={handleWhatsAppForm} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">మీ పేరు (Your Name)</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl font-bold focus:ring-2 focus:ring-star-red outline-none transition-all"
                placeholder="మీ పేరు నమోదు చేయండి"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">సందేశం (Message)</label>
              <textarea
                required
                rows={4}
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl font-bold focus:ring-2 focus:ring-star-red outline-none resize-none transition-all"
                placeholder="మేము మీకు ఎలా సహాయపడగలము?"
              />
            </div>
            <button type="submit" className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-black shadow-lg shadow-green-500/20 hover:bg-[#128C7E] transition-all flex items-center justify-center gap-2 active:scale-95">
              <Send size={18} /> Send via WhatsApp
            </button>
          </form>
        </div>
      </div>

      {/* Social Links */}
      <div className="text-center space-y-8 bg-gray-50 p-10 rounded-[3rem] border border-gray-100">
        <h3 className="text-xl font-black text-gray-900">Follow us on Social Media</h3>
        <div className="flex flex-wrap justify-center gap-6">
          <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="w-16 h-16 bg-white shadow-sm border border-gray-100 text-[#1877F2] rounded-2xl flex items-center justify-center hover:scale-110 transition-transform hover:shadow-lg"><BRAND_ICONS.facebook className="w-8 h-8" /></a>
          <a href={settings.twitter_url} target="_blank" rel="noopener noreferrer" className="w-16 h-16 bg-white shadow-sm border border-gray-100 text-black rounded-2xl flex items-center justify-center hover:scale-110 transition-transform hover:shadow-lg"><BRAND_ICONS.x className="w-8 h-8" /></a>
          <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="w-16 h-16 bg-white shadow-sm border border-gray-100 text-[#E4405F] rounded-2xl flex items-center justify-center hover:scale-110 transition-transform hover:shadow-lg"><BRAND_ICONS.instagram className="w-8 h-8" /></a>
          <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" className="w-16 h-16 bg-white shadow-sm border border-gray-100 text-[#FF0000] rounded-2xl flex items-center justify-center hover:scale-110 transition-transform hover:shadow-lg"><BRAND_ICONS.youtube className="w-8 h-8" /></a>
        </div>
        <div className="mt-8 pt-4">
        </div>
      </div>
    </div>
  );
};

const WhatsAppBanner = () => {
  const { settings } = useData();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(!localStorage.getItem('wa_banner_dismissed'));

  if (!isVisible) return null;
  if (location.pathname === '/contact' || location.pathname.startsWith('/admin') || location.pathname.startsWith('/employee')) return null;

  return (
    <div className="bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white py-2.5 relative">
      <div className="container mx-auto px-4 flex justify-between items-center pr-12">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-white/20 rounded-lg">
            <BRAND_ICONS.whatsapp className="w-[18px] h-[18px]" />
          </div>
          <span className="font-black italic text-sm tracking-tight">For latest news updates follow V9 Studio News WhatsApp Channel!</span>
        </div>
        <a
          href={settings.whatsapp_channel_url || DEFAULT_SETTINGS.whatsapp_channel_url}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white text-[#128C7E] px-6 py-1.5 rounded-full font-black text-[10px] hover:bg-gray-50 transition-all shadow-lg active:scale-95"
        >
          FOLLOW CHANNEL
        </a>
      </div>
      <button
        onClick={() => {
          setIsVisible(false);
          localStorage.setItem('wa_banner_dismissed', 'true');
        }}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 hover:bg-white/20 rounded-full transition-colors"
        title="Dismiss"
      >
        <X size={18} />
      </button>
    </div>
  );
};

const FloatingContactButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  if (location.pathname === '/contact' || location.pathname.startsWith('/admin') || location.pathname.startsWith('/employee')) return null;
  return (
    <button
      onClick={() => navigate('/contact')}
      className="fixed bottom-10 right-6 w-14 h-14 bg-[#25D366] text-white rounded-full shadow-2xl flex items-center justify-center z-[140] active:scale-90 transition-transform md:hidden animate-bounce-slow"
    >
      <BRAND_ICONS.whatsapp className="w-7 h-7" />
      <div className="absolute -top-1 -right-1 w-4 h-4 bg-white border-2 border-[#25D366] rounded-full animate-pulse" />
    </button>
  );
};

const Layout = ({ children, onMenuToggle }: { children: React.ReactNode, onMenuToggle: () => void }) => {
  const { categories, breakingNews } = useData();
  const location = useLocation();
  const isMobile = useIsMobile();
  const isAdmin = location.pathname.startsWith('/admin') && !location.pathname.startsWith('/admin/login');
  const isEmployee = location.pathname.startsWith('/employee') && !location.pathname.startsWith('/employee/login');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/admin/login' || location.pathname === '/employee/login';

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (isAdmin) {
    return <AdminLayout>{children}</AdminLayout>;
  }

  if (isEmployee) {
    return <EmployeeLayout>{children}</EmployeeLayout>;
  }

  const [searchParams] = useSearchParams();
  const isEPaperViewer = location.pathname === '/epaper' && searchParams.get('mode') === 'viewer';

  if (isMobile) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        {!isEPaperViewer && <Header onMenuToggle={onMenuToggle} />}
        <main className="flex-1">
          {children}
        </main>
        {!isEPaperViewer && <MobileBottomNav />}
        <FloatingContactButton />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white !bg-white font-sans selection:bg-star-red selection:text-white">
      <WhatsAppBanner />
      <Header onMenuToggle={onMenuToggle} />

      {/* Breaking News Ticker */}
      <div className="bg-gradient-to-r from-[#B91C1C] via-[#E11D24] to-[#B91C1C] text-white py-2 overflow-hidden relative shadow-sm">
        <div className="container mx-auto px-4 flex items-center">
          <span className="bg-v9-gold text-slate-950 px-2.5 py-0.5 text-[10px] font-brand font-extrabold mr-4 shrink-0 rounded uppercase shadow-sm flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-star-red animate-pulse" />
            Breaking
          </span>
          <div className="flex-1 overflow-hidden">
            <motion.div
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="flex gap-16 whitespace-nowrap text-sm font-black"
            >
              {(breakingNews.length > 0 ? breakingNews : TRENDING_NEWS.map((text, i) => ({ id: `fallback-${i}`, text } as any))).map((news: any, i) => {
                const content = (
                  <span className="hover:underline cursor-pointer flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-white rounded-full" /> {news.text || news}
                  </span>
                );
                if (news.article_slug) {
                  return <Link key={i} to={`/article/${news.article_slug}`}>{content}</Link>;
                }
                return content;
              })}
              {/* Duplicate for seamless loop */}
              {(breakingNews.length > 0 ? breakingNews : TRENDING_NEWS.map((text, i) => ({ id: `fallback-dup-${i}`, text } as any))).map((news: any, i) => {
                const content = (
                  <span className="hover:underline cursor-pointer flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-white rounded-full" /> {news.text || news}
                  </span>
                );
                if (news.article_slug) {
                  return <Link key={`dup-${i}`} to={`/article/${news.article_slug}`}>{content}</Link>;
                }
                return content;
              })}
            </motion.div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 flex-1">
        {children}
      </main>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

const StaticPage = ({ title, slug }: { title: string; slug: string }) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cmsApi.getOne(slug)
      .then(res => {
        if (res.data && res.data.content) {
          setContent(res.data.content);
        }
      })
      .catch(err => console.error('CMS fetch error:', err))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-black border-b-4 border-star-red pb-4 mb-8">{title}</h1>
      {loading ? (
        <div className="py-20 text-center text-slate-400 font-bold">Loading content...</div>
      ) : (
        <div
          className="prose prose-lg max-w-none text-gray-700 space-y-6 font-medium"
          dangerouslySetInnerHTML={{
            __html: content || `
            <div class="space-y-6">
              <p><strong>V9 Studio News</strong> (Our News For You) అనేది తెలుగు ప్రజల ఆత్మగౌరవం మరియు నిష్పక్షపాత వార్తా ప్రసారమే లక్ష్యంగా పనిచేసే ఒక ప్రముఖ డిజిటల్ మీడియా సంస్థ. మేము నిరంతరం తాజా వార్తలను మరియు లోతైన విశ్లేషణలను అందిస్తాము.</p>
              <p>మా ప్రత్యేకతలు:</p>
              <ul class="list-disc pl-6 space-y-2">
                <li>నిరంతర తాజా వార్తల అప్‌డేట్స్.</li>
                <li>పర్సనలైజ్డ్ ఈ-పేపర్ అనుభవం.</li>
                <li>తెలంగాణ, ఆంధ్రప్రదేశ్, జాతీయం మరియు అంతర్జాతీయ అంశాలపై ప్రత్యేక కథనాలు.</li>
                <li>వివిధ ఎడిషన్లతో కూడిన సమగ్ర వార్తా కవరేజీ.</li>
              </ul>
              <p>Our News For You — నిజమే మా బలం.</p>
            </div>
          ` }}
        />
      )}
    </div>
  );
};

const NewsDetailPage = () => {
  const { articleId } = useParams();
  const { settings } = useData();
  const [article, setArticle] = useState<any>(null);
  const [relatedArticles, setRelatedArticles] = useState<any[]>([]);
  const [trendingArticles, setTrendingArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const ui = useUi();
  const [isSaved, setIsSaved] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);

  const readLocalIds = () => {
    try {
      const raw = localStorage.getItem('saved_article_ids');
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.map((n) => Number(n)).filter((n) => Number.isFinite(n)) : [];
    } catch {
      return [];
    }
  };
  const writeLocalIds = (ids: number[]) => {
    localStorage.setItem('saved_article_ids', JSON.stringify(Array.from(new Set(ids))));
  };

  useEffect(() => {
    let m = true;
    if (articleId) {
      window.scrollTo(0, 0);
      setLoading(true);
      articleApi.getOne(articleId).then(res => {
        if (m) {
          const data = res.data;
          if (data && data.id) {
            setArticle(data);
            const idNum = Number(data.id);
            const localIds = readLocalIds();
            if (Number.isFinite(idNum)) setIsSaved(localIds.includes(idNum));

            articleApi.getAll({ category: data.category_id, limit: 10 }).then(rel => {
              if (m) {
                const list = rel.data?.articles;
                const filtered = Array.isArray(list) ? list.filter((a: any) => a.id !== data.id) : [];
                setRelatedArticles(filtered.length > 0 ? filtered : FALLBACK_ARTICLES.filter(a => String(a.id) !== String(articleId)).slice(0, 4));
              }
            });

            articleApi.getTrending(10).then(trend => {
              if (!m) return;
              const trending = Array.isArray(trend.data) ? trend.data.filter((t: any) => t.id !== data.id) : [];
              setTrendingArticles(trending.length > 0 ? trending.slice(0, 4) : FALLBACK_ARTICLES.filter(a => String(a.id) !== String(articleId)).slice(4, 8));
            });
            setLoading(false);
          } else {
            const fb = FALLBACK_ARTICLES.find(a => String(a.id) === String(articleId)) || FALLBACK_ARTICLES[0];
            setArticle(fb);
            setIsSaved(readLocalIds().includes(Number(fb.id)));
            setRelatedArticles(FALLBACK_ARTICLES.filter(a => String(a.id) !== String(fb.id)).slice(0, 4));
            setTrendingArticles(FALLBACK_ARTICLES.filter(a => String(a.id) !== String(fb.id)).slice(4, 8));
            setLoading(false);
          }
        }
      }).catch(() => {
        if (m) {
          const fb = FALLBACK_ARTICLES.find(a => String(a.id) === String(articleId)) || FALLBACK_ARTICLES[0];
          setArticle(fb);
          setIsSaved(readLocalIds().includes(Number(fb.id)));
          setRelatedArticles(FALLBACK_ARTICLES.filter(a => String(a.id) !== String(fb.id)).slice(0, 4));
          setTrendingArticles(FALLBACK_ARTICLES.filter(a => String(a.id) !== String(fb.id)).slice(4, 8));
          setLoading(false);
        }
      });
    }
    return () => { m = false; };
  }, [articleId]);

  if (loading || !article) return <div className="min-h-screen flex items-center justify-center font-black text-2xl text-slate-300">వార్త వివరాలు లోడ్ అవుతున్నాయి...</div>;

  const formattedDate = '';

  const toggleSaved = async () => {
    const idNum = Number(article?.id);
    if (!Number.isFinite(idNum)) return;
    try {
      const hasUserToken = !!localStorage.getItem('user_token');
      if (hasUserToken) {
        if (isSaved) await savedApi.unsave(idNum);
        else await savedApi.save(idNum);
      } else {
        const ids = readLocalIds();
        const next = isSaved ? ids.filter((id) => id !== idNum) : [...ids, idNum];
        writeLocalIds(next);
      }
      setIsSaved((v) => !v);
      ui.toast(isSaved ? 'Removed from saved' : 'Saved', 'success');
    } catch (err) {
      console.error(err);
      ui.toast('Failed to update saved', 'error');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-8 relative">
          {/* Desktop Share Sidebar */}
          <div className="hidden lg:flex flex-col gap-4 absolute -left-20 top-24">
            <button
              onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent((article.title || '') + ' ' + window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
              className="w-12 h-12 bg-[#25D366] rounded-2xl flex items-center justify-center text-white shadow-lg hover:scale-110 transition-all"
            >
              <BRAND_ICONS.whatsapp className="w-6 h-6" />
            </button>
            <button
              onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
              className="w-12 h-12 bg-[#1877F2] rounded-2xl flex items-center justify-center text-white shadow-lg hover:scale-110 transition-all"
            >
              <BRAND_ICONS.facebook className="w-6 h-6" />
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/article/${article.slug || article.id}`);
                ui.toast('లింక్ కాపీ చేయబడింది!', 'success');
              }}
              className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-600 shadow-lg hover:scale-110 transition-all"
            >
              <LinkIcon size={24} />
            </button>
          </div>

          <header className="space-y-6">
            <div className="flex items-center gap-2 text-star-red font-semibold uppercase tracking-widest text-sm">
              <span className="bg-star-red/10 px-3 py-1 rounded-full">{article.category_name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 py-3 px-4 bg-slate-50 rounded-2xl border border-slate-200/70 shadow-sm">
              <img src="/v9_logo.png" alt="V9" className="h-7 w-7 rounded-md object-contain bg-white p-0.5 border border-slate-200" />
              <span className="bg-star-red text-white px-2.5 py-0.5 rounded text-xs font-brand font-extrabold uppercase tracking-wider">
                REPORTER
              </span>
              <span className="text-star-red font-brand font-extrabold text-sm md:text-base uppercase tracking-wide">
                {article.author_name || article.authorName || 'V9 Studio News'}
                {(article.location || article.category_name) ? ` (${article.location || article.category_name})` : ''}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-medium leading-tight text-star-red">
              {article.title}
            </h1>
            <div className="flex items-center justify-between py-6 border-y border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-star-blue to-star-red rounded-full flex items-center justify-center text-white font-brand font-extrabold text-lg shadow-lg ring-2 ring-v9-gold/40">
                  {(article.author_name || article.authorName || 'V9').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{article.author_name || article.authorName || 'V9 Studio News బ్యూరో'}</h4>
                  <p className="text-xs text-gray-500 font-bold tracking-wider flex items-center gap-2 flex-wrap">
                    <span className="uppercase">{article.location || article.category_name || 'హైదరాబాద్'}</span>
                    <span>•</span>
                    <span>{article.submitted_at ? formatDateToIST(article.submitted_at) : (article.time || 'ఇప్పుడే')}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowShareOptions(true)}
                  className="p-2.5 bg-gray-100 text-gray-600 rounded-2xl hover:bg-gray-200 transition-all active:scale-90"
                  title="Share Article"
                >
                  <Share2 size={20} />
                </button>
                <button
                  onClick={toggleSaved}
                  className={cn(
                    "px-4 py-2.5 rounded-2xl font-black text-sm flex items-center gap-2 border transition-all active:scale-90",
                    isSaved
                      ? "bg-star-red text-white border-star-red shadow-lg shadow-star-red/20"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} /> {isSaved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>
          </header>

          <section className="space-y-8">
            <div className="relative w-full max-h-[600px] rounded-2xl overflow-hidden shadow-2xl border border-gray-100 group bg-slate-50 flex items-center justify-center">
              <img src={article.image} className="w-full max-h-[600px] object-contain" />

              {/* Client-side Watermark Overlay */}
              <div className="absolute bottom-6 right-6 pointer-events-none z-10">
                <div style={{
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <span style={{
                    color: '#ffffff',
                    fontSize: '15px',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    fontWeight: '900',
                    letterSpacing: '0.5px',
                    textTransform: 'lowercase'
                  }}>
                    v9studionews.com
                  </span>
                </div>
              </div>
            </div>
            <article className="prose prose-lg max-w-none">
              <div
                className="text-lg md:text-3xl font-telugu-heading font-light leading-relaxed text-slate-600 ql-editor rich-content"
                dangerouslySetInnerHTML={{
                  __html: (() => {
                    const dateline = `<span class="red-tagline">V9 స్టూడియో న్యూస్: ${new Date(article.submitted_at || Date.now()).toLocaleDateString('te-IN', { month: 'long', day: 'numeric' })}: </span>`;
                    const raw = (article.content || '').replace(/&nbsp;/g, ' ').trim();
                    const listEndMatch = raw.match(/<\/(?:ul|ol)>/i);
                    if (listEndMatch && listEndMatch.index !== undefined) {
                      const splitIdx = listEndMatch.index + listEndMatch[0].length;
                      const before = raw.slice(0, splitIdx);
                      const after = raw.slice(splitIdx);
                      if (/<p[^>]*>/i.test(after)) {
                        return before + after.replace(/<p([^>]*)>/i, `<p$1>${dateline}`);
                      }
                      return `${before}<p>${dateline}</p>${after}`;
                    }
                    const longPMatch = raw.match(/<p([^>]*)>([\s\S]{100,}?)<\/p>/i);
                    if (longPMatch && longPMatch.index !== undefined) {
                      return (
                        raw.slice(0, longPMatch.index) +
                        `<p${longPMatch[1]}>${dateline}${longPMatch[2]}</p>` +
                        raw.slice(longPMatch.index + longPMatch[0].length)
                      );
                    }
                    if (/^<p[^>]*>/i.test(raw)) {
                      return raw.replace(/^<p([^>]*)>/i, `<p$1>${dateline}`);
                    }
                    return `${dateline}${raw}`;
                  })()
                }}
              />
            </article>
          </section>

          {relatedArticles.length > 0 && (
            <section className="pt-12 border-t border-gray-100">
              <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
                <span className="w-2 h-8 bg-star-red" /> సంబంధిత వార్తలు
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {relatedArticles.slice(0, 4).map(rel => (
                  <Link key={rel.id} to={`/article/${rel.slug || rel.id}`} className="group flex gap-4 items-center">
                    <div className="w-28 h-20 shrink-0 rounded-xl overflow-hidden shadow-sm">
                      <img src={rel.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-semibold text-base md:text-lg leading-tight line-clamp-2 group-hover:text-star-red transition-colors text-slate-800">{rel.title}</h4>
                      <p className="text-[10px] text-gray-400 font-bold">{rel.submitted_at ? formatDateToIST(rel.submitted_at) : (rel.time || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar with Trending / Important News */}
        <aside className="lg:col-span-4 space-y-12">
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">ముఖ్యమైన వార్తలు</h3>
              <div className="w-full h-1 bg-star-red rounded-full" />
            </div>
            <div className="space-y-6">
              {trendingArticles.length > 0 ? trendingArticles.slice(0, 4).map((trend, i) => (
                <Link key={trend.id} to={`/article/${trend.slug || trend.id}`} className="flex gap-4 group cursor-pointer items-center border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                  <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden shadow-sm">
                    <img src={trend.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-base md:text-lg leading-tight line-clamp-2 group-hover:text-star-red transition-colors text-slate-800">{trend.title}</h4>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold mt-1">
                      <Clock size={10} className="text-gray-300" />
                      <span>{trend.submitted_at ? formatDateToIST(trend.submitted_at) : (trend.time || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}</span>
                    </div>
                  </div>
                </Link>
              )) : (
                <div className="text-center py-10 text-gray-300 font-bold">ముఖ్యమైన వార్తలు లేవు</div>
              )}
            </div>
          </div>

          {/* Newsletter / Social */}
          <div className="bg-gradient-to-br from-[#1E1B84] via-[#27239E] to-[#0A0D18] rounded-3xl p-6 text-white space-y-5 shadow-lg relative overflow-hidden group border border-white/10">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
              <Share2 size={120} />
            </div>
            <div className="relative z-10">
              <h3 className="text-2xl font-brand font-extrabold mb-1">V9 Studio News</h3>
              <p className="text-[10px] font-brand font-bold uppercase tracking-[0.2em] text-v9-gold mb-2">Our News For You</p>
              <p className="text-sm text-indigo-100 font-medium leading-relaxed">తాజా వార్తల కోసం మా వాట్సాప్ ఛానెల్‌లో చేరండి మరియు అప్‌డేట్‌లు పొందండి.</p>
            </div>
            <a
              href={settings.whatsapp_channel_url || DEFAULT_SETTINGS.whatsapp_channel_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center relative z-10 w-full bg-v9-gold text-slate-950 py-3.5 rounded-2xl font-brand font-extrabold hover:bg-star-red hover:text-white transition-all shadow-xl active:scale-95"
            >
              Join WhatsApp Channel
            </a>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {showShareOptions && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareOptions(false)}
              className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-sm bg-white z-[110] rounded-[2.5rem] p-8 shadow-2xl overflow-hidden border border-gray-100"
            >
              <h3 className="text-xl font-black text-gray-900 mb-8 text-center">వార్తను షేర్ చేయండి</h3>
              <div className="grid grid-cols-4 gap-2 mb-8">
                <button
                  onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(article.title + ' ' + window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-[#25D366] rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
                    <BRAND_ICONS.whatsapp className="w-8 h-8" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">WhatsApp</span>
                </button>
                <button
                  onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-[#1877F2] rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
                    <BRAND_ICONS.facebook className="w-8 h-8" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">Facebook</span>
                </button>
                <button
                  onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(window.location.origin + '/article/' + (article.slug || article.id))}`, '_blank')}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-all">
                    <BRAND_ICONS.x className="w-7 h-7" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">X (Twitter)</span>
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/article/${article.slug || article.id}`);
                    ui.toast('లింక్ కాపీ చేయబడింది!', 'success');
                    setShowShareOptions(false);
                  }}
                  className="flex flex-col items-center gap-2 min-w-0"
                >
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-600 shadow-lg active:scale-90 transition-all">
                    <LinkIcon size={22} />
                  </div>
                  <span className="text-[10px] font-black text-gray-600 truncate w-full text-center">Copy Link</span>
                </button>
              </div>
              <button
                onClick={() => setShowShareOptions(false)}
                className="w-full py-4 bg-gray-100 text-gray-900 font-black rounded-2xl text-sm hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Admin Components ---

const AdminSidebar = ({ onNavClick }: { onNavClick?: () => void }) => {
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: FileText, label: 'News Management', path: '/admin/news' },
    { icon: Zap, label: 'Breaking News', path: '/admin/breaking-news' },
    { icon: MapPin, label: 'Categories', path: '/admin/categories' },
    { icon: Users, label: 'Employees', path: '/admin/employees' },
    { icon: Settings, label: 'CMS Pages', path: '/admin/cms' },
    { icon: FileText, label: 'E-Paper', path: '/admin/epaper' },
    { icon: ImageIcon, label: 'Ads', path: '/admin/ads' },
  ];

  return (
    <aside className="w-full lg:w-64 bg-slate-900 text-white h-full lg:h-screen sticky top-0 flex flex-col shadow-2xl">
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/v9_logo.png" alt="V9 Studio News" className="h-10 w-10 rounded-xl bg-white p-0.5 object-contain" />
          <div>
            <h1 className="font-brand font-extrabold text-base leading-tight text-white">V9 Studio News</h1>
            <p className="text-[10px] text-v9-gold font-bold tracking-widest uppercase">Admin Panel</p>
          </div>
        </div>
        {onNavClick && (
          <button onClick={onNavClick} className="lg:hidden p-2 hover:bg-slate-800 rounded-lg">
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 py-6">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={onNavClick}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-bold",
                    isActive
                      ? "bg-star-red text-white shadow-lg shadow-star-red/20"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <item.icon size={20} className={cn(isActive ? "text-white" : "text-slate-500 group-hover:text-white")} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-6 border-t border-slate-800 space-y-4">
        <Link to={useAuth().staff?.role === 'admin' ? '/admin/employees' : '/employee/settings'} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-2xl border border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer group">
          {useAuth().staff?.avatar ? (
            <img src={useAuth().staff?.avatar} className="w-10 h-10 rounded-full object-cover border-2 border-star-red shadow-lg" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-star-red to-orange-500 flex items-center justify-center font-black text-white shadow-lg shrink-0 text-xs text-center leading-10">
              {useAuth().staff?.name?.charAt(0) || 'AD'}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black truncate group-hover:text-star-red transition-colors">{useAuth().staff?.name || 'Super Admin'}</p>
            <p className="text-[10px] text-slate-400 truncate">{useAuth().staff?.email || 'admin@v9studionews.com'}</p>
          </div>
          <ChevronRight size={14} className="text-slate-600 group-hover:text-white transition-colors" />
        </Link>
        <button
          onClick={useAuth().logoutStaff}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all font-bold text-sm"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
};


const AdminAds = () => {
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAdId, setEditingAdId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [placement, setPlacement] = useState<'header_banner' | 'sidebar' | 'in_article'>('sidebar');
  const [saving, setSaving] = useState(false);
  const ui = useUi();

  const loadAds = async () => {
    setLoading(true);
    try {
      const res = await adsApi.getAllAdmin();
      setAds(Array.isArray(res.data) ? res.data : []);
    } catch {
      setAds([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAds();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl) {
      ui.toast('Title and banner image are required', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingAdId !== null) {
        await adsApi.update(editingAdId, { title: title.trim(), image_url: imageUrl, link_url: linkUrl.trim() || null, placement });
        ui.toast('Ad updated!', 'success');
      } else {
        await adsApi.create({ title: title.trim(), image_url: imageUrl, link_url: linkUrl.trim() || undefined, placement, is_active: true });
        ui.toast('Ad created!', 'success');
      }
      setEditingAdId(null);
      setTitle('');
      setImageUrl('');
      setLinkUrl('');
      loadAds();
    } catch (err: any) {
      ui.toast(err.response?.data?.error || (editingAdId !== null ? 'Failed to update ad' : 'Failed to create ad'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (ad: any) => {
    setEditingAdId(ad.id);
    setTitle(ad.title || '');
    setImageUrl(ad.image_url || '');
    setLinkUrl(ad.link_url || '');
    setPlacement(ad.placement || 'sidebar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingAdId(null);
    setTitle('');
    setImageUrl('');
    setLinkUrl('');
    setPlacement('sidebar');
  };

  const toggleActive = async (ad: any) => {
    try {
      await adsApi.update(ad.id, { is_active: !ad.is_active });
      setAds(prev => prev.map(item => item.id === ad.id ? { ...item, is_active: !ad.is_active } : item));
    } catch {
      ui.toast('Failed to update ad', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await ui.confirm('Delete this advertisement?', 'Delete Ad');
    if (!ok) return;
    try {
      await adsApi.delete(id);
      setAds(prev => prev.filter(a => a.id !== id));
      ui.toast('Ad deleted', 'success');
    } catch {
      ui.toast('Failed to delete ad', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-black text-slate-900">Ads Management</h1>
        <p className="text-slate-500 font-medium">Add, pause, or remove sponsor banners across the website.</p>
      </header>

      <form onSubmit={handleCreate} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            {editingAdId !== null ? <Edit size={20} className="text-star-blue" /> : <Plus size={20} className="text-star-red" />}
            {editingAdId !== null ? 'Edit Ad' : 'Add New Ad'}
          </h2>
          {editingAdId !== null && (
            <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-black hover:bg-slate-200 transition-colors">
              Cancel Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Ad Title</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Summer Sale Banner" className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-star-red" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Placement</label>
            <select value={placement} onChange={e => setPlacement(e.target.value as any)} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-star-red">
              <option value="header_banner">Header Banner (Top)</option>
              <option value="sidebar">Sidebar</option>
              <option value="in_article">In-Article</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Target Link (Optional)</label>
            <input type="url" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} placeholder="https://..." className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-star-red" />
          </div>
        </div>
        <ImageUpload label="Ad Banner Image" value={imageUrl} onChange={setImageUrl} />
        <button type="submit" disabled={saving} className="px-8 py-3.5 bg-star-red text-white font-black rounded-2xl shadow-lg shadow-star-red/20 hover:bg-red-600 transition-all disabled:opacity-50">
          {saving ? 'Saving...' : (editingAdId !== null ? 'Update Ad' : 'Publish Ad')}
        </button>
      </form>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 space-y-6">
        <h2 className="text-xl font-black text-slate-900">Active &amp; Saved Ads</h2>
        {loading ? (
          <p className="text-slate-400 font-bold">Loading ads...</p>
        ) : ads.length === 0 ? (
          <p className="text-slate-400 font-bold">No ads added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ads.map(ad => (
              <div key={ad.id} className="border border-slate-200 rounded-3xl overflow-hidden bg-slate-50 flex flex-col">
                <img src={ad.image_url} alt={ad.title} className="w-full h-40 object-cover bg-white" />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-black text-slate-900 truncate">{ad.title}</h3>
                      <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase", ad.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600")}>
                        {ad.is_active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-500 mt-1 uppercase">{ad.placement.replace('_', ' ')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleActive(ad)} className="flex-1 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-700 hover:bg-slate-100 transition-colors">
                      {ad.is_active ? 'Pause' : 'Activate'}
                    </button>
                    <button onClick={() => startEdit(ad)} className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors" title="Edit Ad">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDelete(ad.id)} className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors" title="Delete Ad">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const AdminEPaper = () => {
  const [editions, setEditions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEditionId, setEditingEditionId] = useState<number | string | null>(null);
  const [name, setName] = useState('');
  const [editionDate, setEditionDate] = useState(new Date().toISOString().split('T')[0]);
  const [image, setImage] = useState('');
  const [pageImages, setPageImages] = useState<string[]>([]);
  const [pdfUrl, setPdfUrl] = useState('');
  const [pages, setPages] = useState(1);
  const [formLoading, setFormLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [pdfUploading, setPdfUploading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const ui = useUi();

  const fetchEditions = async () => {
    try {
      const res = await epaperApi.getAll();
      setEditions(res.data || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchEditions(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfUrl && pageImages.length === 0) {
      ui.toast('Upload a PDF or page images before creating edition', 'error');
      return;
    }
    setFormLoading(true);
    try {
      const payload: any = {
        name,
        edition_date: editionDate,
        image,
        pages,
        page_images: pageImages,
        pdf_url: pdfUrl || null
      };
      if (editingEditionId !== null) {
        await epaperApi.update(editingEditionId as any, payload);
        ui.toast('Edition updated!', 'success');
      } else {
        await epaperApi.create(payload);
        ui.toast('Edition created!', 'success');
      }
      setShowForm(false);
      setEditingEditionId(null);
      setName(''); setEditionDate(new Date().toISOString().split('T')[0]); setImage(''); setPageImages([]); setPdfUrl(''); setPages(1);
      fetchEditions();
    } catch (err) {
      console.error(err);
      ui.toast(`Failed to ${editingEditionId !== null ? 'update' : 'create'} edition`, 'error');
    }
    setFormLoading(false);
  };

  const handleDelete = async (id: number | string) => {
    if (!id) {
      ui.toast('Cannot delete: Invalid ID', 'error');
      return;
    }
    const ok = await ui.confirm('Delete this edition?', 'Delete edition');
    if (!ok) return;
    try {
      await epaperApi.delete(id as any);
      setEditions(editions.filter(e => e.id !== id));
      ui.toast('Edition deleted', 'success');
    } catch (err) {
      console.error(err);
      ui.toast('Failed to delete edition', 'error');
    }
  };

  const handlePageImagesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImageUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadApi.upload(file);
        const url = res.data?.absoluteUrl || res.data?.url;
        if (url) uploadedUrls.push(url);
      }
      if (uploadedUrls.length) {
        setPageImages((prev) => {
          const next = [...prev, ...uploadedUrls];
          setPages(next.length);
          return next;
        });
        ui.toast(`${uploadedUrls.length} page image(s) uploaded`, 'success');
      }
    } catch (err) {
      console.error(err);
      ui.toast('Page images upload failed', 'error');
    } finally {
      setImageUploading(false);
    }
  };

  // Direct PDF upload — no conversion, just upload the raw file
  const handlePdfUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.type !== 'application/pdf') {
      ui.toast('Please select a valid PDF file', 'error');
      return;
    }

    setPdfUploading(true);
    ui.toast('Uploading PDF...', 'info');

    try {
      // Upload the raw PDF file directly — no conversion needed
      const res = await uploadApi.upload(file);
      const url = res.data?.absoluteUrl || res.data?.url;
      if (url) {
        setPdfUrl(url);
        // Read page count from the PDF
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        setPages(pdf.numPages);
        ui.toast(`PDF uploaded successfully! ${pdf.numPages} pages detected.`, 'success');
      }
    } catch (err) {
      console.error('PDF upload error:', err);
      ui.toast('Failed to upload PDF.', 'error');
    } finally {
      setPdfUploading(false);
    }
  };

  const handleEdit = (edition: any) => {
    setEditingEditionId(edition.id);
    setName(String(edition.name || ''));
    const normalizedDate = edition?.edition_date
      ? new Date(edition.edition_date).toISOString().slice(0, 10)
      : (edition?.date ? String(edition.date).slice(0, 10) : '');
    setEditionDate(normalizedDate);
    setImage(String(edition.image || ''));
    const existingPageImages = normalizeEditionPageImages(edition.page_images);
    setPageImages(existingPageImages);
    setPages(Math.max(1, existingPageImages.length || Number(edition.pages) || 1));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingEditionId(null);
    setName('');
    setEditionDate(new Date().toISOString().split('T')[0]);
    setImage('');
    setPageImages([]);
    setPdfUrl('');
    setPages(1);
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900">E-Paper Management</h1>
          <p className="text-slate-500 font-medium">Manage newspaper editions using page images.</p>
        </div>
        <button
          onClick={() => {
            if (showForm) {
              handleCancelForm();
              return;
            }
            setShowForm(true);
          }}
          className="bg-star-red text-white px-6 py-3 rounded-2xl font-black shadow-lg hover:bg-red-600 transition-all flex items-center gap-2"
        >
          <Plus size={18} /> {showForm ? 'Close Form' : 'Add Edition'}
        </button>
      </header>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Edition Name</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Hyderabad Edition" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Edition Date</label>
              <input type="date" required value={editionDate} onChange={e => setEditionDate(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" />
            </div>
            <div className="space-y-2">
              <ImageUpload value={image} onChange={setImage} label="Cover Image" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Page Images (Preferred)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={e => handlePageImagesUpload(e.target.files)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold"
              />
              <p className="text-[11px] text-slate-400 font-bold">Upload page-wise images in order: page1, page2, page3...</p>
              {imageUploading && <p className="text-xs text-slate-400 font-bold animate-pulse">Uploading page images...</p>}

              <div className="mt-4 p-6 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                <label className="text-sm font-black text-slate-600 block mb-2">📄 Upload PDF (Recommended)</label>
                <p className="text-xs text-slate-500 mb-4 font-medium">Upload the PDF directly. Readers will see it at full print quality — no conversion, no quality loss!</p>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={e => handlePdfUpload(e.target.files)}
                  disabled={pdfUploading}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-black file:bg-star-red/10 file:text-star-red hover:file:bg-star-red/20 transition-all cursor-pointer"
                />
                {pdfUploading && (
                  <div className="mt-4 flex items-center gap-3 text-star-red">
                    <div className="w-5 h-5 border-2 border-star-red border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-black">Uploading PDF...</span>
                  </div>
                )}
                {pdfUrl && (
                  <div className="mt-3 flex items-center gap-2 text-green-600">
                    <FileText size={16} />
                    <span className="text-xs font-black">PDF uploaded ✓ — readers will see it at full print quality</span>
                  </div>
                )}
              </div>

              {pageImages.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {pageImages.map((img, idx) => (
                    <div key={`${img}-${idx}`} className="relative rounded-xl overflow-hidden border border-slate-200 bg-white">
                      <img src={img} alt={`Page ${idx + 1}`} className="w-full h-20 object-cover" />
                      <button
                        type="button"
                        onClick={() => setPageImages((prev) => {
                          const next = prev.filter((_, i) => i !== idx);
                          setPages(Math.max(1, next.length || 1));
                          return next;
                        })}
                        className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1"
                        aria-label={`Remove page image ${idx + 1}`}
                      >
                        <X size={12} />
                      </button>
                      <div className="absolute left-1 bottom-1 text-[10px] px-1.5 py-0.5 rounded bg-black/70 text-white font-black">{idx + 1}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Pages</label>
              <input type="number" min={1} value={pages} onChange={e => setPages(Math.max(1, Number(e.target.value) || 1))} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" />
              <p className="text-[11px] text-slate-400 font-bold">Auto-set from uploaded page images (you can still adjust manually).</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={formLoading || imageUploading || pdfUploading || (!pdfUrl && pageImages.length === 0)} className="bg-star-red text-white px-8 py-3 rounded-2xl font-black shadow-lg hover:bg-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {formLoading ? (editingEditionId !== null ? 'Updating...' : 'Creating...') : (editingEditionId !== null ? 'Update Edition' : 'Create Edition')}
            </button>
            <button type="button" onClick={handleCancelForm} className="px-6 py-3 rounded-2xl font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-20 text-slate-400 font-bold">Loading editions...</div>
      ) : editions.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[2.5rem] border border-slate-100">
          <p className="font-black text-slate-300 text-xl">No editions yet</p>
          <p className="text-slate-400 text-sm mt-2">Click "Add Edition" to create your first e-paper.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {editions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map(ed => (
            <div key={ed.id} className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
              {ed.image && <img src={ed.image} alt={ed.name} className="w-full h-48 object-cover" />}
              <div className="p-6 space-y-3">
                <h3 className="font-black text-lg text-slate-900">{ed.name}</h3>
                <p className="text-sm text-slate-500 font-bold">{new Date(ed.edition_date).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <p className="text-xs text-slate-400">{ed.pages} pages</p>
                {Array.isArray(ed.page_images) && ed.page_images.length > 0 && <p className="text-xs text-blue-600 font-bold">{ed.page_images.length} page images linked</p>}
                <div className="pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <button onClick={() => handleEdit(ed)} className="text-blue-600 text-xs font-bold hover:text-blue-700 flex items-center gap-1">
                      <Edit size={14} /> Edit
                    </button>
                    <button onClick={() => handleDelete(ed.id)} className="text-red-400 text-xs font-bold hover:text-red-600 flex items-center gap-1">
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && editions.length > itemsPerPage && (
        <div className="flex justify-center items-center gap-4 pt-8">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="p-3 bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex gap-2">
            {Array.from({ length: Math.ceil(editions.length / itemsPerPage) }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={cn(
                  "w-10 h-10 rounded-xl font-black transition-all",
                  currentPage === i + 1 ? "bg-star-red text-white shadow-lg shadow-star-red/20" : "bg-white border border-slate-200 text-slate-400 hover:bg-slate-50"
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            disabled={currentPage === Math.ceil(editions.length / itemsPerPage)}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="p-3 bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
};

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Sidebar - Desktop */}
      <div className="hidden lg:block">
        <AdminSidebar />
      </div>

      {/* Sidebar - Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-[100] lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="fixed inset-y-0 left-0 w-72 bg-slate-900 z-[110] lg:hidden"
            >
              <AdminSidebar onNavClick={() => setIsMobileMenuOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-x-hidden min-h-screen">
        {/* Mobile Navbar Overlay */}
        <header className="lg:hidden bg-slate-900 px-4 py-3 flex items-center justify-between sticky top-0 z-[50] shadow-md border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 hover:bg-slate-800 rounded-lg text-white">
              <Menu size={24} />
            </button>
            <img src="/v9_logo.png" className="h-8 w-8 rounded-lg bg-white p-0.5 object-contain" alt="V9 Studio News" />
          </div>
          <p className="font-black text-white text-[10px] tracking-widest uppercase opacity-60">Admin</p>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

const AdminDashboard = () => {
  const { categories, breakingNews } = useData();
  const { staff } = useAuth();
  const [articles, setArticles] = useState<any[]>([]);
  const [epapers, setEpapers] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any[]>([]);
  const [dismissedActivity, setDismissedActivity] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('dismissed_activity') || '[]');
    } catch { return []; }
  });

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const fetchData = async () => {
      try {
        const [resA, resU, resS, resE] = await Promise.all([
          articleApi.getAll({ status: 'pending', limit: 50 }),
          userApi.getAll(),
          adminStatsApi.get(),
          epaperApi.getAll()
        ]);
        if (mounted.current) {
          const now = new Date();
          const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

          // Show all pending articles that need review
          const recentArticles = resA.data.articles || [];
          const recentEpapers = (resE.data || []).filter((p: any) => {
            const d = new Date(p.edition_date || p.date || p.created_at);
            return d >= twentyFourHoursAgo;
          });

          setArticles(recentArticles);
          setEpapers(recentEpapers);

          setEmployees(resS.data.topContributors || []);
          setDashboardStats([
            { label: 'Total News', value: resS.data.articles?.total || resS.data.total || '0', icon: FileText, color: 'bg-blue-500' },
            { label: 'Pending Approval', value: resS.data.articles?.pending || resS.data.pending || '0', icon: Clock, color: 'bg-orange-500' },
            { label: 'Active Employees', value: resS.data.staff || resS.data.activeEmployees || '0', icon: Users, color: 'bg-green-500' },
            { label: 'Today\'s Views', value: resS.data.totalViews || '0', icon: TrendingUp, color: 'bg-purple-500' },
          ]);
        }
      } catch (err) {
        console.error('Error in AdminDashboard:', err);
      }
    };
    fetchData();
    return () => { mounted.current = false; };
  }, [staff]);

  const dismissActivity = (id: string) => {
    const newDismissed = [...dismissedActivity, id];
    setDismissedActivity(newDismissed);
    localStorage.setItem('dismissed_activity', JSON.stringify(newDismissed));
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">Welcome back, Super Admin.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none justify-center bg-white border border-slate-200 px-4 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all text-sm sm:text-base whitespace-nowrap">
            <ClockIcon size={18} /> Last 24 Hours
          </button>
          <Link to="/admin/news/add" className="flex-1 sm:flex-none justify-center bg-star-red text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-all flex items-center gap-2 text-sm sm:text-base whitespace-nowrap">
            <Plus size={18} /> New Article
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg", stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
          <h2 className="text-xl font-black mb-6 flex items-center gap-3">
            <TrendingUp className="text-star-red" /> Recent Activity
          </h2>
          <div className="space-y-6">
            {/* Show Newspaper Updates first if any */}
            {epapers.filter(p => !dismissedActivity.includes(`paper-${p.id}`)).map((paper) => (
              <div key={`paper-${paper.id}`} className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50/50 border border-blue-100 group">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <ImageIcon size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-black text-slate-900">New newspaper edition published: <span className="text-star-red">{paper.name}</span></p>
                  <p className="text-xs text-slate-500 font-bold">
                    {new Date(paper.edition_date || paper.date).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' })} • {paper.pages} pages
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Link to="/admin/epaper" className="text-star-red font-black text-sm hover:underline">Manage</Link>
                  <button onClick={() => dismissActivity(`paper-${paper.id}`)} className="p-2 text-slate-300 hover:text-slate-600 transition-colors" title="Dismiss">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}

            {/* Show News Articles */}
            {articles.map((article) => (
              <div key={`article-${article.id}`} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <FileText size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-black text-slate-900">New article submitted in <span className="text-star-red">{article.category_name || article.category}</span></p>
                  <p className="text-xs text-slate-500 font-bold">
                    By {article.author_name || article.authorName} • {new Date(article.submitted_at || article.submittedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>
                <Link to={`/admin/news/review/${article.id}`} className="text-star-red font-black text-sm hover:underline">Review</Link>
              </div>
            ))}

            {articles.length === 0 && epapers.length === 0 && (
              <div className="py-10 text-center text-slate-400 font-bold">No recent activity found.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
          <h2 className="text-xl font-black mb-6 flex items-center gap-3">
            <Users className="text-star-red" /> Top Contributors
          </h2>
          <div className="space-y-6">
            {employees.map((emp) => (
              <div key={emp.id} className="flex items-center gap-4">
                <img src={emp.avatar || '/v9_logo.png'} className="w-10 h-10 rounded-full shadow-md object-cover border border-slate-100" alt={emp.name} />
                <div className="flex-1">
                  <p className="font-black text-slate-900 text-sm">{emp.name}</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-900 text-sm">{emp.postCount || 0}</p>
                  <p className="text-[10px] text-slate-400 font-bold">Posts</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminNews = () => {

  const { categories } = useData();
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const ui = useUi();

  useEffect(() => {
    let m = true;
    articleApi.getAll({ limit: 10, page }).then(res => {
      if (m) {
        setArticles(res.data.articles || []);
        setTotalPages(res.data.pagination?.totalPages || Math.ceil(((res.data.pagination?.total || 0) / 10)));
        setLoading(false);
      }
    });
    return () => { m = false; };
  }, [page]);

  const handleDelete = async (id: number) => {
    const ok = await ui.confirm('Are you sure you want to delete this article?', 'Delete article');
    if (ok) {
      await articleApi.delete(id);
      setArticles(articles.filter(a => a.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">News Management</h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">Review and manage all news articles.</p>
        </div>
        <Link to="/admin/news/add" className="flex-1 sm:flex-none justify-center bg-star-red text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-all flex items-center gap-2 text-sm sm:text-base whitespace-nowrap">
          <Plus size={18} /> New Article
        </Link>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 font-black text-slate-900 border-r border-slate-100 min-w-[300px]">Article</th>
                <th className="px-6 py-4 font-black text-slate-900 border-r border-slate-100">Category</th>
                <th className="px-6 py-4 font-black text-slate-900 border-r border-slate-100">Author</th>
                <th className="px-6 py-4 font-black text-slate-900 border-r border-slate-100">Status</th>
                <th className="px-6 py-4 font-black text-slate-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? <tr><td colSpan={5} className="p-8 text-center text-slate-400 font-bold">Loading...</td></tr> : articles.map((article) => (
                <tr key={article.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 border-r border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl border border-slate-100 flex-shrink-0 bg-slate-50 overflow-hidden">
                        <img src={article.image} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-black text-slate-900 truncate">{article.title}</p>
                        <p className="text-xs text-slate-500 font-bold">{formatDateToIST(article.submitted_at || article.time)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 border-r border-slate-100">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-black uppercase tracking-wider">{article.category_name}</span>
                  </td>
                  <td className="px-6 py-4 border-r border-slate-100">
                    <p className="font-black text-slate-900">{article.author_name || 'System'}</p>
                  </td>
                  <td className="px-6 py-4 border-r border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full", article.status === 'approved' ? "bg-green-500" : article.status === 'rejected' ? "bg-red-500" : "bg-orange-500")} />
                      <span className="text-sm font-black text-slate-700 capitalize">{article.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Link to={'/admin/news/review/' + article.id} className="p-2 text-slate-400 hover:text-star-red transition-colors bg-slate-50 rounded-lg"><Eye size={18} /></Link>
                      <Link to={'/admin/news/edit/' + article.id} className="p-2 text-slate-400 hover:text-blue-500 transition-colors bg-slate-50 rounded-lg"><Edit size={18} /></Link>
                      <button onClick={() => handleDelete(article.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors bg-slate-50 rounded-lg"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-between items-center text-sm font-bold text-slate-500 p-6 bg-slate-50/50 border-t">
          <div>Showing page {page} of {totalPages}</div>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50">Previous</button>
            <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminEmployees = () => {

  const { categories } = useData();
  const { staff } = useAuth();
  const ui = useUi();
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEmployees = () => {
    userApi.getAll().then(res => {
      const rows = Array.isArray(res.data) ? res.data : [];
      // Keep only one admin profile in admin panel list view.
      const filtered = rows.filter((u: any) => {
        if (u.role !== 'admin') return true;
        return u.email === (staff?.email || 'admin@v9studionews.com');
      }).filter((u: any) => !['rajesh@balagamtv.com', 'sunitha@balagamtv.com'].includes(u.email));
      setEmployees(filtered);
      setLoading(false);
    });
  };

  useEffect(() => {
    let m = true;
    if (m) loadEmployees();
    return () => { m = false; };
  }, [staff?.email]);

  const handleDelete = async (emp: any) => {
    const ok = await ui.confirm(`Remove ${emp.name}?`, 'Remove employee');
    if (!ok) return;
    try {
      await userApi.delete(emp.id);
      loadEmployees();
    } catch (err: any) {
      ui.toast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  // Edit is handled via a dedicated page (no prompts).

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Employee Management</h1>
          <p className="text-slate-500 font-medium">Manage permissions and view contributors.</p>
        </div>
        <Link to="/admin/employees/add" className="bg-star-red text-white px-6 py-2 rounded-xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-colors flex items-center gap-2">
          <Plus size={18} /> New Employee
        </Link>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 font-black">Employee</th>
                <th className="px-6 py-4 font-black">Role</th>
                <th className="px-6 py-4 font-black">Assigned Categories</th>
                <th className="px-6 py-4 font-black text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? <tr><td colSpan={4} className="p-8 text-center text-slate-400 font-bold">Loading...</td></tr> : employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-star-red flex items-center justify-center text-white font-black text-sm uppercase">
                        {emp.name.substring(0, 2)}
                      </div>
                      <div>
                        <p className="font-black text-slate-900">{emp.name}</p>
                        <p className="text-xs text-slate-500">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-wider">{emp.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {(() => {
                        const assigned = Array.isArray(emp.allowedCategories)
                          ? emp.allowedCategories
                          : (Array.isArray(emp.allowed_categories) ? emp.allowed_categories : []);
                        if (assigned.length === 0) {
                          return <span className="text-slate-300 italic text-xs">No categories assigned</span>;
                        }
                        return assigned.map((cId: string) => (
                          <span key={cId} className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-bold">{categories.find(c => c.id === cId)?.name || cId}</span>
                        ));
                      })()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link to={`/admin/employees/edit/${emp.id}`} className="inline-flex p-2 text-slate-400 hover:text-blue-500 bg-slate-50 rounded-lg"><Edit size={16} /></Link>
                    <button onClick={() => handleDelete(emp)} className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 rounded-lg"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AdminArticleReview = () => {

  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [slug, setSlug] = useState('');

  useEffect(() => {
    let m = true;
    if (id) {
      articleApi.getOne(id).then(res => {
        if (m) {
          setArticle(res.data);
          setSlug(res.data.slug || '');
        }
      });
    }
    return () => { m = false; };
  }, [id]);

  const ui = useUi();
  const handleStatusUpdate = async (status: string) => {
    if (status === 'approved' && !slug.trim()) {
      ui.toast('Slug is mandatory for approval', 'error');
      return;
    }
    try {
      await articleApi.updateStatus(id as string, status, status === 'rejected' ? rejectionReason : undefined, slug.trim() || undefined);
      navigate('/admin/news');
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  if (!article) return <div className="p-12 text-center text-slate-400 font-bold">Loading...</div>;

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shrink-0">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Review Article</h1>
            <p className="text-slate-500 font-medium text-sm sm:text-base">Review and verify the facts before publication.</p>
          </div>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button onClick={() => setShowRejectModal(true)} className="flex-1 sm:flex-none bg-white border border-red-200 text-red-500 px-4 sm:px-6 py-2.5 rounded-xl font-black hover:bg-red-50 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base">
            <XCircle size={18} /> Reject
          </button>
          <button onClick={() => handleStatusUpdate('approved')} className="flex-1 sm:flex-none bg-green-500 text-white px-4 sm:px-6 py-2.5 rounded-xl font-black shadow-lg shadow-green-500/20 hover:bg-green-600 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base">
            <CheckCircle size={18} /> Approve & Publish
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
            <div className="relative w-full max-h-[500px] rounded-[2rem] overflow-hidden border-4 border-slate-50 bg-slate-50 flex items-center justify-center">
              <img src={article.image} className="w-full max-h-[500px] object-contain" />
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-black uppercase tracking-wider">{article.category_name}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-400 font-bold text-sm">{formatDateToIST(article.submitted_at)}</span>
              </div>
              <h2 className="text-4xl font-black text-slate-900 leading-tight">{article.title}</h2>
              <div
                className="text-slate-600 font-ramabhadra text-xl leading-relaxed ql-editor rich-content"
                dangerouslySetInnerHTML={{ __html: article.content || '' }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <h3 className="text-xl font-black text-slate-900 border-b border-slate-100 pb-4">Submission Info</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-black">
                  {article.author_name?.substring(0, 2)}
                </div>
                <div>
                  <p className="font-black text-slate-900">{article.author_name || 'System'}</p>
                  <p className="text-xs text-slate-500 uppercase font-black tracking-wider">Author</p>
                </div>
              </div>
            </div>
            <div className="pt-6 border-t border-slate-50 space-y-2">
              <label className="text-[10px] font-black text-star-red uppercase tracking-widest ml-1">URL Slug (English - Mandatory)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                className="w-full px-4 py-3 bg-white border-2 border-star-red/20 rounded-xl font-bold text-sm focus:ring-2 focus:ring-star-red/20 outline-none"
                placeholder="Enter article slug in English..."
              />
              <p className="text-[9px] text-slate-400 font-bold italic ml-1">Strictly take the slug as the URL. Use English for better SEO.</p>
            </div>
          </div>
        </div>
      </div>

      {showRejectModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 space-y-6">
            <h2 className="text-2xl font-black text-slate-900">Reason for Rejection</h2>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Provide a reason to the employee..."
              className="w-full h-32 p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-star-red transition-colors font-medium"
            />
            <div className="flex gap-4">
              <button onClick={() => setShowRejectModal(false)} className="flex-1 py-3 font-black text-slate-500 hover:bg-slate-50 rounded-xl transition-colors">Cancel</button>
              <button disabled={!rejectionReason} onClick={() => handleStatusUpdate('rejected')} className="flex-1 py-3 bg-red-500 text-white font-black rounded-xl shadow-lg shadow-red-500/20 hover:bg-red-600 disabled:opacity-50 transition-colors">Confirm Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminArticleEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { categories } = useData();
  const ui = useUi();
  const [title, setTitle] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [districtName, setDistrictName] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [loading, setLoading] = useState(false);
  const [slug, setSlug] = useState('');
  const [videoUrl, setVideoUrl] = useState('');



  useEffect(() => {
    if (id) {
      articleApi.getOne(id).then(res => {
        const a = res.data;
        setTitle(a.title);

        setCategoryIds(a.category_ids || [a.category_id]);
        setDistrictName(a.location || 'హైదరాబాద్');

        setContent(a.content || '');
        setImage(a.image || '');
        setExcerpt(a.excerpt || '');
        setSlug(a.slug || '');
        setVideoUrl(a.video_url || '');
      });
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      ui.toast('Headline is required', 'error');
      return;
    }
    if (categoryIds.length === 0) {
      ui.toast('Please select at least one category', 'error');
      return;
    }
    if (!content.trim() || content === '<p><br></p>') {
      ui.toast('Article content is required', 'error');
      return;
    }
    if (!slug.trim()) {
      ui.toast('Slug is mandatory', 'error');
      return;
    }
    setLoading(true);
    try {
      let finalContent = content;
      finalContent = finalContent.replace(/<span[^>]*class="red-tagline"[^>]*>.*?<\/span>/g, '');
      finalContent = finalContent.replace(/(?:బలగం టీవీ|V9 Studio News)\s*:/gi, '');
      finalContent = finalContent.replace(/<p>\s*<\/p>/g, '');

      if (categoryIds.includes('videos') && !videoUrl) {
        ui.toast('YouTube URL is required for Video category', 'error');
        setLoading(false);
        return;
      }

      await articleApi.update(id as string, { title, category_ids: categoryIds, content: finalContent, image, excerpt, location: districtName, slug: slug.trim(), video_url: videoUrl });
      ui.toast('Article updated successfully!', 'success');
      navigate('/admin/news');
    } catch (err) {
      console.error(err);
      ui.toast('Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors"><ArrowLeft size={20} /></button>
          <div>
            <h1 className="text-3xl font-black text-slate-900">Edit Article</h1>
            <p className="text-slate-500 font-medium text-sm">Modify content and metadata.</p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={loading} className="bg-star-red text-white px-8 py-3 rounded-2xl font-black shadow-lg hover:bg-red-600 transition-all flex items-center gap-2">
          <Send size={18} /> {loading ? 'Saving...' : 'Submit Review'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] border border-slate-100 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Headline</label>
              <textarea value={title} onChange={e => setTitle(e.target.value)} className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-black text-xl focus:ring-2 focus:ring-star-red/20 focus:border-star-red outline-none transition-all min-h-[80px]" placeholder="Enter a catchy headline..." />
            </div>
            <div className="space-y-2 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-star-red uppercase tracking-widest ml-1">URL Slug (English - Mandatory)</label>
              <input type="text" value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} className="w-full px-6 py-4 bg-white border-2 border-star-red/20 rounded-2xl font-black text-sm focus:ring-2 focus:ring-star-red/20 focus:border-star-red outline-none transition-all" placeholder="Enter English slug..." />
            </div>
            {categoryIds.includes('videos') && (
              <div className="space-y-2 pt-6 border-t border-slate-50">
                <label className="text-[10px] font-black text-star-red uppercase tracking-widest ml-1">YouTube Video URL (Mandatory)</label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full px-6 py-4 bg-red-50 border-2 border-star-red/20 rounded-2xl font-black text-sm focus:ring-2 focus:ring-star-red/20 outline-none transition-all"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
            )}
            <div className="space-y-4 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Short Excerpt (Optional)</label>
              <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm h-32 focus:ring-2 focus:ring-star-red/20 focus:border-star-red transition-all outline-none" placeholder="Brief summary of the article..." />
            </div>
            <div className="space-y-4 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Article Content</label>
              <div className="min-h-[600px] flex flex-col">
                <RichEditor value={content} onChange={setContent} className="flex-1" />
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-6">
          <ImageUpload value={image} onChange={setImage} label="Featured Image" />
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 space-y-6">
            <h3 className="text-xl font-black text-slate-900 border-b border-slate-50 pb-4">Classification</h3>
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Categories</label>
              <div className="max-h-[500px] overflow-y-auto space-y-6 pr-2 custom-scrollbar">
                {categories.filter(c => !c.parent_id || !categories.some(p => p.id === c.parent_id)).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map(parent => {
                  const children = categories.filter(c => c.parent_id === parent.id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
                  return (
                    <div key={parent.id} className="space-y-3">
                      <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                        <input
                          type="checkbox"
                          checked={categoryIds.includes(parent.id)}
                          onChange={() => setCategoryIds(prev => prev.includes(parent.id) ? prev.filter(c => c !== parent.id) : [...prev, parent.id])}
                          className="w-5 h-5 rounded border-slate-300 text-star-red focus:ring-star-red"
                        />
                        <span className="font-black text-slate-700 text-sm">{parent.name}</span>
                      </label>

                      {children.length > 0 && (
                        <div className="grid grid-cols-1 gap-2 ml-6 pl-4 border-l-2 border-slate-100">
                          {children.map(child => (
                            <label key={child.id} className="flex items-center gap-3 p-2 cursor-pointer hover:text-star-red transition-colors">
                              <input
                                type="checkbox"
                                checked={categoryIds.includes(child.id)}
                                onChange={() => setCategoryIds(prev => prev.includes(child.id) ? prev.filter(c => c !== child.id) : [...prev, child.id])}
                                className="w-4 h-4 rounded border-slate-300 text-star-red focus:ring-star-red"
                              />
                              <span className="font-bold text-slate-500 text-xs">{child.name}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {categories.length === 0 && (
                <p className="text-[10px] font-bold text-red-500 ml-1">Assign categories first in Admin Panel.</p>
              )}
            </div>
            <div className="space-y-2 pt-4 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reporting Location</label>
              <input type="text" value={districtName || "హైదరాబాద్"} onChange={(e) => setDistrictName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Employee Components ---

const EmployeeSidebar = ({ onNavClick }: { onNavClick?: () => void }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logoutStaff, staff } = useAuth();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/employee/dashboard' },
    { icon: Plus, label: 'Add Article', path: '/employee/add-article' },
    { icon: Zap, label: 'Breaking News', path: '/employee/breaking-news' },
    { icon: FileText, label: 'My Articles', path: '/employee/articles' },
    ...(staff?.allowedCategories?.includes('epaper')
      ? [{ icon: FileText, label: 'E-Paper', path: '/employee/epaper' }]
      : []),
    { icon: Settings, label: 'Settings', path: '/employee/settings' },
  ];

  return (
    <aside className="w-72 bg-slate-900 text-white flex flex-col h-screen sticky top-0 shadow-2xl">
      <div className="p-8 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <img
            src="/v9_logo.png"
            alt="V9 Studio News"
            className="h-12 w-12 rounded-xl bg-white p-0.5 object-contain"
          />
          <div>
            <p className="font-brand font-extrabold text-sm text-white">V9 Studio News</p>
            <p className="text-[10px] font-black text-v9-gold uppercase tracking-[0.2em] mt-0.5">Employee Portal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-6 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => onNavClick?.()}
            className={cn(
              "flex items-center gap-4 px-6 py-4 rounded-2xl font-black transition-all group",
              location.pathname === item.path
                ? "bg-star-red text-white shadow-lg shadow-star-red/20"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon size={20} className={cn(
              "transition-transform group-hover:scale-110",
              location.pathname === item.path ? "text-white" : "text-slate-500"
            )} />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-800">
        <Link to="/employee/settings" className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors group">
          <img src={staff?.avatar || '/v9_logo.png'} className="w-10 h-10 rounded-full border-2 border-star-red shadow-lg object-cover" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black truncate group-hover:text-star-red transition-colors">{staff?.name || 'Employee'}</p>
            <p className="text-[10px] text-slate-400 truncate">{staff?.email || '-'}</p>
          </div>
          <ChevronRight size={14} className="text-slate-600 group-hover:text-white transition-colors" />
        </Link>
        <button
          onClick={() => {
            logoutStaff();
            navigate('/employee/login');
          }}
          className="mt-4 w-full flex items-center justify-center gap-2 text-xs font-black text-slate-500 hover:text-white transition-colors py-2"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>
    </aside>
  );
};

const EmployeeLayout = ({ children }: { children: React.ReactNode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Sidebar - Desktop */}
      <div className="hidden lg:block">
        <EmployeeSidebar />
      </div>

      {/* Sidebar - Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-[100] lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="fixed inset-y-0 left-0 w-72 bg-slate-900 z-[110] lg:hidden"
            >
              <EmployeeSidebar onNavClick={() => setIsMobileMenuOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-x-hidden min-h-screen">
        {/* Mobile Navbar Overlay */}
        <header className="lg:hidden bg-slate-900 px-4 py-3 flex items-center justify-between sticky top-0 z-[50] shadow-md border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 hover:bg-slate-800 rounded-lg text-white">
              <Menu size={24} />
            </button>
            <img src="/v9_logo.png" className="h-8 w-8 rounded-lg bg-white p-0.5 object-contain" alt="V9 Studio News" />
          </div>
          <p className="font-black text-white text-[10px] tracking-widest uppercase opacity-60">Portal</p>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

const EmployeeLogin = () => {
  const navigate = useNavigate();
  const { loginStaff, staff } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (staff) {
      if (staff?.role === 'admin') navigate('/admin');
      else navigate('/employee/dashboard');
    }
  }, [staff, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login({ email, password });
      console.log('DEBUG: Full response object:', res);
      console.log('DEBUG: Response data:', res.data);

      if (!res.data || !res.data.user) {
        console.warn('DEBUG: Missing user in res.data:', res.data);
        throw new Error('Invalid response from server. Missing user data.');
      }
      loginStaff(res.data.token, res.data.user);
      if (res.data.user.role === 'admin') navigate('/admin');
      else navigate('/employee/dashboard');
    } catch (err: any) {
      console.error('Login error details:', err);
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[2.5rem] overflow-hidden shadow-2xl">
        {/* Left Decor info */}
        <div className="hidden lg:flex bg-gradient-to-br from-[#0A0D18] via-[#1E1B84] to-[#0A0D18] text-white p-12 flex-col justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-4">
              <img src="/v9_logo.png" className="h-16 w-16 rounded-2xl bg-white p-1 shadow-xl object-contain" alt="V9 Studio News" />
              <div>
                <p className="font-brand font-extrabold text-xl text-white tracking-tight">V9 STUDIO NEWS</p>
                <p className="text-[11px] font-brand font-bold uppercase tracking-[0.2em] text-v9-gold">Our News For You</p>
              </div>
            </div>
            <h1 className="text-4xl font-brand font-extrabold leading-tight">Portal<br />Access</h1>
            <p className="text-indigo-200 font-medium text-sm">Admin &amp; Employee Authentication</p>
          </div>
          <div className="relative z-10 flex items-center gap-4 text-sm font-bold opacity-80">
            <button onClick={() => navigate('/')} className="hover:text-v9-gold flex items-center gap-2 transition-colors">
              <ArrowLeft size={16} /> Back to Site
            </button>
          </div>
          {/* Background Pattern */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-star-red rounded-full blur-[100px] opacity-25 -mr-32 -mt-32"></div>
        </div>

        {/* Right Form */}
        <div className="p-8 md:p-12 space-y-8 flex flex-col justify-center">
          <div className="lg:hidden text-center space-y-3 mb-2">
            <img src="/v9_logo.png" className="h-14 w-14 mx-auto rounded-2xl object-contain shadow-md" alt="V9 Studio News" />
            <h2 className="text-2xl font-brand font-extrabold text-slate-800 uppercase tracking-tighter">V9 Studio News Portal</h2>
            <p className="text-[10px] font-brand font-bold uppercase tracking-[0.2em] text-star-red">Our News For You</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl md:text-3xl font-black text-slate-900">Welcome Back</h3>
            <p className="text-slate-500 font-medium text-sm">Please enter your credentials to manage the portal.</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm font-bold border border-red-100 animate-pulse flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-star-red/20 outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-star-red/20 outline-none transition-all pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-star-red text-white py-5 rounded-2xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="text-center pt-2">
            <button onClick={() => navigate('/')} className="text-slate-400 font-bold hover:text-slate-600 transition-all text-sm flex items-center justify-center gap-2">
              <ArrowLeft size={16} /> Back to Public Website
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminCategories = () => {
   const { categories: globalCats, fetchCategories } = useData();
   const [categories, setCategories] = useState<any[]>([]);
   const [newId, setNewId] = useState('');
   const [newName, setNewName] = useState('');
   const [newParent, setNewParent] = useState('');
   const [newSort, setNewSort] = useState('0');
   const [newIsHeader, setNewIsHeader] = useState(false);
   const [saving, setSaving] = useState(false);
   const ui = useUi();
   const navigate = useNavigate();

  const loadCategories = () => {
    categoryApi.getAll().then(res => setCategories(Array.isArray(res.data) ? res.data : []));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async () => {
    if (!newId || !newName) return;
    setSaving(true);
    try {
      const finalId = newParent ? `${newParent}-${newId.trim()}` : newId.trim();
      await categoryApi.create({
        id: finalId,
        name: newName.trim(),
        path: `/category/${finalId}`,
        parent_id: newParent || null,
        sort_order: parseInt(newSort) || 0,
        is_header: newIsHeader
      });
      setNewId('');
      setNewName('');
      setNewParent('');
       setNewSort('0');
      setNewIsHeader(false);
      loadCategories();
      fetchCategories(); // Update global context
    } catch (err: any) {
      ui.toast(err.response?.data?.error || 'Category create failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: string) => {
    navigate(`/admin/categories/edit/${id}`);
  };

  const handleDelete = async (id: string) => {
    const ok = await ui.confirm(`Delete category "${id}"?`, 'Delete category');
    if (!ok) return;
    try {
      await categoryApi.delete(id);
      loadCategories();
      fetchCategories(); // Update global context
    } catch (err: any) {
      ui.toast(err.response?.data?.error || 'Category delete failed', 'error');
    }
  };

  const mainCategories = categories.filter(c => !c.parent_id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || a.name.localeCompare(b.name));
  const subCategories = categories.filter(c => c.parent_id);

  const sortedCategories: any[] = [];
  mainCategories.forEach(main => {
    sortedCategories.push(main);
    const children = subCategories.filter(sub => sub.parent_id === main.id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || a.name.localeCompare(b.name));
    sortedCategories.push(...children);
  });

  // Add orphans (subcategories whose parent doesn't exist anymore)
  const orphanSubCategories = subCategories.filter(sub => !mainCategories.some(main => main.id === sub.parent_id));
  sortedCategories.push(...orphanSubCategories);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-black text-slate-900">Category Management</h1>
        <p className="text-slate-500 font-medium">Create, rename and remove report categories.</p>
      </header>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <div>
          <h2 className="text-xl font-black text-slate-900">Add New Category</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Configure main categories or sub-categories (districts)</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category Name (Telugu)</label>
            <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. క్రీడలు" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Internal ID / Slug (English)</label>
            <input type="text" value={newId} onChange={e => setNewId(e.target.value)} placeholder="e.g. sports" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Parent (Optional)</label>
            <select value={newParent} onChange={e => setNewParent(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold">
              <option value="">Main Category (No Parent)</option>
              {mainCategories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sort Order</label>
            <input type="number" value={newSort} onChange={e => setNewSort(e.target.value)} placeholder="0" className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
          </div>
          <div className="space-y-2 flex flex-col justify-center pb-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2">Show in Header</label>
            <button
              onClick={() => setNewIsHeader(!newIsHeader)}
              className={cn("w-12 h-6 rounded-full transition-colors relative", newIsHeader ? "bg-green-500" : "bg-slate-200")}
            >
              <div className={cn("absolute top-1 w-4 h-4 bg-white rounded-full transition-all", newIsHeader ? "right-1" : "left-1")} />
            </button>
          </div>
          <button onClick={handleCreate} disabled={saving || !newName || !newId} className="bg-star-red text-white rounded-xl font-black px-6 py-3 h-[50px] shadow-lg shadow-star-red/20 hover:bg-red-600 transition-colors disabled:opacity-50">
            {saving ? 'Saving...' : 'Add Category'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 text-xs uppercase tracking-widest text-slate-400 font-black">
            <tr>
              <th className="px-6 py-4 text-left w-1/4">Category Name</th>
              <th className="px-6 py-4 text-left">Internal ID</th>
              <th className="px-6 py-4 text-left">Type</th>
              <th className="px-6 py-4 text-center">Order</th>
              <th className="px-6 py-4 text-center">Header</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedCategories.map(cat => {
              const isSub = !!cat.parent_id;
              return (
                <tr key={cat.id} className={cn("border-t border-slate-100", isSub ? "bg-slate-50/30" : "bg-white")}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {isSub && <div className="w-4 h-4 border-l-2 border-b-2 border-slate-200 rounded-bl-lg -mt-2 ml-2" />}
                      <span className={cn("font-black", isSub ? "text-slate-600" : "text-slate-900 text-lg")}>
                        {cat.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-400 text-xs font-mono">{cat.id}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                      isSub ? "bg-blue-50 text-blue-500" : "bg-star-red/10 text-star-red"
                    )}>
                      {isSub ? `Sub of ${cat.parent_id}` : 'Main Category'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-400">{cat.sort_order}</td>
                  <td className="px-6 py-4 text-center">
                    {cat.is_header ? (
                      <span className="text-green-500 text-xs font-black uppercase tracking-widest">Yes</span>
                    ) : (
                      <span className="text-slate-300 text-xs font-black uppercase tracking-widest">No</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => handleUpdate(cat.id)} className="px-3 py-1 rounded-lg bg-white border border-slate-200 font-bold text-slate-600 hover:bg-slate-50">Edit</button>
                    <button onClick={() => handleDelete(cat.id)} className="px-3 py-1 rounded-lg bg-red-50 font-bold text-red-500 hover:bg-red-100">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminAddEmployee = () => {
  const navigate = useNavigate();
  const { categories, fetchCategories } = useData();
  const ui = useUi();
  const [empId, setEmpId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('');
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await userApi.create({ emp_id: empId.trim() || undefined, name, email, password, avatar: avatar || undefined, allowed_categories: selectedCats });
      ui.toast('Employee created successfully!', 'success');
      navigate('/admin/employees');
    } catch (err) {
      console.error(err);
      ui.toast('Error creating employee', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggle = (catId: string) => {
    setSelectedCats(prev => prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]);
  };

  const selectAll = () => {
    const allIds = categories.map(c => c.id);
    if (selectedCats.length === allIds.length) setSelectedCats([]);
    else setSelectedCats(allIds);
  };

  const selectGroup = (parentId: string) => {
    const groupIds = categories.filter(c => c.id === parentId || c.parent_id === parentId).map(c => c.id);
    const allSelected = groupIds.every(id => selectedCats.includes(id));
    if (allSelected) {
      setSelectedCats(prev => prev.filter(id => !groupIds.includes(id)));
    } else {
      setSelectedCats(prev => [...new Set([...prev, ...groupIds])]);
    }
  };

  const mainCategories = categories.filter(c => !c.parent_id || !categories.some(p => p.id === c.parent_id));

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-slate-900">Add New Team Member</h1>
            <p className="text-slate-500 font-medium tracking-tight">Create credentials and assign reporting categories.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={selectAll}
          className="px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl font-black hover:bg-slate-200 transition-all"
        >
          {selectedCats.length === categories.length ? 'Deselect All' : 'Select All Categories'}
        </button>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8 pb-20">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Employee ID</label>
            <input type="text" placeholder="e.g. V9-101" value={empId} onChange={e => setEmpId(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-star-red transition-all font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Full Name</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-star-red transition-all font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Email Address</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-star-red transition-all font-bold" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-star-red transition-all font-bold" />
          </div>
          <div className="md:col-span-2 lg:col-span-4">
            <ImageUpload label="Editor / Employee Photo" value={avatar} onChange={setAvatar} />
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Settings size={20} className="text-star-red" /> Group Wise Category Assignment
          </h2>
          <div className="grid grid-cols-1 gap-6">
            {mainCategories.map(main => {
              const subs = categories.filter(c => c.parent_id === main.id);
              const hasSubs = subs.length > 0;
              return (
                <div key={main.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-6 md:px-8 py-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-3 h-3 rounded-full shrink-0", selectedCats.includes(main.id) ? "bg-star-red" : "bg-slate-200")} />
                      <h3 className="font-black text-slate-900 leading-tight">{main.name}</h3>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                      <button type="button" onClick={() => selectGroup(main.id)} className="text-[10px] font-black uppercase tracking-tighter text-star-red hover:underline whitespace-nowrap">Select Group</button>
                      <button type="button" onClick={() => toggle(main.id)} className={cn("px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest shrink-0", selectedCats.includes(main.id) ? "bg-star-red text-white border-star-red" : "bg-white text-slate-400 border-slate-200")}>
                        {selectedCats.includes(main.id) ? 'Active' : 'Assign'}
                      </button>
                    </div>
                  </div>
                  {hasSubs && (
                    <div className="p-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {subs.map(sub => (
                        <button key={sub.id} type="button" onClick={() => toggle(sub.id)} className={cn("px-4 py-3 rounded-2xl border font-black text-xs text-left transition-all", selectedCats.includes(sub.id) ? "bg-star-red/5 border-star-red/30 text-star-red" : "bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100")}>
                          {sub.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-8">
          <button type="submit" disabled={loading} className="bg-star-red text-white px-12 py-4 rounded-2xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 active:scale-[0.98] transition-all">
            {loading ? 'Creating...' : 'Create Employee Account'}
          </button>
        </div>
      </form>
    </div>
  );
};

const AdminCategoryEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const ui = useUi();
  const { fetchCategories } = useData();
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isHeader, setIsHeader] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryApi.getAll().then(res => {
      setCategories(res.data);
      const cat = res.data.find((c: any) => c.id === id);
      if (cat) {
        setName(cat.name);
        setParentId(cat.parent_id || '');
        setSortOrder(cat.sort_order || 0);
        setIsHeader(!!cat.is_header);
      }
      setLoading(false);
    });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await categoryApi.update(id!, {
        name,
        parent_id: parentId || null,
        sort_order: sortOrder,
        is_header: isHeader
      });
      fetchCategories();
      ui.toast('Category updated', 'success');
      navigate('/admin/categories');
    } catch (err) {
      ui.toast('Update failed', 'error');
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-400 font-black">Loading...</div>;

  return (
    <div className="space-y-8 max-w-3xl">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-slate-900">Edit Category</h1>
            <p className="text-slate-500 font-medium">Update display name for <span className="font-black">{id}</span>.</p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={!name.trim()} className="bg-star-red text-white px-8 py-3 rounded-2xl font-black shadow-lg hover:bg-red-600 transition-all disabled:opacity-50">
          Save
        </button>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Category Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-xl focus:outline-none focus:border-star-red"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Parent Category</label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-lg focus:outline-none focus:border-star-red"
          >
            <option value="">Main Category (No Parent)</option>
            {categories
              .filter(c => c.id !== id && !c.parent_id)
              .sort((a, b) => a.name.localeCompare(b.name))
              .map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))
            }
          </select>
        </div>
        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-50">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Navigation Order (Lower = First)</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(parseInt(e.target.value) || 0)}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-xl focus:outline-none focus:border-star-red"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Show in Header</label>
            <div className="h-[62px] flex items-center">
              <button
                onClick={() => setIsHeader(!isHeader)}
                className={cn(
                  "flex items-center gap-3 px-6 py-3 rounded-2xl border-2 transition-all font-black",
                  isHeader ? "bg-green-50 border-green-200 text-green-600" : "bg-slate-50 border-slate-100 text-slate-400"
                )}
              >
                <div className={cn("w-4 h-4 rounded-full", isHeader ? "bg-green-500 shadow-sm shadow-green-200" : "bg-slate-200")} />
                {isHeader ? 'Display in Main Menu' : 'Hidden from Menu'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminEmployeeEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const ui = useUi();
   const { categories, fetchCategories } = useData();
  const [emp, setEmp] = useState<any>(null);
  const [empId, setEmpId] = useState('');
  const [avatar, setAvatar] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCategories(); // Ensure fresh categories for assignment
  }, []);

  useEffect(() => {
    let m = true;
    (async () => {
      try {
        const res = await userApi.getAll();
        const list = Array.isArray(res.data) ? res.data : [];
        const found = list.find((u: any) => String(u.id) === String(id));
        if (m) {
          setEmp(found || null);
          setEmpId(found?.emp_id || '');
          setAvatar(found?.avatar || '');
          const current = Array.isArray(found?.allowedCategories)
            ? found.allowedCategories
            : (Array.isArray(found?.allowed_categories) ? found.allowed_categories : []);
          setSelected(current);
        }
      } catch (e) {
        if (m) setEmp(null);
      } finally {
        if (m) setLoading(false);
      }
    })();
    return () => { m = false; };
  }, [id]);

  const toggle = (catId: string) => {
    setSelected((prev) => (prev.includes(catId) ? prev.filter((x) => x !== catId) : [...prev, catId]));
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await userApi.update(String(id), { emp_id: empId.trim() || null, avatar: avatar || null, allowed_categories: selected });
      ui.toast('Employee updated', 'success');
      navigate('/admin/employees');
    } catch (err: any) {
      ui.toast(err.response?.data?.error || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const selectAll = () => {
    const allIds = categories.map((c) => c.id);
    if (selected.length === allIds.length) {
      setSelected([]);
    } else {
      setSelected(allIds);
    }
  };

  const selectGroup = (parentId: string | null) => {
    const groupIds = categories.filter(c => c.id === parentId || c.parent_id === parentId).map(c => c.id);
    const allSelected = groupIds.every(id => selected.includes(id));
    if (allSelected) {
      setSelected(prev => prev.filter(id => !groupIds.includes(id)));
    } else {
      setSelected(prev => [...new Set([...prev, ...groupIds])]);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-400 font-black">Loading...</div>;
  if (!emp) return <div className="p-10 text-center text-slate-400 font-black">Employee not found</div>;

  const mainCategories = categories.filter(c => !c.parent_id || !categories.some(p => p.id === c.parent_id));

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/50 backdrop-blur-sm p-4 rounded-3xl border border-slate-100 md:bg-transparent md:border-0 md:p-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shrink-0">
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl md:text-3xl font-black text-slate-900 truncate">Assign Categories</h1>
            <p className="text-xs md:text-sm text-slate-500 font-medium truncate">{emp.name} • {emp.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Emp ID:</span>
              <input
                type="text"
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                placeholder="e.g. V9-101"
                className="px-3 py-1 text-xs font-bold bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-star-red"
              />
            </div>
            <div className="mt-3 max-w-sm">
              <ImageUpload label="Editor / Employee Photo" value={avatar} onChange={setAvatar} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={selectAll}
            className="flex-1 md:flex-none px-4 md:px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl font-black text-xs md:text-sm hover:bg-slate-200 transition-all whitespace-nowrap"
          >
            {selected.length === categories.length ? 'Deselect All' : 'Select All'}
          </button>
          <button onClick={handleSave} disabled={saving} className="flex-1 md:flex-none bg-star-red text-white px-6 md:px-8 py-3 rounded-2xl font-black text-xs md:text-sm shadow-lg hover:bg-red-600 transition-all disabled:opacity-50 whitespace-nowrap">
            {saving ? 'Saving...' : 'Save Permissions'}
          </button>
        </div>
      </header>

      <div className="space-y-6">
        {mainCategories.map(main => {
          const subs = categories.filter(c => c.parent_id === main.id);
          const hasSubs = subs.length > 0;

          return (
            <div key={main.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-6 md:px-8 py-4 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-3 h-3 rounded-full shrink-0",
                    selected.includes(main.id) ? "bg-star-red" : "bg-slate-200"
                  )} />
                  <h3 className="font-black text-slate-900 leading-tight">{main.name}</h3>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <button
                    onClick={() => selectGroup(main.id)}
                    className="text-[10px] font-black uppercase tracking-tighter text-star-red hover:underline whitespace-nowrap"
                  >
                    Select Group
                  </button>
                  <button
                    onClick={() => toggle(main.id)}
                    className={cn(
                      "px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest shrink-0 transition-all",
                      selected.includes(main.id)
                        ? "bg-star-red text-white border-star-red"
                        : "bg-white text-slate-400 border-slate-200 hover:border-star-red hover:text-star-red"
                    )}
                  >
                    {selected.includes(main.id) ? 'Active' : 'Assign'}
                  </button>
                </div>
              </div>

              {hasSubs && (
                <div className="p-8">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {subs.map(sub => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggle(sub.id)}
                        className={cn(
                          "px-4 py-3 rounded-2xl border font-black text-xs text-left transition-all flex flex-col gap-0.5",
                          selected.includes(sub.id)
                            ? "bg-star-red/5 border-star-red/30 text-star-red shadow-sm"
                            : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100"
                        )}
                      >
                        <span className="line-clamp-1">{sub.name}</span>
                        <span className="text-[8px] opacity-40 uppercase tracking-tighter">{sub.id}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Orphans (if any) */}
        {categories.filter(c => c.parent_id && !mainCategories.some(m => m.id === c.parent_id)).length > 0 && (
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Other Categories</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.filter(c => c.parent_id && !mainCategories.some(m => m.id === c.parent_id)).map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggle(c.id)}
                  className={cn(
                    "px-4 py-3 rounded-2xl border font-black text-sm text-left transition-all",
                    selected.includes(c.id) ? "bg-star-red/10 border-star-red text-star-red" : "bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100"
                  )}
                >
                  {c.name}
                  <div className="text-[10px] font-bold text-slate-400 mt-1">{c.id}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const EmployeeArticles = () => {

  const { categories, fetchCategories } = useData();
  const [myArticles, setMyArticles] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    let m = true;
    setLoading(true);
    articleApi.getMy({ page, limit: 12 }).then(res => {
      if (m) {
        setMyArticles(res.data.articles || []);
        setTotalPages(res.data.pagination?.totalPages || Math.ceil(((res.data.pagination?.total || 0) / 12)));
        setLoading(false);
      }
    });
    return () => { m = false; };
  }, [page]);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900">My Articles</h1>
          <p className="text-slate-500 font-medium">Browse and manage your submittals.</p>
        </div>
        <Link to="/employee/add-article" className="bg-star-red text-white px-6 py-2 rounded-xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-colors flex items-center gap-2">
          <Plus size={18} /> New Article
        </Link>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? <div className="col-span-full py-12 text-center text-slate-400 font-bold text-xl">Loading...</div> : myArticles.map((article) => (
          <div key={article.id} className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden group shadow-sm hover:shadow-xl transition-all">
            <div className="relative aspect-[16/10]">
              <img src={article.image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute top-4 left-4">
                <span className={cn(
                  "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-lg",
                  article.status === 'approved' ? "bg-green-500 text-white" :
                    article.status === 'rejected' ? "bg-red-500 text-white" : "bg-orange-500 text-white text-shadow-sm"
                )}>
                  {article.status}
                </span>
              </div>
            </div>
            <div className="p-5 space-y-3 relative group/card">
              <h3 className="font-black text-slate-900 line-clamp-2 leading-tight group-hover:text-star-red transition-colors">{article.title}</h3>
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <span>{article.category_name}</span>
                <span>{formatDateToIST(article.submitted_at)}</span>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Link to={`/employee/edit-article/${article.id}`} className="flex-1 text-center py-2 bg-slate-50 border border-slate-100 rounded-xl text-slate-500 font-black text-[10px] hover:bg-slate-100 transition-colors">
                  EDIT CONTENT
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center items-center gap-4 py-8">
        <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 disabled:opacity-50 transition-colors text-slate-600"><ChevronLeft /></button>
        <span className="font-black text-slate-900">Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 disabled:opacity-50 transition-colors text-slate-600"><ChevronRight /></button>
      </div>
    </div>
  );
};

const EmployeeSettings = () => {
  const { staff } = useAuth();
  const ui = useUi();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(staff?.name || '');
    setEmail(staff?.email || '');
    setAvatar(staff?.avatar || '');
  }, [staff]);

  const handleSave = async () => {
    if (!staff?.id) return;
    setSaving(true);
    try {
      await userApi.update(String(staff.id), { name, email, avatar });
      ui.toast('Profile updated successfully!', 'success');
    } catch (err: any) {
      console.error(err);
      ui.toast(err.response?.data?.error || 'Profile update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-8 pb-20">
      <header className="bg-white/80 backdrop-blur-md p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <h1 className="text-3xl font-black text-slate-900">Profile Settings</h1>
        <p className="text-slate-500 font-medium">Manage your personal information and identity.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 text-center space-y-6">
            <div className="relative group mx-auto w-32 h-32">
              <img src={avatar || '/halflogo.png'} className="w-full h-full rounded-full shadow-2xl border-4 border-white object-cover" />
              <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer" onClick={() => {
                const url = prompt('Profile Image URL:');
                if (url) setAvatar(url);
              }}>
                <Plus size={24} className="text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">{name}</h2>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">{staff?.role}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>

              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-star-red/10 transition-all font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-star-red/10 transition-all font-bold"
              />
            </div>
          </div>
          <div className="pt-4 border-t border-slate-50 flex justify-end">
            <button
              onClick={handleSave} disabled={saving}
              className="bg-star-red text-white px-10 py-4 rounded-2xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-all flex items-center gap-2"
            >
              <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EmployeeDashboard = () => {
  const { categories } = useData();
  const [myArticles, setMyArticles] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        const [resA, resS, resN] = await Promise.all([
          articleApi.getMy({ limit: 5 }),
          employeeStatsApi.get(),
          notificationApi.getAll()
        ]);
        if (mounted) {
          setMyArticles(resA.data.articles || []);
          setNotifications(resN.data || []);
          setDashboardStats([
            { label: 'Total Uploads', value: resS.data.total || '0', icon: FileText, color: 'bg-blue-500' },
            { label: 'Approved', value: resS.data.approved || '0', icon: CheckCircle, color: 'bg-green-500' },
            { label: 'Pending', value: resS.data.pending || '0', icon: ClockIcon, color: 'bg-orange-500' },
            { label: 'Rejected', value: resS.data.rejected || '0', icon: XCircle, color: 'bg-red-50' }
          ]);
        }
      } catch (err) {
        console.error('Dashboard Load Error:', err);
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="space-y-10 pb-20">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Welcome, {JSON.parse(localStorage.getItem('staff_data') || '{}').name}</h1>
          <p className="text-slate-500 font-medium">Here's an overview of your news contributions.</p>
        </div>
        <Link to="/employee/add-article" className="bg-star-red text-white px-8 py-4 rounded-[1.5rem] font-black shadow-xl shadow-star-red/20 hover:scale-105 transition-all flex items-center gap-2">
          <Plus size={20} /> Write Article
        </Link>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat) => (
          <div key={stat.label} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-5 group hover:shadow-lg transition-all">
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform", stat.color)}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black flex items-center gap-3">
              <FileText className="text-star-red" /> Recent Articles
            </h2>
            <Link to="/employee/articles" className="text-sm font-black text-star-red hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {myArticles.map((article) => (
              <div key={article.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                <div className="flex items-center gap-4">
                  <img src={article.image} className="w-16 h-12 rounded-xl object-cover border border-slate-200" />
                  <div>
                    <p className="font-black text-slate-900 line-clamp-1">{article.title}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{article.category_name} • {formatDateToIST(article.submitted_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                    article.status === 'approved' ? "bg-green-500 text-white" :
                      article.status === 'rejected' ? "bg-red-500 text-white" : "bg-orange-500 text-white"
                  )}>
                    {article.status}
                  </span>
                  <Link to={`/employee/edit-article/${article.id}`} className="p-2 bg-white text-slate-400 hover:text-star-red rounded-lg shadow-sm transition-colors">
                    <Edit size={16} />
                  </Link>
                </div>
              </div>
            ))}
            {myArticles.length === 0 && <p className="text-center py-20 text-slate-400 font-bold">No articles yet. Start writing today!</p>}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
          <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
            <ClockIcon className="text-star-red" /> Activity Feed
          </h2>
          <div className="space-y-8 relative">
            {notifications.slice(0, 5).map((notif, idx) => (
              <div key={notif.id} className="flex gap-4 relative">
                {idx !== notifications.slice(0, 5).length - 1 && <div className="absolute left-5 top-10 bottom-0 w-px bg-slate-100" />}
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm z-10", notif.type === 'approval' ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500")}>
                  {notif.type === 'approval' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                </div>
                <div>
                  <p className="text-[11px] font-black text-slate-900 leading-snug">{notif.message}</p>
                  <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase">
                    {new Date(notif.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short' })}
                  </p>
                </div>
              </div>
            ))}
            {notifications.length === 0 && <p className="text-center py-10 text-slate-400 font-bold">All caught up!</p>}
          </div>
        </div>
      </div>
    </div>
  );
};


const EmployeeAddArticle = () => {
  const navigate = useNavigate();
  const { categories, fetchCategories } = useData();
  const { staff } = useAuth();
  const ui = useUi();
  const [title, setTitle] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [districtName, setDistrictName] = useState('హైదరాబాద్');
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [loading, setLoading] = useState(false);
  const [slug, setSlug] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const allCats = Array.isArray(categories) ? categories : [];
  const allowedCats = staff?.role === 'admin'
    ? allCats
    : allCats.filter(c => {
      if (staff?.allowedCategories?.includes(c.id)) return true;
      if (c.parent_id && staff?.allowedCategories?.includes(c.parent_id)) return true;
      return false;
    });
  const allowedArticleCats = allowedCats.filter(c => c.id !== 'epaper');

  const toggleCategory = (id: string) => {
    setCategoryIds(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      ui.toast('Headline is required', 'error');
      return;
    }
    if (categoryIds.length === 0) {
      ui.toast('Please select at least one category', 'error');
      return;
    }
    if (!content.trim() || content === '<p><br></p>') {
      ui.toast('Article content is required', 'error');
      return;
    }
    if (!slug.trim()) {
      ui.toast('Slug is mandatory', 'error');
      return;
    }
    setLoading(true);
    try {
      if ((categoryIds.includes('videos')) && !videoUrl) {
        ui.toast('YouTube URL is required for Video category', 'error');
        setLoading(false);
        return;
      }

      await articleApi.create({
        title,
        category_ids: categoryIds,
        content,
        image,
        excerpt,
        slug: slug.trim(),
        video_url: videoUrl,
        status: staff?.role === 'admin' ? 'approved' : 'pending'
      });
      ui.toast('Article submitted for review!', 'success');
      navigate(staff?.role === 'admin' ? '/admin/news' : '/employee/dashboard');
    } catch (err) {
      console.error(err);
      ui.toast('Submission failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 pb-20">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 backdrop-blur-md p-6 rounded-[2rem] border border-slate-100 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Add New Article</h1>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">Your submittal will be reviewed by editors before going live.</p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={loading} className="bg-star-red text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50" >
          <Send size={18} /> {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Headline</label>
              <textarea
                placeholder="Enter a catchy headline..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-black text-xl focus:ring-2 focus:ring-star-red/20 focus:border-star-red outline-none transition-all min-h-[80px]"
              />
            </div>
            <div className="space-y-2 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-star-red uppercase tracking-widest ml-1">URL Slug (English - Mandatory)</label>
              <input
                type="text"
                placeholder="e.g. hyderabad-metro-news-update"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                className="w-full px-6 py-4 bg-white border-2 border-star-red/20 rounded-2xl font-black text-sm focus:ring-2 focus:ring-star-red/20 focus:border-star-red outline-none transition-all"
              />
              <p className="text-[10px] text-slate-400 font-medium ml-1 italic">Slug is mandatory for the URL. Strictly take the slug as the URL.</p>
            </div>
            <div className="space-y-4 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Short Excerpt (Optional)</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief summary of the article..."
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm h-32 focus:ring-2 focus:ring-star-red/20 focus:border-star-red transition-all outline-none"
              />
            </div>

            {categoryIds.includes('videos') && (
              <div className="space-y-2 pt-6 border-t border-slate-50">
                <label className="text-[10px] font-black text-star-red uppercase tracking-widest ml-1">YouTube Video URL (Mandatory)</label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full px-6 py-4 bg-red-50 border-2 border-star-red/20 rounded-2xl font-black text-sm focus:ring-2 focus:ring-star-red/20 outline-none transition-all"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
            )}
            <div className="space-y-4 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Article Content</label>
              <div className="min-h-[600px] flex flex-col">
                <RichEditor value={content} onChange={setContent} className="flex-1" />
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-4 space-y-8">
          <ImageUpload value={image} onChange={setImage} label="Featured Image" />
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <h3 className="text-xl font-black text-slate-900 border-b border-slate-50 pb-4">Classification</h3>
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Categories</label>
              <div className="max-h-[500px] overflow-y-auto space-y-6 pr-2 custom-scrollbar">
                {allowedArticleCats.filter(c => !c.parent_id || !allowedArticleCats.some(p => p.id === c.parent_id)).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map(parent => {
                  const children = allowedArticleCats.filter(c => c.parent_id === parent.id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
                  return (
                    <div key={parent.id} className="space-y-3">
                      <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                        <input
                          type="checkbox"
                          checked={categoryIds.includes(parent.id)}
                          onChange={() => toggleCategory(parent.id)}
                          className="w-5 h-5 rounded border-slate-300 text-star-red focus:ring-star-red"
                        />
                        <span className="font-black text-slate-700 text-sm">{parent.name}</span>
                      </label>

                      {children.length > 0 && (
                        <div className="grid grid-cols-1 gap-2 ml-6 pl-4 border-l-2 border-slate-100">
                          {children.map(child => (
                            <label key={child.id} className="flex items-center gap-3 p-2 cursor-pointer hover:text-star-red transition-colors">
                              <input
                                type="checkbox"
                                checked={categoryIds.includes(child.id)}
                                onChange={() => toggleCategory(child.id)}
                                className="w-4 h-4 rounded border-slate-300 text-star-red focus:ring-star-red"
                              />
                              <span className="font-bold text-slate-500 text-xs">{child.name}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {allowedCats.length === 0 && (
                <p className="text-[10px] font-bold text-red-500 ml-1">Assign categories first in Admin Panel !!</p>
              )}
            </div>
            <div className="space-y-2 pt-4 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reporting Location</label>
              <input type="text" value={districtName || "హైదరాబాద్"} onChange={(e) => setDistrictName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


const EmployeeArticleEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { categories, fetchCategories } = useData();
  const { staff } = useAuth();
  const ui = useUi();
  
  const [title, setTitle] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [loading, setLoading] = useState(false);
  const [slug, setSlug] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const allCats = Array.isArray(categories) ? categories : [];
  const allowedCats = staff?.role === 'admin'
    ? allCats
    : allCats.filter(c => {
      if (staff?.allowedCategories?.includes(c.id)) return true;
      if (c.parent_id && staff?.allowedCategories?.includes(c.parent_id)) return true;
      return false;
    });
  const allowedArticleCats = allowedCats.filter(c => c.id !== 'epaper');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    let m = true;
    if (id) {
      articleApi.getOne(id).then(res => {
        if (!m) return;
        const a = res.data;
        setTitle(a.title);

        setCategoryIds(a.category_ids || [a.category_id]);

        setContent(a.content || '');
        setImage(a.image || '');
        setExcerpt(a.excerpt || '');
        setDistrictName(a.location || 'హైదరాబాద్');
        setSlug(a.slug || '');
        setVideoUrl(a.video_url || '');
      });
    }
    return () => { m = false; };
  }, [id, allCats]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      ui.toast('Headline is required', 'error');
      return;
    }
    if (categoryIds.length === 0) {
      ui.toast('Please select at least one category', 'error');
      return;
    }
    if (!content.trim() || content === '<p><br></p>') {
      ui.toast('Article content is required', 'error');
      return;
    }
    setLoading(true);
    try {


      let finalContent = content;


      // Remove any existing tagline spans (even with styles) and literal text
      finalContent = finalContent.replace(/<span[^>]*class="red-tagline"[^>]*>.*?<\/span>/g, '');
      finalContent = finalContent.replace(/(?:బలగం టీవీ|V9 Studio News)\s*:/gi, '');

      // Clean up any empty paragraphs left over
      finalContent = finalContent.replace(/<p>\s*<\/p>/g, '');



      // If an employee is updating, always set status back to pending for re-review
      if (categoryIds.includes('videos') && !videoUrl) {
        ui.toast('YouTube URL is required for Video category', 'error');
        setLoading(false);
        return;
      }

      const updateData: any = { title, category_ids: categoryIds, content: finalContent, image, excerpt, location: districtName, slug: slug.trim(), video_url: videoUrl };
      if (staff?.role !== 'admin') {
        updateData.status = 'pending';
      }

      await articleApi.update(id as string, updateData);
      ui.toast('Article updated and sent for review!', 'success');
      navigate('/employee/dashboard');
    } catch (err) {
      console.error(err);
      ui.toast('Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 pb-20">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 backdrop-blur-md p-6 rounded-[2rem] border border-slate-100 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Edit Article</h1>
            <p className="text-slate-500 font-medium text-xs sm:text-sm">
              Update and resubmit for review.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSubmit} disabled={loading}
            className="flex-1 bg-star-red text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save size={18} /> {loading ? 'Saving...' : 'Update Article'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Headline</label>
              <textarea
                placeholder="Enter a catchy headline..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-6 py-4 bg-white border border-slate-100 rounded-2xl font-black text-xl focus:ring-2 focus:ring-star-red/20 focus:border-star-red outline-none transition-all min-h-[80px]"
              />
            </div>
            <div className="space-y-2 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-star-red uppercase tracking-widest ml-1">URL Slug (English - Mandatory)</label>
              <input
                type="text"
                placeholder="e.g. article-title-in-english"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                className="w-full px-6 py-4 bg-white border-2 border-star-red/20 rounded-2xl font-black text-sm focus:ring-2 focus:ring-star-red/20 focus:border-star-red outline-none transition-all"
              />
            </div>

            {categoryIds.includes('videos') && (
              <div className="space-y-2 pt-6 border-t border-slate-50">
                <label className="text-[10px] font-black text-star-red uppercase tracking-widest ml-1">YouTube Video URL (Mandatory)</label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full px-6 py-4 bg-red-50 border-2 border-star-red/20 rounded-2xl font-black text-sm focus:ring-2 focus:ring-star-red/20 outline-none transition-all"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
            )}

            <div className="space-y-4 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Short Excerpt (Optional)</label>
              <textarea
                placeholder="Briefly describe the article..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm h-32 focus:ring-2 focus:ring-star-red/20 focus:border-star-red transition-all outline-none"
              />
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Article Content</label>
              <div className="min-h-[600px] flex flex-col">
                <RichEditor value={content} onChange={setContent} className="flex-1" />
              </div>
            </div>

          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8 sticky top-32">
            <ImageUpload value={image} onChange={setImage} label="Featured Image" />

            <div className="space-y-2 pt-6 border-t border-slate-50">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reporting Location</label>
              <input type="text" value={districtName || 'హైదరాబాద్'} onChange={(e) => setDistrictName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
            </div>

            <div className="space-y-6 pt-8 border-t border-slate-50">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
                <h3 className="text-xl font-black text-slate-900 border-b border-slate-50 pb-4">Classification</h3>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Categories</label>
                  <div className="max-h-[500px] overflow-y-auto space-y-6 pr-2 custom-scrollbar">
                    {allowedArticleCats.filter(c => !c.parent_id || !allowedArticleCats.some(p => p.id === c.parent_id)).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map(parent => {
                      const children = allowedArticleCats.filter(c => c.parent_id === parent.id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
                      return (
                        <div key={parent.id} className="space-y-3">
                          <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                            <input
                              type="checkbox"
                              checked={categoryIds.includes(parent.id)}
                              onChange={() => setCategoryIds(prev => prev.includes(parent.id) ? prev.filter(c => c !== parent.id) : [...prev, parent.id])}
                              className="w-5 h-5 rounded border-slate-300 text-star-red focus:ring-star-red"
                            />
                            <span className="font-black text-slate-700 text-sm">{parent.name}</span>
                          </label>

                          {children.length > 0 && (
                            <div className="grid grid-cols-1 gap-2 ml-6 pl-4 border-l-2 border-slate-100">
                              {children.map(child => (
                                <label key={child.id} className="flex items-center gap-3 p-2 cursor-pointer hover:text-star-red transition-colors">
                                  <input
                                    type="checkbox"
                                    checked={categoryIds.includes(child.id)}
                                    onChange={() => setCategoryIds(prev => prev.includes(child.id) ? prev.filter(c => c !== child.id) : [...prev, child.id])}
                                    className="w-4 h-4 rounded border-slate-300 text-star-red focus:ring-star-red"
                                  />
                                  <span className="font-bold text-slate-500 text-xs">{child.name}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {allowedCats.length === 0 && (
                    <p className="text-[10px] font-bold text-red-500 ml-1">Assign categories first in Admin Panel !!</p>
                  )}
                </div>
                <div className="space-y-2 pt-4 border-t border-slate-50">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reporting Location</label>
                  <input type="text" value={districtName || "హైదరాబాద్"} onChange={(e) => setDistrictName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminBreakingNews = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [articleId, setArticleId] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [articles, setArticles] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const ui = useUi();

  const fetchItems = async () => {
    try {
      const res = await breakingNewsApi.getAll();
      setItems(res.data || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const searchArticles = async (q: string) => {
    if (q.length < 3) {
      setArticles([]);
      return;
    }
    try {
      const res = await articleApi.getAll({ search: q, limit: 10 });
      setArticles(res.data.articles || []);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchItems(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      if (editingId) {
        await breakingNewsApi.update(editingId, { text, is_active: isActive, article_id: articleId });
        ui.toast('Updated successfully', 'success');
      } else {
        await breakingNewsApi.create({ text, article_id: articleId });
        ui.toast('Created successfully', 'success');
      }
      setShowForm(false);
      setEditingId(null);
      setText('');
      setArticleId(null);
      setArticles([]);
      setSearch('');
      fetchItems();
    } catch (err) { ui.toast('Operation failed', 'error'); }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await breakingNewsApi.delete(id);
      ui.toast('Deleted', 'success');
      fetchItems();
    } catch (err) { ui.toast('Delete failed', 'error'); }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Breaking News</h1>
          <p className="text-slate-500 font-medium">Manage the red scrolling ticker items.</p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingId(null);
            setText('');
            setArticleId(null);
            setIsActive(true);
            setSearch('');
            setArticles([]);
          }}
          className="bg-star-red text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-star-red/20 flex items-center gap-2"
        >
          <Plus size={18} /> Add Item
        </button>
      </header>

      {showForm && (
        <div className="bg-white p-8 rounded-3xl border-2 border-star-red/10 shadow-xl space-y-6">
          <h2 className="text-xl font-black text-slate-900">{editingId ? 'Edit Item' : 'New Breaking Item'}</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Catchy Title (Display Text)</label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="e.g. భారీ వర్షాలు.. అప్రమత్తమైన యంత్రాంగం"
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Link to Article (Optional)</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search article by title..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    searchArticles(e.target.value);
                  }}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold pl-12"
                />
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>

              {articles.length > 0 && (
                <div className="bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden mt-2">
                  {articles.map(a => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setArticleId(a.id);
                        setSearch(a.title);
                        setArticles([]);
                      }}
                      className="w-full text-left px-6 py-3 hover:bg-slate-50 font-medium text-sm border-b last:border-0"
                    >
                      {a.title}
                    </button>
                  ))}
                </div>
              )}
              {articleId && (
                <div className="flex items-center gap-2 text-green-600 font-bold text-xs mt-2 ml-1">
                  <Check size={14} /> Linked to article #{articleId}
                  <button type="button" onClick={() => setArticleId(null)} className="text-red-500 underline ml-2">Clear</button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 pt-4">
              <button type="submit" className="bg-star-red text-white px-10 py-3 rounded-2xl font-black">
                {editingId ? 'Update Item' : 'Create Item'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 font-bold">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4">
        {loading ? (
          <div className="h-40 flex items-center justify-center text-slate-400 font-bold">Loading...</div>
        ) : items.length === 0 ? (
          <div className="bg-white p-20 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400">
            No breaking news items yet.
          </div>
        ) : (
          items.map(item => (
            <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-star-red/20 transition-colors">
              <div className="flex items-center gap-6">
                <div className={cn("w-3 h-3 rounded-full shadow-sm", item.is_active ? "bg-green-500 animate-pulse" : "bg-slate-200")} />
                <div>
                  <p className="font-black text-slate-900 text-lg">{item.text}</p>
                  <p className="text-xs text-slate-400 font-bold flex items-center gap-2 mt-1">
                    {item.article_id ? <><Zap size={10} className="text-star-red" /> Linked to Article #{item.article_id}</> : 'Text only (no link)'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => {
                    setEditingId(item.id);
                    setText(item.text);
                    setArticleId(item.article_id);
                    setIsActive(!!item.is_active);
                    setShowForm(true);
                    setSearch('');
                  }}
                  className="p-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-red-50 hover:text-red-600 transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const AdminCMS = () => {
  const { fetchSettings } = useData();
  const [pages, setPages] = useState<any[]>([]);
  const [activePage, setActivePage] = useState<string>('about');
  const [view, setView] = useState<'content' | 'settings'>('content');
  const [content, setContent] = useState('');
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const ui = useUi();

  useEffect(() => {
    let m = true;
    const load = async () => {
      try {
        const [cmsRes, settingsRes] = await Promise.all([
          cmsApi.getAll(),
          settingsApi.getAll()
        ]);
        if (m) {
          setPages(cmsRes.data || []);
          setSettings(settingsRes.data || {});
          const initial = cmsRes.data.find((p: any) => (p.slug || p.id) === 'about') || cmsRes.data[0];
          if (initial) {
            setActivePage(initial.slug || initial.id);
            setContent(initial.content);
          }
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (m) setLoading(false);
      }
    };
    load();
    return () => { m = false; };
  }, []);

  const handleSave = async () => {
    try {
      if (view === 'content') {
        await cmsApi.update(activePage, { content });
      } else {
        await settingsApi.update(settings);
        fetchSettings();
      }
      ui.toast('Changes saved successfully', 'success');
    } catch (err) {
      console.error(err);
      ui.toast('Failed to save changes', 'error');
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-400 font-bold">Loading CMS...</div>;

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">CMS & Settings</h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">Update static pages and site configurations.</p>
        </div>
        <button onClick={handleSave} className="w-full sm:w-auto bg-star-red text-white px-8 py-2.5 rounded-xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 transition-colors flex items-center justify-center gap-2">
          <Save size={18} /> Save Changes
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
        <div className="md:col-span-1 space-y-4">
          <div className="bg-slate-100 p-1 rounded-2xl flex">
            <button
              onClick={() => setView('content')}
              className={cn("flex-1 py-2 rounded-xl text-sm font-black transition-all", view === 'content' ? "bg-white shadow-sm text-slate-900" : "text-slate-500")}
            >
              Pages
            </button>
            <button
              onClick={() => setView('settings')}
              className={cn("flex-1 py-2 rounded-xl text-sm font-black transition-all", view === 'settings' ? "bg-white shadow-sm text-slate-900" : "text-slate-500")}
            >
              Settings
            </button>
          </div>

          <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
            {view === 'content' ? pages.map(page => (
              <button
                key={page.slug || page.id}
                onClick={() => { setActivePage(page.slug || page.id); setContent(page.content); }}
                className={cn(
                  "whitespace-nowrap md:whitespace-normal w-auto md:w-full text-left px-5 py-3 md:px-6 md:py-4 rounded-xl md:rounded-2xl font-black transition-all text-sm md:text-base shrink-0",
                  activePage === (page.slug || page.id) ? "bg-slate-900 text-white shadow-xl" : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-100 md:border-0"
                )}
              >
                {page.title}
              </button>
            )) : (
              <div className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Global Settings</div>
            )}
          </div>
        </div>

        <div className="md:col-span-3">
          {view === 'content' ? (
            <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-sm border border-slate-100">
              <div className="mb-6 flex justify-between items-center">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 capitalize">{activePage} Content</h2>
              </div>
              <RichEditor value={content} onChange={setContent} placeholder="Start writing page content..." />
            </div>
          ) : (
            <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">Social Links</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {['facebook_url', 'twitter_url', 'instagram_url', 'youtube_url'].map(key => (
                  <div key={key} className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">{key.replace('_', ' ')}</label>
                    <input
                      type="url"
                      value={settings[key] || ''}
                      onChange={e => setSettings(prev => ({ ...prev, [key]: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl font-bold focus:outline-none focus:border-star-red transition-all"
                      placeholder="https://..."
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


// --- E-Paper Components ---

const normalizeEditionPageImages = (value: any): string[] => {
  if (Array.isArray(value)) return value.map((v) => String(v || '').trim()).filter(Boolean);
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v || '').trim()).filter(Boolean);
    } catch {
      return [];
    }
  }
  return [];
};

const MOCK_EDITIONS = [
  { id: 'telangana-main', name: 'Telangana Main', image: 'https://picsum.photos/seed/ep1/400/600', date: '02/04/2026', pages: 16 },
  { id: 'hyderabad', name: 'Hyderabad', image: 'https://picsum.photos/seed/ep2/400/600', date: '02/04/2026', pages: 12 },
  { id: 'rangareddy', name: 'Rangareddy', image: 'https://picsum.photos/seed/ep3/400/600', date: '02/04/2026', pages: 8 },
  { id: 'medchal', name: 'Medchal-Malkajgiri', image: 'https://picsum.photos/seed/ep4/400/600', date: '02/04/2026', pages: 8 },
  { id: 'andhra-main', name: 'Andhra Pradesh Main', image: 'https://picsum.photos/seed/ep5/400/600', date: '02/04/2026', pages: 16 },
  { id: 'amaravati', name: 'Amaravati', image: 'https://picsum.photos/seed/ep6/400/600', date: '02/04/2026', pages: 10 },
];

const PDFPageRenderer = ({
  pdfUrl,
  pageNum,
  zoom,
  isClipping,
  clipRect,
  onClipRectChange,
  onShareClip
}: {
  pdfUrl: string;
  pageNum: number;
  zoom: number;
  isClipping?: boolean;
  clipRect?: { x: number, y: number, w: number, h: number };
  onClipRectChange?: (rect: { x: number, y: number, w: number, h: number }) => void;
  onShareClip?: (img: string) => void;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [rendering, setRendering] = useState(true);
  const isMobile = useIsMobile();

  // Modal Zoom State
  const [modalOpen, setModalOpen] = useState(false);
  const [magImage, setMagImage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setRendering(true);

    const renderPage = async () => {
      try {
        const pdf = await pdfjsLib.getDocument({
          url: pdfUrl,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/',
          cMapPacked: true,
        }).promise;
        if (cancelled) return;

        const page = await pdf.getPage(pageNum);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = window.devicePixelRatio || 1;
        const baseScale = isMobile ? 2.0 : 2.5; // High res for clipping
        const viewport = page.getViewport({ scale: baseScale * dpr });

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = '100%';
        canvas.style.height = 'auto';

        const context = canvas.getContext('2d');
        if (!context) return;

        await page.render({ canvasContext: context, viewport }).promise;
        if (!cancelled) {
          setRendering(false);
          setMagImage(canvas.toDataURL('image/jpeg', 0.9));
        }
      } catch (err) {
        console.error('PDF render error:', err);
        if (!cancelled) setRendering(false);
      }
    };

    renderPage();
    return () => { cancelled = true; };
  }, [pdfUrl, pageNum, isMobile]);

  const handleCaptureClip = () => {
    if (!canvasRef.current || !clipRect || !onShareClip) return;

    const canvas = canvasRef.current;
    const tempCanvas = document.createElement('canvas');
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return;

    const sourceX = (clipRect.x / 100) * canvas.width;
    const sourceY = (clipRect.y / 100) * canvas.height;
    const sourceW = (clipRect.w / 100) * canvas.width;
    const sourceH = (clipRect.h / 100) * canvas.height;

    tempCanvas.width = sourceW;
    tempCanvas.height = sourceH;

    ctx.drawImage(canvas, sourceX, sourceY, sourceW, sourceH, 0, 0, sourceW, sourceH);
    const dataUrl = tempCanvas.toDataURL('image/jpeg', 0.9);
    onShareClip(dataUrl);
  };

  const handleDownloadClippedPDF = async () => {
    if (!canvasRef.current || !clipRect) return;
    try {
      const canvas = canvasRef.current;
      const sourceX = (clipRect.x / 100) * canvas.width;
      const sourceY = (clipRect.y / 100) * canvas.height;
      const sourceW = (clipRect.w / 100) * canvas.width;
      const sourceH = (clipRect.h / 100) * canvas.height;

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = sourceW;
      tempCanvas.height = sourceH;
      const ctx = tempCanvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(canvas, sourceX, sourceY, sourceW, sourceH, 0, 0, sourceW, sourceH);

      const imgData = tempCanvas.toDataURL('image/jpeg', 0.95);

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([sourceW, sourceH + 40]);
      const jpgImage = await pdfDoc.embedJpg(imgData);

      page.drawImage(jpgImage, {
        x: 0,
        y: 0,
        width: sourceW,
        height: sourceH,
      });

      const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      page.drawText(`V9 Studio News Clip - ${new Date().toLocaleDateString()}`, {
        x: 20,
        y: sourceH + 15,
        size: 14,
        font: helveticaFont,
        color: rgb(0.88, 0.11, 0.14),
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `V9StudioNews_Clip_${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Clipped PDF download failed:', err);
    }
  };

  const modalContainerRef = useRef<HTMLDivElement>(null);

  const handlePaperClick = (e: React.MouseEvent) => {
    if (isClipping) return;
    if (rendering || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const pctX = clickX / rect.width;
    const pctY = clickY / rect.height;

    setModalOpen(true);

    setTimeout(() => {
      if (modalContainerRef.current) {
        const scrollWidth = modalContainerRef.current.scrollWidth;
        const scrollHeight = modalContainerRef.current.scrollHeight;
        const clientWidth = modalContainerRef.current.clientWidth;
        const clientHeight = modalContainerRef.current.clientHeight;

        modalContainerRef.current.scrollLeft = (scrollWidth * pctX) - (clientWidth / 2);
        modalContainerRef.current.scrollTop = (scrollHeight * pctY) - (clientHeight / 2);
      }
    }, 50);
  };

  return (
    <div
      ref={containerRef}
      style={{
        transform: `scale(${zoom})`,
        transition: 'transform 0.2s ease-out',
        cursor: 'zoom-in'
      }}
      className="origin-top flex justify-center w-full relative"
      onClick={handlePaperClick}
    >
      {rendering && (
        <div className="flex items-center justify-center py-20 w-full">
          <div className="w-8 h-8 border-4 border-star-red border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="bg-white shadow-2xl border border-gray-200 block"
        style={{
          display: rendering ? 'none' : 'block',
          width: '100%',
          height: 'auto'
        }}
      />

      {isClipping && !rendering && clipRect && onClipRectChange && (
        <ClippingOverlay
          rect={clipRect}
          onChange={onClipRectChange}
          onCapture={handleCaptureClip}
        />
      )}

      {/* Smart Zoom Modal */}
      <AnimatePresence>
        {modalOpen && magImage && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-10 pointer-events-none">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm pointer-events-auto"
              onClick={() => setModalOpen(false)}
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full h-full max-w-6xl bg-white rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50/50 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-star-red rounded-lg flex items-center justify-center text-white font-black text-xs">
                    HD
                  </div>
                  <span className="font-black text-slate-800 text-sm">Detailed Article View</span>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-2 hover:bg-gray-200 rounded-full text-slate-600 transition-colors shadow-sm bg-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Zoomed Content Area */}
              <div
                ref={modalContainerRef}
                className="flex-1 overflow-auto bg-slate-100 p-4 sm:p-10 custom-scrollbar"
              >
                <div className="mx-auto shadow-2xl border border-gray-200 bg-white">
                  <img
                    src={magImage}
                    alt="Zoomed View"
                    className="max-w-none w-[300%] h-auto"
                    style={{ imageRendering: 'auto' }}
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex justify-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Scroll to move • Click X to close
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};



const EPaperPage = () => {
  const [view, setView] = useState<'grid' | 'viewer'>('grid');
  const [selectedEdition, setSelectedEdition] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [editions, setEditions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxPages, setMaxPages] = useState(1);
  const [gridPage, setGridPage] = useState(1);
  const itemsPerPage = 12;
  const isMobile = useIsMobile();
  const ui = useUi();

  useEffect(() => {
    epaperApi.getAll()
      .then(res => {
        const normalized = (res.data || []).map((ed: any) => ({
          ...ed,
          page_images: normalizeEditionPageImages(ed.page_images)
        }));
        setEditions(normalized);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (editions.length > 0) {
      const editionId = searchParams.get('edition');
      const page = searchParams.get('page');
      if (editionId) {
        const ed = editions.find(e => e.id === parseInt(editionId));
        if (ed) {
          setSelectedEdition(ed);
          setCurrentPage(parseInt(page) || 1);
          setView('viewer');
        }
      }
    }
  }, [editions, searchParams]);
  const isViewerMode = searchParams.get('mode') === 'viewer';

  // Clipping state
  const [isClipping, setIsClipping] = useState(false);
  const [clipRect, setClipRect] = useState({ x: 10, y: 10, w: 30, h: 20 }); // Percentages
  const [showShareModal, setShowShareModal] = useState(false);
  const [clippedImage, setClippedImage] = useState<string | null>(null);
  const [shareClipId, setShareClipId] = useState<string | null>(null);
  const [downloadingClip, setDownloadingClip] = useState(false);

  const downloadBrandedClip = (imgSrc: string) => {
    setDownloadingClip(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imgSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      /* Letterhead Watermark - Commented out per request
      const headerHeight = 110; 
      canvas.width = img.width;
      canvas.height = img.height + headerHeight;

      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, headerHeight);

      ctx.drawImage(img, 0, headerHeight);

      const logo = new Image();
      logo.src = '/v9_logo.png';
      logo.onload = () => {
        const logoHeight = 60;
        const logoWidth = (logo.width / logo.height) * logoHeight;
        const logoX = (canvas.width / 2) - (logoWidth / 2);
        ctx.drawImage(logo, logoX, 15, logoWidth, logoHeight);

        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        ctx.fillText(`${selectedEdition?.name || 'V9 Studio News'} | Page ${currentPage}`, canvas.width / 2, 90);
        
        ctx.font = '16px sans-serif';
        ctx.fillText(dateStr, canvas.width / 2, 110);
        */

        // Direct Download without header
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/jpeg', 0.95);
        a.download = `V9StudioNews_Clip_${Date.now()}.jpg`;
        a.click();
        setDownloadingClip(false);
      /* }; // logo.onload closure commented out
      logo.onerror = () => {
        setDownloadingClip(false);
        ui.toast("Branding assets failed to load", "error");
      }; */
    };
    img.onerror = () => {
      setDownloadingClip(false);
      ui.toast("Clip failed to process", "error");
    };
  };

  // Archive Filter
  const [filterDate, setFilterDate] = useState<string>('');

  useEffect(() => {
    if (isViewerMode && !selectedEdition) {
      setSearchParams({});
      setView('grid');
    }
  }, [isViewerMode, selectedEdition]);

  const handleSelectEdition = async (edition: any) => {
    setSelectedEdition(edition);
    setCurrentPage(1);
    setZoom(1);
    setView('viewer');
    setSearchParams({ 
      mode: 'viewer', 
      edition: edition.id.toString(),
      page: '1'
    });
    window.scrollTo(0, 0);

    // Determine total pages
    if (edition.pdf_url) {
      try {
        const pdf = await pdfjsLib.getDocument({ url: edition.pdf_url }).promise;
        setMaxPages(pdf.numPages);
      } catch {
        setMaxPages(edition.pages || 1);
      }
    } else {
      const imgs = normalizeEditionPageImages(edition.page_images);
      setMaxPages(imgs.length || edition.pages || 1);
    }
  };

  const handleBackToGrid = () => {
    setView('grid');
    setSelectedEdition(null);
    setZoom(1);
    setMaxPages(1);
    setSearchParams({});
  };

  const goToPage = (page: number) => {
    const p = Math.min(maxPages, Math.max(1, Number(page) || 1));
    setCurrentPage(p);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', p.toString());
      return next;
    });
  };

  const handleDownload = async () => {
    if (!selectedEdition?.pdf_url) return;
    ui.toast("Downloading PDF...", "info");
    await watermarkAndDownloadPDF(
      selectedEdition.pdf_url,
      selectedEdition.name,
      selectedEdition.edition_date
    );
  };

  const hasPdf = !!selectedEdition?.pdf_url;
  const editionPageImages = normalizeEditionPageImages(selectedEdition?.page_images);
  const hasPageImages = editionPageImages.length > 0;

  if (view === 'grid') {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-gradient-to-r from-[#0A0D18] via-[#1E1B84] to-[#0A0D18] text-white py-5 px-4 shadow-lg sticky top-0 z-30 border-b border-v9-gold/30">
          <div className="container mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <img src="/v9_logo.png" alt="V9 Studio News" className="h-10 w-10 rounded-xl bg-white p-0.5 object-contain" />
              <div>
                <h1 className="text-xl font-brand font-extrabold tracking-tight">V9 Studio News E-Paper</h1>
                <p className="text-[10px] font-brand font-bold uppercase tracking-[0.18em] text-v9-gold">Our News For You</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-none text-sm font-bold">
              <Clock size={16} /> {new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "long", year: "numeric" }).format(new Date())}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Select Edition</h2>
              <p className="text-gray-500 font-medium text-sm">Choose your region to read the latest e-paper.</p>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-2xl pl-12 pr-4 py-3 text-sm font-black text-gray-900 focus:ring-2 focus:ring-star-blue/20 transition-all outline-none"
                />
              </div>
              {filterDate && (
                <button onClick={() => setFilterDate('')} className="p-3 bg-gray-100 text-gray-500 rounded-2xl hover:bg-gray-200 transition-colors">
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center font-bold text-slate-400 py-10">Loading E-Papers...</div>
          ) : editions.length === 0 ? (
            <div className="text-center font-bold text-slate-400 py-10">No editions available yet.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
              {editions
                .filter(ed => !filterDate || ed.edition_date.split('T')[0] === filterDate)
                .slice((gridPage - 1) * itemsPerPage, gridPage * itemsPerPage)
                .map((edition) => (
                  <motion.div
                    key={edition.id}
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectEdition(edition)}
                    className="bg-white rounded-none overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer border border-gray-100 group"
                  >
                    <div className="aspect-[2/3] relative overflow-hidden bg-gray-200 rounded-none">
                      <img
                        src={edition.image}
                        alt={edition.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="bg-white text-star-red px-4 py-2 rounded-none text-xs font-black shadow-lg">Read Now</div>
                      </div>
                    </div>
                    <div className="p-4 space-y-1">
                      <h3 className="font-black text-sm text-gray-900 truncate">{edition.name}</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                        {new Date(edition.edition_date).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </motion.div>
                ))}
            </div>
          )}

          {!loading && editions.filter(ed => !filterDate || ed.edition_date.split('T')[0] === filterDate).length > itemsPerPage && (
            <div className="flex justify-center items-center gap-4 pt-12">
              <button
                disabled={gridPage === 1}
                onClick={() => setGridPage(prev => prev - 1)}
                className="p-3 bg-white border border-gray-200 rounded-xl disabled:opacity-30 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="flex gap-2">
                {Array.from({ length: Math.ceil(editions.filter(ed => !filterDate || ed.edition_date.split('T')[0] === filterDate).length / itemsPerPage) }, (_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setGridPage(i + 1)}
                    className={cn(
                      "w-10 h-10 rounded-xl font-black transition-all",
                      gridPage === i + 1 ? "bg-star-red text-white shadow-lg shadow-star-red/20" : "bg-white border border-gray-200 text-gray-400 hover:bg-gray-50"
                    )}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                disabled={gridPage === Math.ceil(editions.filter(ed => !filterDate || ed.edition_date.split('T')[0] === filterDate).length / itemsPerPage)}
                onClick={() => setGridPage(prev => prev + 1)}
                className="p-3 bg-white border border-gray-200 rounded-xl disabled:opacity-30 hover:bg-gray-50 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "min-h-screen bg-gray-100 flex flex-col",
      isMobile && isViewerMode ? "fixed inset-0 z-[100] overflow-hidden" : ""
    )}>
      {/* Viewer Header */}
      <div className={cn(
        "bg-white border-b border-gray-200 py-2 px-4 shadow-sm sticky top-0 z-40 transition-all",
        isMobile && isViewerMode ? "bg-white/95 backdrop-blur-md w-full" : ""
      )}>
        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              onClick={handleBackToGrid}
              className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors"
            >
              <HomeIcon size={isMobile ? 18 : 20} />
            </button>
            <div className="hidden sm:block h-6 w-px bg-gray-200 mx-1" />
            <div className="min-w-0">
              <h2 className="font-black text-[12px] sm:text-sm text-gray-900 leading-tight truncate max-w-[120px] sm:max-w-none">
                {selectedEdition?.name}
              </h2>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-tight">
                Page {currentPage} of {maxPages}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <div className="flex bg-gray-100 rounded-lg p-0.5 sm:p-1">
              <button
                disabled={zoom <= 0.5}
                onClick={() => setZoom(prev => Math.max(0.5, prev - 0.25))}
                className="p-1 sm:p-1.5 hover:bg-white rounded-md transition-all text-gray-600 disabled:opacity-30"
              >
                <ZoomOut size={isMobile ? 16 : 18} />
              </button>
              <div className="w-10 sm:w-12 flex items-center justify-center text-[9px] sm:text-[10px] font-black">{Math.round(zoom * 100)}%</div>
              <button
                disabled={zoom >= 5}
                onClick={() => setZoom(prev => Math.min(5, prev + 0.25))}
                className="p-1 sm:p-1.5 hover:bg-white rounded-md transition-all text-gray-600 disabled:opacity-30"
              >
                <ZoomIn size={isMobile ? 16 : 18} />
              </button>
            </div>

            {selectedEdition?.pdf_url && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsClipping(v => !v)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all",
                    isClipping ? "bg-star-blue text-white shadow-lg shadow-blue-500/20" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                  )}
                >
                  <Scissors size={isMobile ? 14 : 16} />
                  <span className={isMobile ? "hidden" : "block"}>{isClipping ? 'STOP CLIP' : 'CLIP'}</span>
                </button>

                <button
                  onClick={() => {
                    const host = window.location.origin;
                    const shareUrl = `${host}/epaper/${selectedEdition.id}`;
                    if (navigator.share) {
                      navigator.share({
                        title: `${selectedEdition.name} - V9 Studio News`,
                        text: `Read V9 Studio News E-Paper edition for ${selectedEdition.edition_date}`,
                        url: shareUrl
                      }).catch(() => { });
                    } else {
                      navigator.clipboard.writeText(shareUrl);
                      ui.toast("Edition link copied!", "success");
                    }
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-star-blue text-white rounded-lg text-[10px] sm:text-xs font-black shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
                >
                  <Share2 size={isMobile ? 14 : 16} />
                  <span className={isMobile ? "hidden" : "block"}>SHARE EDITION</span>
                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-3 py-1.5 bg-star-red text-white rounded-lg text-[10px] sm:text-xs font-black shadow-lg shadow-star-red/20 active:scale-95 transition-all ml-1"
                >
                  <Download size={isMobile ? 14 : 16} />
                  <span className={isMobile ? "hidden" : "block"}>DOWNLOAD PDF</span>
                  {isMobile && <span>PDF</span>}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Viewer Area */}
      <div className={cn(
        "flex-1 overflow-auto bg-slate-200 flex flex-col",
        isMobile ? "p-0" : "p-5 items-center"
      )}>
        <div className={cn(
          "relative mx-auto flex flex-col items-center",
          isMobile ? "w-full" : "w-full max-w-5xl"
        )}>
          {/* PDF Viewer — renders directly from PDF for perfect clarity */}
          <div className="relative w-full flex justify-center">
            {hasPdf ? (
              <PDFPageRenderer
                pdfUrl={selectedEdition.pdf_url}
                pageNum={currentPage}
                zoom={zoom}
                isClipping={isClipping}
                clipRect={clipRect}
                onClipRectChange={setClipRect}
                onShareClip={async (img) => {
                  try {
                    ui.toast("Generating shareable link...", "info");
                    const res = await epaperApi.saveClip({
                      edition_id: selectedEdition.id,
                      page_no: currentPage,
                      image: img,
                      clip_rect: clipRect
                    });
                    setClippedImage(img);
                    setShareClipId(res.data.id);
                    setShowShareModal(true);
                  } catch (err) {
                    console.error(err);
                    ui.toast("Failed to generate clip link", "error");
                    setClippedImage(img);
                    setShareClipId(null);
                    setShowShareModal(true);
                  }
                }}
              />
            ) : hasPageImages ? (
              <div
                style={{ transform: `scale(${zoom})` }}
                className="origin-top transition-transform duration-300 w-full flex justify-center"
              >
                <div className="bg-white shadow-2xl border border-gray-200 flex items-center justify-center overflow-auto w-full">
                  <img
                    src={editionPageImages[Math.max(0, currentPage - 1)]}
                    alt={`Page ${currentPage}`}
                    className="w-full h-auto max-w-none shadow-2xl"
                  />
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 shadow-xl rounded-2xl px-8 py-10 text-center max-w-xl my-20"
              >
                <h3 className="text-lg font-black text-slate-800">No content linked for this edition</h3>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  Please ask admin to upload a PDF or page images.
                </p>
              </motion.div>
            )}
          </div>

          {/* Navigation Overlay Buttons (Floating for better accessibility) */}
          <div className="fixed bottom-24 left-0 right-0 pointer-events-none flex justify-between px-4 z-50">
            <button
              disabled={currentPage === 1 || isClipping}
              onClick={() => goToPage(currentPage - 1)}
              className={cn(
                "pointer-events-auto p-3 sm:p-4 rounded-full shadow-2xl transition-all",
                "bg-star-blue/90 backdrop-blur-md text-white hover:bg-blue-900 active:scale-90",
                "disabled:opacity-0 disabled:pointer-events-none"
              )}
              aria-label="Previous page"
            >
              <ChevronLeft size={isMobile ? 24 : 32} />
            </button>
            <button
              disabled={currentPage === maxPages || isClipping}
              onClick={() => goToPage(currentPage + 1)}
              className={cn(
                "pointer-events-auto p-3 sm:p-4 rounded-full shadow-2xl transition-all",
                "bg-star-blue/90 backdrop-blur-md text-white hover:bg-blue-900 active:scale-90",
                "disabled:opacity-0 disabled:pointer-events-none"
              )}
              aria-label="Next page"
            >
              <ChevronRight size={isMobile ? 24 : 32} />
            </button>
          </div>
        </div>

        {/* Share Modal */}
        {showShareModal && clippedImage && (
          <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full overflow-hidden"
            >
              <div className="p-6 space-y-5">
                <div className="flex justify-between items-center">
                  <h4 className="text-xl font-black text-slate-900">Share It</h4>
                  <button onClick={() => setShowShareModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>

                <div className="aspect-auto max-h-[300px] overflow-auto border-2 border-slate-100 rounded-2xl bg-slate-50">
                  <img src={clippedImage} className="w-full h-auto" alt="Clip Preview" />
                </div>

                {/* Link Input */}
                <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
                  <input
                    readOnly
                    value={shareClipId ? `${window.location.origin}/clip/${shareClipId}` : window.location.href}
                    className="flex-1 bg-transparent border-none text-[12px] font-bold text-slate-600 px-3 outline-none"
                  />
                  <button
                    onClick={() => {
                      const url = shareClipId ? `${window.location.origin}/clip/${shareClipId}` : window.location.href;
                      navigator.clipboard.writeText(url);
                      ui.toast("Link copied!", "success");
                    }}
                    className="p-2 bg-white rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95"
                  >
                    <LinkIcon size={16} className="text-star-blue" />
                  </button>
                </div>

                {/* Social Buttons */}
                <div className="flex justify-center gap-4">
                  {[
                    {
                      icon: <BRAND_ICONS.facebook className="w-5 h-5" />,
                      color: "bg-[#1877F2]",
                      link: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareClipId ? `${window.location.origin}/clip/${shareClipId}` : window.location.href)}`
                    },
                    {
                      icon: <BRAND_ICONS.x className="w-5 h-5" />,
                      color: "bg-black",
                      link: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareClipId ? `${window.location.origin}/clip/${shareClipId}` : window.location.href)}&text=Check this out from V9 Studio News!`
                    },
                    {
                      icon: <BRAND_ICONS.whatsapp className="w-5 h-5" />,
                      color: "bg-[#25D366]",
                      link: `https://wa.me/?text=${encodeURIComponent("Check this out from V9 Studio News! " + (shareClipId ? `${window.location.origin}/clip/${shareClipId}` : window.location.href))}`
                    },
                    {
                      icon: <Mail size={20} />,
                      color: "bg-[#EA4335]",
                      link: `mailto:?subject=V9 Studio News Clip&body=${encodeURIComponent("Check this out from V9 Studio News! " + (shareClipId ? `${window.location.origin}/clip/${shareClipId}` : window.location.href))}`
                    }
                  ].map((social, i) => (
                    <a
                      key={i}
                      href={social.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shadow-lg shadow-black/10",
                        social.color
                      )}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      const win = window.open();
                      if (win) win.document.write(`<img src="${clippedImage}" style="max-width:100%"/>`);
                    }}
                    className="bg-slate-100 text-slate-900 py-3 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors border border-slate-200"
                  >
                    <ExternalLink size={18} /> Open
                  </button>
                  <button
                    disabled={downloadingClip}
                    onClick={() => downloadBrandedClip(clippedImage)}
                    className="bg-star-red text-white py-3 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-red-600 shadow-lg shadow-red-500/20 transition-all border border-star-red disabled:opacity-50"
                  >
                    {downloadingClip ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download size={18} />}
                    {downloadingClip ? 'Downloading...' : 'Download'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* Bottom Page Indicator */}
      <div className="bg-white/80 backdrop-blur-md border-t border-gray-100 py-3 sticky bottom-0 z-40">
        <div className="container mx-auto px-4 flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1 || isClipping}
              onClick={() => goToPage(currentPage - 1)}
              className="p-2 bg-gray-100 rounded-lg text-gray-600 disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="relative group">
              <select
                value={currentPage}
                onChange={(e) => goToPage(Number(e.target.value))}
                className="appearance-none bg-white border border-gray-200 px-6 py-2 rounded-xl text-[11px] font-black text-gray-700 shadow-sm pr-10 focus:ring-2 focus:ring-star-blue/20 outline-none cursor-pointer"
              >
                {Array.from({ length: maxPages }, (_, i) => (
                  <option key={i + 1} value={i + 1}>PAGE {i + 1}</option>
                ))}
              </select>
              <ChevronRight size={14} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-gray-400 pointer-events-none" />
            </div>
            <button
              disabled={currentPage === maxPages || isClipping}
              onClick={() => goToPage(currentPage + 1)}
              className="p-2 bg-gray-100 rounded-lg text-gray-600 disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};



const RequireAuth = ({ children, role }: { children: React.ReactNode, role?: 'admin' | 'employee' }) => {
    const { user, staff, isLoading, refreshStaff } = useAuth();
    const location = useLocation();

    // Keep staff permissions synced (especially allowedCategories).
    useEffect(() => {
      if (!role || (role !== 'admin' && role !== 'employee')) return;
      if (!localStorage.getItem('staff_token')) return;
      refreshStaff();
    }, [role, location.pathname]);

    if (isLoading) return <div className="min-h-[60vh] flex items-center justify-center font-black text-xl text-slate-400">Loading...</div>;

    const currentAuth = role === 'admin' || role === 'employee' ? staff : user;

    if (!currentAuth) {
      return <Navigate to={role ? (role === 'admin' ? "/admin/login" : "/employee/login") : "/login"} state={{ from: location }} replace />;
    }

    if (role && currentAuth.role !== role) {
      return <Navigate to="/" replace />;
    }

    return <>{children}</>;
  };

  const RequireEmployeeAssignment = ({ children, categoryId }: { children: React.ReactNode; categoryId: string }) => {
    const { staff, isLoading } = useAuth();
    if (isLoading) return <div className="min-h-[60vh] flex items-center justify-center font-black text-xl text-slate-400">Loading...</div>;
    if (!staff || staff.role !== 'employee') return <Navigate to="/employee/login" replace />;
    const allowed = Array.isArray(staff.allowedCategories) ? staff.allowedCategories : [];
    if (!allowed.includes(categoryId)) {
      return (
        <div className="max-w-2xl mx-auto px-4 py-10">
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
            <h2 className="text-2xl font-black text-slate-900">This section is not assigned to you</h2>
            <p className="mt-3 text-slate-500 font-semibold">
              Your account does not have permission for E-Paper management. Please contact admin to assign this module.
            </p>
          </div>
        </div>
      );
    }
    return <>{children}</>;
  };

  const AdminLogin = () => {
    return <div className="min-h-[50vh] flex items-center justify-center"><h1 className="text-2xl font-black">Admin Login - Use Employee Login</h1></div>;
  };

  const UserLogin = ({ minimal = false }: { minimal?: boolean }) => {
    const navigate = useNavigate();
    const { loginUser, user } = useAuth();
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
      if (user && !minimal) navigate('/');
    }, [user, navigate, minimal]);

    const onSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError('');
      try {
        if (mode === 'signin') {
          const res = await authApi.userLogin({ email, password });
          loginUser(res.data.token, res.data.user);
          if (!minimal) navigate('/saved');
        } else {
          const res = await authApi.userRegister({ name, email, password });
          loginUser(res.data.token, res.data.user);
          if (!minimal) navigate('/saved');
        }
      } catch (err: any) {
        setError(err.response?.data?.error || 'Request failed');
      } finally {
        setLoading(false);
      }
    };

    const content = (
      <div className={cn("w-full space-y-5", !minimal && "max-w-md bg-white rounded-3xl border border-slate-200 shadow-sm p-8")}>
        {!minimal && <img src="/v9_logo.png" className="h-14 w-14 mx-auto rounded-2xl object-contain shadow-md" alt="V9 Studio News" />}
        {!minimal && <h1 className="text-2xl font-black text-slate-900 text-center">User Access</h1>}

        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button onClick={() => setMode('signin')} className={cn("flex-1 py-2 rounded-lg text-sm font-black transition-all", mode === 'signin' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}>Sign In</button>
          <button onClick={() => setMode('signup')} className={cn("flex-1 py-2 rounded-lg text-sm font-black transition-all", mode === 'signup' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}>Sign Up</button>
        </div>

        {error && <div className="bg-red-50 text-red-600 border border-red-100 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-3">
          {mode === 'signup' && (
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:ring-2 focus:ring-star-red transition-all" />
          )}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:ring-2 focus:ring-star-red transition-all" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:ring-2 focus:ring-star-red transition-all" />
          <button type="submit" disabled={loading} className="w-full bg-star-red text-white py-4 rounded-xl font-black hover:bg-red-600 shadow-lg shadow-star-red/20 transition-all active:scale-95 disabled:opacity-60">
            {loading ? 'Please wait...' : (mode === 'signin' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <p className="text-center text-sm font-semibold text-slate-500">
          {mode === 'signin' ? (
            <>Not registered? <button type="button" onClick={() => setMode('signup')} className="text-star-red font-black">Sign Up</button></>
          ) : (
            <>Already registered? <button type="button" onClick={() => setMode('signin')} className="text-star-red font-black">Sign In</button></>
          )}
        </p>
      </div>
    );

    if (minimal) return content;

    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        {content}
      </div>
    );
  };

  const UserRegister = () => <Navigate to="/login" replace />;

  const SavedArticles = () => {
    const ui = useUi();
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const readLocalIds = () => {
      try {
        const raw = localStorage.getItem('saved_article_ids');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.map((n) => Number(n)).filter((n) => Number.isFinite(n)) : [];
      } catch {
        return [];
      }
    };

    const writeLocalIds = (ids: number[]) => {
      localStorage.setItem('saved_article_ids', JSON.stringify(Array.from(new Set(ids))));
    };

    const load = async () => {
      setLoading(true);
      try {
        // If user is logged in, prefer server; else fall back to local storage.
        const hasAnyToken = !!(localStorage.getItem('user_token') || localStorage.getItem('token'));
        if (hasAnyToken) {
          const res = await savedApi.getAll();
          setItems(Array.isArray(res.data) ? res.data : []);
        } else {
          const ids = readLocalIds();
          const results = await Promise.all(ids.map((id) => articleApi.getOne(id).then((r) => r.data).catch(() => null)));
          setItems(results.filter(Boolean));
        }
      } catch (err) {
        console.error(err);
        ui.toast('Failed to load saved articles', 'error');
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      load();
    }, []);

    const handleUnsave = async (articleId: number) => {
      try {
        const hasUserToken = !!localStorage.getItem('user_token');
        if (hasUserToken) {
          await savedApi.unsave(articleId);
        } else {
          const ids = readLocalIds().filter((id) => id !== articleId);
          writeLocalIds(ids);
        }
        ui.toast('Removed from saved', 'success');
        await load();
      } catch (err) {
        console.error(err);
        ui.toast('Failed to remove', 'error');
      }
    };

    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-black text-slate-900">Saved Articles</h1>
          <button onClick={load} className="px-4 py-2 rounded-xl bg-slate-100 font-black text-slate-700 hover:bg-slate-200">
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 font-black">Loading...</div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-slate-100">
            <p className="font-black text-slate-700">No saved articles yet</p>
            <p className="text-sm text-slate-400 font-bold mt-2">Tap the bookmark icon on an article to save it.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {items.map((a: any) => (
              <div key={a.id} className="bg-white rounded-3xl border border-slate-100 p-4 flex gap-4 items-center">
                <div className="w-20 h-20 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden shrink-0">
                  {a.image ? <img src={a.image} className="w-full h-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/article/${a.slug || a.id}`} className="font-black text-slate-900 line-clamp-2 hover:underline">
                    {a.title}
                  </Link>
                  <p className="text-xs text-slate-500 font-bold mt-1">{a.category_name || a.category}</p>
                </div>
                <button
                  onClick={() => handleUnsave(Number(a.id))}
                  className="px-3 py-2 rounded-xl bg-red-50 text-red-600 font-black hover:bg-red-100"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const ProfilePage = () => {
    const navigate = useNavigate();
    const { user, logoutUser } = useAuth();
    const { settings } = useData();

    if (!user) {
      return (
        <div className="min-h-screen bg-white flex flex-col p-6">
          <div className="flex-1 flex flex-col items-center justify-center space-y-8">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <User size={32} className="text-gray-300" />
              </div>
              <h2 className="text-3xl font-black text-gray-900">User Access</h2>
              <p className="text-gray-400 font-bold max-w-xs mx-auto">వార్తలను సేవ్ చేయడానికి లాగిన్ అవ్వండి</p>
            </div>

            <div className="w-full max-w-md">
              <UserLogin minimal />
            </div>

            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 py-3 text-gray-400 font-bold text-sm hover:text-star-red transition-colors"
            >
              <ArrowLeft size={16} /> Back to Feed
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <div className="bg-white px-6 pt-12 pb-8 rounded-b-[3rem] shadow-sm border-b border-gray-100 relative">
          <button
            onClick={() => navigate(-1)}
            className="absolute top-12 left-6 p-2 bg-gray-50 rounded-full text-gray-600"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex flex-col items-center mt-4">
            <div className="relative">
              <div className="w-28 h-28 bg-star-red rounded-full p-1 shadow-2xl shadow-star-red/20">
                <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-star-red text-4xl font-black">
                  {user.name ? user.name.substring(0, 2).toUpperCase() : 'U'}
                </div>
              </div>
              <button
                onClick={() => navigate('/employee/settings')}
                className="absolute bottom-1 right-1 p-2 bg-star-blue text-white rounded-full shadow-lg border-4 border-white active:scale-90 transition-transform"
              >
                <Edit size={16} />
              </button>
            </div>

            <h2 className="mt-4 text-2xl font-black text-gray-900">{user.name}</h2>
            <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">{user.email}</p>

            <div className="flex gap-12 mt-8">
              <div className="text-center">
                <p className="text-xl font-black text-gray-900">24</p>
                <p className="text-[10px] text-gray-400 font-black uppercase">Saved</p>
              </div>
              <div className="w-px h-8 bg-gray-100" />
              <div className="text-center">
                <p className="text-xl font-black text-gray-900">12</p>
                <p className="text-[10px] text-gray-400 font-black uppercase">Comments</p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu */}
        <div className="flex-1 p-6 space-y-4">
          <div className="bg-white rounded-3xl p-2 shadow-sm border border-gray-100">
            <button
              onClick={() => navigate('/saved')}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Bookmark size={20} />
                </div>
                <span className="font-black text-gray-700">నా సేవ్ చేసిన వార్తలు</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </button>

            <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-green-50 text-green-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Settings size={20} />
                </div>
                <span className="font-black text-gray-700">ప్రొఫైల్ ఎడిట్ (Settings)</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </button>

            <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors group">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-orange-50 text-orange-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Bell size={20} />
                </div>
                <span className="font-black text-gray-700">నోటిఫికేషన్లు</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </button>
          </div>

          <div className="bg-white rounded-3xl p-2 shadow-sm border border-gray-100">
            <button
              onClick={() => {
                logoutUser();
                navigate('/');
              }}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors group text-red-600"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-red-50 rounded-xl group-hover:scale-110 transition-transform">
                  <LogOut size={20} />
                </div>
                <span className="font-black">లాగ్ అవుట్ (Logout)</span>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 text-center text-gray-400">
          <p className="text-[10px] font-brand font-bold uppercase tracking-widest">V9 Studio News • Our News For You</p>
        </div>
      </div>
    );
  };

  
export default function App() {
  useEffect(() => {
    console.log("V9 Studio News - Our News For You - Live");
  }, []);
  const { categories, settings } = useData();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(null);

  return (
    <UiProvider>
      <Router>
        <Layout onMenuToggle={() => setIsMenuOpen(true)}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/category/:categoryId" element={<CategoryPage />} />
            <Route path="/article/:articleId" element={<NewsDetailPage />} />
            <Route path="/saved" element={<SavedArticles />} />
            <Route path="/about" element={<StaticPage slug="about" title="మా గురించి (About Us)" />} />
            <Route path="/epaper" element={<EPaperPage />} />
            <Route path="/check-editors" element={<CheckEditorsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<UserLogin />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Auth Redirects */}
            <Route path="/admin/login" element={<EmployeeLogin />} />
            <Route path="/employee/login" element={<EmployeeLogin />} />
            <Route path="/employee" element={<Navigate to="/employee/login" replace />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<RequireAuth role="admin"><AdminDashboard /></RequireAuth>} />
            <Route path="/admin/news" element={<RequireAuth role="admin"><AdminNews /></RequireAuth>} />
            <Route path="/admin/news/add" element={<RequireAuth role="admin"><EmployeeAddArticle /></RequireAuth>} />
            <Route path="/admin/news/review/:id" element={<RequireAuth role="admin"><AdminArticleReview /></RequireAuth>} />
            <Route path="/admin/news/edit/:id" element={<RequireAuth role="admin"><AdminArticleEdit /></RequireAuth>} />
            <Route path="/admin/categories" element={<RequireAuth role="admin"><AdminCategories /></RequireAuth>} />
            <Route path="/admin/categories/edit/:id" element={<RequireAuth role="admin"><AdminCategoryEdit /></RequireAuth>} />
            <Route path="/admin/employees" element={<RequireAuth role="admin"><AdminEmployees /></RequireAuth>} />
            <Route path="/admin/employees/add" element={<RequireAuth role="admin"><AdminAddEmployee /></RequireAuth>} />
            <Route path="/admin/employees/edit/:id" element={<RequireAuth role="admin"><AdminEmployeeEdit /></RequireAuth>} />
            <Route path="/admin/cms" element={<RequireAuth role="admin"><AdminCMS /></RequireAuth>} />
            <Route path="/admin/epaper" element={<RequireAuth role="admin"><AdminEPaper /></RequireAuth>} />
            <Route path="/admin/ads" element={<RequireAuth role="admin"><AdminAds /></RequireAuth>} />
            <Route path="/admin/breaking-news" element={<RequireAuth role="admin"><AdminBreakingNews /></RequireAuth>} />

            {/* Employee Routes */}
            <Route path="/employee/dashboard" element={<RequireAuth role="employee"><EmployeeDashboard /></RequireAuth>} />
            <Route path="/employee/epaper" element={<RequireAuth role="employee"><RequireEmployeeAssignment categoryId="epaper"><AdminEPaper /></RequireEmployeeAssignment></RequireAuth>} />
            <Route path="/employee/add-article" element={<RequireAuth role="employee"><EmployeeAddArticle /></RequireAuth>} />
            <Route path="/employee/edit-article/:id" element={<RequireAuth role="employee"><EmployeeArticleEdit /></RequireAuth>} />
            <Route path="/employee/articles" element={<RequireAuth role="employee"><EmployeeArticles /></RequireAuth>} />
            <Route path="/employee/breaking-news" element={<RequireAuth role="employee"><AdminBreakingNews /></RequireAuth>} />
            <Route path="/employee/settings" element={<RequireAuth role="employee"><EmployeeSettings /></RequireAuth>} />

            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>

        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="fixed inset-0 bg-black/50 z-[60]"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-80 bg-white z-[70] shadow-2xl flex flex-col"
              >
                <div className="p-6 border-b flex justify-between items-center bg-gradient-to-r from-[#0A0D18] via-[#1E1B84] to-[#0A0D18] text-white">
                  <div className="flex items-center gap-3">
                    <img src="/v9_logo.png" alt="V9 Studio News" className="h-12 w-12 rounded-xl bg-white p-0.5 object-contain shadow-md" />
                    <div>
                      <p className="font-brand font-extrabold text-sm tracking-tight">V9 STUDIO NEWS</p>
                      <p className="text-[9px] font-brand font-bold uppercase tracking-widest text-v9-gold">Our News For You</p>
                      <h2 className="text-xs font-black opacity-80 mt-0.5">విభాగాలు</h2>
                    </div>
                  </div>
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                    <X />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto py-4">
                  {categories.filter(c => !c.parent_id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || a.name.localeCompare(b.name)).map((cat) => {
                    const subCategories = categories.filter(c => c.parent_id === cat.id || (cat.id === 'andhra' && c.parent_id === 'ap')).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0) || a.name.localeCompare(b.name));
                    const hasDropdown = subCategories.length > 0;
                    const dropdownItems = subCategories;
                    const DrawerIcon = getCategoryIcon(cat.id, cat.parent_id);

                    return (
                      <div key={cat.id} className="border-b last:border-0">
                        <div className="flex justify-between items-center px-6 py-4 hover:bg-slate-50 group">
                          <Link
                            to={cat.path}
                            onClick={() => setIsMenuOpen(false)}
                            className="font-black text-slate-700 group-hover:text-star-red transition-colors flex-1 flex items-center gap-3"
                          >
                            <span className="w-8 h-8 rounded-lg bg-star-blue/10 text-star-blue group-hover:bg-star-red group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                              <DrawerIcon size={16} />
                            </span>
                            <span>{cat.name}</span>
                          </Link>
                          {hasDropdown ? (
                            <button
                              onClick={(e) => { e.preventDefault(); setExpandedMobileCat(expandedMobileCat === cat.id ? null : cat.id); }}
                              className="p-1"
                            >
                              <ChevronDown size={18} className={cn("text-gray-300 transition-transform", expandedMobileCat === cat.id && "rotate-180")} />
                            </button>
                          ) : (
                            <Link to={cat.path} onClick={() => setIsMenuOpen(false)}>
                              <ChevronRight size={18} className="text-gray-300 group-hover:text-star-red" />
                            </Link>
                          )}
                        </div>
                        <AnimatePresence>
                          {hasDropdown && expandedMobileCat === cat.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden bg-slate-50"
                            >
                              {dropdownItems.map(sub => (
                                <Link
                                  key={sub.id}
                                  to={sub.path}
                                  onClick={() => setIsMenuOpen(false)}
                                  className="flex items-center gap-2.5 px-8 py-3 text-sm font-bold text-slate-600 hover:text-star-red border-b border-slate-100 last:border-0"
                                >
                                  <MapPin size={13} className="text-star-red shrink-0" />
                                  <span>{sub.name}</span>
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                  <div className="border-b last:border-0">
                    <div className="flex justify-between items-center px-6 py-4 hover:bg-slate-50 group">
                      <Link
                        to="/check-editors"
                        onClick={() => setIsMenuOpen(false)}
                        className="font-black text-slate-700 group-hover:text-star-red transition-colors flex-1 flex items-center gap-3"
                      >
                        <span className="w-8 h-8 rounded-lg bg-star-blue/10 text-star-blue group-hover:bg-star-red group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <Users size={16} />
                        </span>
                        <span>Check Editors</span>
                      </Link>
                      <ChevronRight size={18} className="text-gray-300 group-hover:text-star-red" />
                    </div>
                  </div>
                  <div className="border-b last:border-0">
                    <div className="flex justify-between items-center px-6 py-4 hover:bg-slate-50 group">
                      <Link
                        to="/contact"
                        onClick={() => setIsMenuOpen(false)}
                        className="font-black text-slate-700 group-hover:text-star-red transition-colors flex-1 flex items-center gap-3"
                      >
                        <span className="w-8 h-8 rounded-lg bg-star-red/10 text-star-red group-hover:bg-star-red group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <Phone size={16} />
                        </span>
                        <span>సంప్రదించండి</span>
                      </Link>
                      <ChevronRight size={18} className="text-gray-300 group-hover:text-star-red" />
                    </div>
                  </div>
                </div>
                <div className="p-6 border-t bg-gray-50">
                  <div className="flex justify-center gap-6 text-gray-400">
                    <a href={settings.facebook_url || DEFAULT_SETTINGS.facebook_url} target="_blank" rel="noopener noreferrer"><BRAND_ICONS.facebook className="w-5 h-5 hover:text-[#1877F2] cursor-pointer" /></a>
                    <a href={settings.twitter_url || DEFAULT_SETTINGS.twitter_url} target="_blank" rel="noopener noreferrer"><BRAND_ICONS.x className="w-5 h-5 hover:text-black cursor-pointer" /></a>
                    <a href={settings.instagram_url || DEFAULT_SETTINGS.instagram_url} target="_blank" rel="noopener noreferrer"><BRAND_ICONS.instagram className="w-5 h-5 hover:text-[#E4405F] cursor-pointer" /></a>
                    <a href={settings.youtube_url || DEFAULT_SETTINGS.youtube_url} target="_blank" rel="noopener noreferrer"><BRAND_ICONS.youtube className="w-5 h-5 hover:text-[#FF0000] cursor-pointer" /></a>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </Router>
    </UiProvider>
  );
}
