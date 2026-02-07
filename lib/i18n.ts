// Aegis Sentinel - Complete Internationalization System
// Comprehensive pre-built dictionaries + Google Translate live fallback with caching

// ---------------------------------------------------------------------------
// 1. COMPLETE STATIC DICTIONARIES (every UI string the app displays)
// ---------------------------------------------------------------------------

const DICT: Record<string, Record<string, string>> = {
  // ──────────────────────────────────── HINDI ────────────────────────────────────
  hi: {
    // Header / Global
    'Aegis Sentinel': 'एजिस प्रहरी',
    'DISASTER MISSION CONTROL': 'आपदा मिशन नियंत्रण',
    'MISSION ACTIVE': 'मिशन सक्रिय',
    'STANDBY': 'स्टैंडबाय',
    'RESET': 'रीसेट',
    'REPORT': 'रिपोर्ट',
    // Tabs
    'Overview': 'अवलोकन',
    'Analytics': 'विश्लेषण',
    'Forecast': 'पूर्वानुमान',
    'Threat Map': 'खतरा मानचित्र',
    'Cascade': 'शृंखला प्रभाव',
    'Reviews': 'समीक्षा',
    'Aegis-1': 'एजिस-1',
    // Weather tiles
    'Temperature': 'तापमान',
    'Feels Like': 'महसूस होता है',
    'Pressure': 'दबाव',
    'Humidity': 'आर्द्रता',
    'Wind Speed': 'हवा की गति',
    'Visibility': 'दृश्यता',
    'Clouds': 'बादल',
    'Air Quality': 'वायु गुणवत्ता',
    'UV Index': 'यूवी सूचकांक',
    'Sunrise': 'सूर्योदय',
    'Sunset': 'सूर्यास्त',
    'Local Time': 'स्थानीय समय',
    'Weather Telemetry': 'मौसम टेलीमेट्री',
    // Risk types
    'Flood': 'बाढ़',
    'Heatwave': 'लू',
    'Cyclone': 'चक्रवात',
    'Drought': 'सूखा',
    'Landslide': 'भूस्खलन',
    'Wildfire': 'जंगल की आग',
    'Avalanche': 'हिमस्खलन',
    'Seismic': 'भूकंपीय',
    'Tsunami': 'सुनामी',
    'Volcano': 'ज्वालामुखी',
    'Satellite Risk Scan': 'उपग्रह जोखिम स्कैन',
    // Status
    'LIVE DATA': 'लाइव डेटा',
    'DEMO DATA': 'डेमो डेटा',
    'FALLBACK DATA': 'फ़ॉलबैक डेटा',
    'Syncing satellite telemetry...': 'उपग्रह टेलीमेट्री सिंक हो रही है...',
    // Reviews
    'Take Snapshot': 'स्नैपशॉट लें',
    'Accurate': 'सटीक',
    'Inaccurate': 'गलत',
    'Trust Score': 'विश्वास स्कोर',
    'Prediction Review': 'पूर्वानुमान समीक्षा',
    'Review History': 'समीक्षा इतिहास',
    // Cascade
    'Cascade Chain Analysis': 'शृंखला विश्लेषण',
    // Casualty
    'Casualty Projections': 'हताहत अनुमान',
    'Without Precautions': 'सावधानी के बिना',
    'With Precautions': 'सावधानी के साथ',
    // Chat
    'Ask Aegis-1 anything...': 'एजिस-1 से कुछ भी पूछें...',
    'Send': 'भेजें',
    // Map
    'Threat Map Display': 'खतरा मानचित्र प्रदर्शन',
    // General
    'Loading...': 'लोड हो रहा है...',
    'Error': 'त्रुटि',
    'Close': 'बंद करें',
    'Save': 'सहेजें',
    'Cancel': 'रद्द करें',
    'Confirm': 'पुष्टि करें',
    'Search': 'खोज',
    'Settings': 'सेटिंग्स',
    // Onboarding
    'Data Privacy Protocol': 'डेटा गोपनीयता प्रोटोकॉल',
    'ACCEPT & INITIALIZE': 'स्वीकार करें और आरंभ करें',
    'Telemetry Calibration': 'टेलीमेट्री कैलिब्रेशन',
    'LOCK LOCATION & PROCEED': 'स्थान लॉक करें और आगे बढ़ें',
    'Use GPS for Device Location': 'GPS से स्थान प्राप्त करें',
  },

  // ──────────────────────────────────── BENGALI ──────────────────────────────────
  bn: {
    'Aegis Sentinel': 'এজিস সেন্টিনেল',
    'DISASTER MISSION CONTROL': 'দুর্যোগ মিশন নিয়ন্ত্রণ',
    'MISSION ACTIVE': 'মিশন সক্রিয়',
    'STANDBY': 'অপেক্ষায়',
    'Overview': 'সংক্ষিপ্ত বিবরণ',
    'Analytics': 'বিশ্লেষণ',
    'Forecast': 'পূর্বাভাস',
    'Threat Map': 'হুমকি মানচিত্র',
    'Cascade': 'শৃঙ্খল প্রভাব',
    'Reviews': 'পর্যালোচনা',
    'Aegis-1': 'এজিস-1',
    'Temperature': 'তাপমাত্রা',
    'Feels Like': 'অনুভূত হয়',
    'Pressure': 'চাপ',
    'Humidity': 'আর্দ্রতা',
    'Wind Speed': 'বায়ু গতি',
    'Visibility': 'দৃশ্যমানতা',
    'Clouds': 'মেঘ',
    'Air Quality': 'বায়ু মান',
    'UV Index': 'ইউভি সূচক',
    'Sunrise': 'সূর্যোদয়',
    'Sunset': 'সূর্যাস্ত',
    'Local Time': 'স্থানীয় সময়',
    'Weather Telemetry': 'আবহাওয়া টেলিমেট্রি',
    'Flood': 'বন্যা',
    'Heatwave': 'তাপপ্রবাহ',
    'Cyclone': 'ঘূর্ণিঝড়',
    'Drought': 'খরা',
    'Landslide': 'ভূমিধস',
    'Wildfire': 'দাবানল',
    'Avalanche': 'তুষারধস',
    'Seismic': 'ভূমিকম্প',
    'Tsunami': 'সুনামি',
    'Volcano': 'আগ্নেয়গিরি',
    'LIVE DATA': 'লাইভ ডেটা',
    'DEMO DATA': 'ডেমো ডেটা',
    'Syncing satellite telemetry...': 'স্যাটেলাইট টেলিমেট্রি সিঙ্ক হচ্ছে...',
    'Take Snapshot': 'স্ন্যাপশট নিন',
    'Accurate': 'সঠিক',
    'Inaccurate': 'ভুল',
    'Satellite Risk Scan': 'স্যাটেলাইট ঝুঁকি স্ক্যান',
    'Cascade Chain Analysis': 'শৃঙ্খল বিশ্লেষণ',
    'Ask Aegis-1 anything...': 'এজিস-1 কে যেকোনো কিছু জিজ্ঞাসা করুন...',
    'LOCK LOCATION & PROCEED': 'অবস্থান লক করুন এবং এগিয়ে যান',
  },

  // ──────────────────────────────────── TELUGU ──────────────────────────────────
  te: {
    'Aegis Sentinel': 'ఏజిస్ సెంటినెల్',
    'Overview': 'అవలోకనం',
    'Analytics': 'విశ్లేషణ',
    'Forecast': 'అంచనా',
    'Threat Map': 'ముప్పు మ్యాప్',
    'Cascade': 'క్యాస్కేడ్',
    'Reviews': 'సమీక్షలు',
    'Temperature': 'ఉష్ణోగ్రత',
    'Feels Like': 'అనిపిస్తుంది',
    'Pressure': 'ఒత్తిడి',
    'Humidity': 'తేమ',
    'Wind Speed': 'గాలి వేగం',
    'Visibility': 'దృశ్యమానత',
    'Clouds': 'మేఘాలు',
    'Air Quality': 'గాలి నాణ్యత',
    'UV Index': 'UV సూచిక',
    'Sunrise': 'సూర్యోదయం',
    'Sunset': 'సూర్యాస్తమయం',
    'Local Time': 'స్థానిక సమయం',
    'Flood': 'వరద',
    'Heatwave': 'వేడి తరంగం',
    'Cyclone': 'తుఫాను',
    'Drought': 'కరువు',
    'Landslide': 'భూపాతం',
    'Wildfire': 'అడవి మంట',
    'Avalanche': 'హిమపాతం',
    'Seismic': 'భూకంపం',
    'Tsunami': 'సునామి',
    'Volcano': 'అగ్నిపర్వతం',
    'LIVE DATA': 'లైవ్ డేటా',
    'Syncing satellite telemetry...': 'శాటిలైట్ టెలిమెట్రీ సింక్ అవుతోంది...',
    'Take Snapshot': 'స్నాప్‌షాట్ తీయండి',
    'Accurate': 'ఖచ్చితమైన',
    'Inaccurate': 'తప్పు',
    'Satellite Risk Scan': 'శాటిలైట్ ప్రమాద స్కాన్',
    'LOCK LOCATION & PROCEED': 'స్థానం లాక్ చేసి కొనసాగించండి',
  },

  // ──────────────────────────────────── TAMIL ────────────────────────────────────
  ta: {
    'Aegis Sentinel': 'ஏஜிஸ் செண்டினல்',
    'Overview': 'கண்ணோட்டம்',
    'Analytics': 'பகுப்பாய்வு',
    'Forecast': 'முன்னறிவிப்பு',
    'Threat Map': 'அச்சுறுத்தல் வரைபடம்',
    'Cascade': 'அடுக்கு விளைவு',
    'Reviews': 'மதிப்புரைகள்',
    'Temperature': 'வெப்பநிலை',
    'Feels Like': 'உணர்வது போல்',
    'Pressure': 'அழுத்தம்',
    'Humidity': 'ஈரப்பதம்',
    'Wind Speed': 'காற்றின் வேகம்',
    'Visibility': 'தெரிவுநிலை',
    'Clouds': 'மேகங்கள்',
    'Air Quality': 'காற்று தரம்',
    'UV Index': 'UV குறியீடு',
    'Sunrise': 'சூரிய உதயம்',
    'Sunset': 'சூரிய அஸ்தமனம்',
    'Local Time': 'உள்ளூர் நேரம்',
    'Flood': 'வெள்ளம்',
    'Heatwave': 'வெப்ப அலை',
    'Cyclone': 'புயல்',
    'Drought': 'வறட்சி',
    'Landslide': 'நிலச்சரிவு',
    'Wildfire': 'காட்டுத்தீ',
    'Avalanche': 'பனிச்சரிவு',
    'Seismic': 'நிலநடுக்கம்',
    'Tsunami': 'சுனாமி',
    'Volcano': 'எரிமலை',
    'LIVE DATA': 'நேரடி தரவு',
    'Syncing satellite telemetry...': 'செயற்கைக்கோள் தொலைமானி ஒத்திசைக்கப்படுகிறது...',
    'Satellite Risk Scan': 'செயற்கைக்கோள் ஆபத்து ஸ்கேன்',
    'LOCK LOCATION & PROCEED': 'இடத்தைப் பூட்டி தொடரவும்',
  },

  // ──────────────────────────────────── MARATHI ──────────────────────────────────
  mr: {
    'Aegis Sentinel': 'एजिस सेंटिनल',
    'Overview': 'आढावा',
    'Analytics': 'विश्लेषण',
    'Forecast': 'अंदाज',
    'Threat Map': 'धोक्याचा नकाशा',
    'Cascade': 'साखळी परिणाम',
    'Reviews': 'पुनरावलोकन',
    'Temperature': 'तापमान',
    'Feels Like': 'असे वाटते',
    'Pressure': 'दाब',
    'Humidity': 'आर्द्रता',
    'Wind Speed': 'वाऱ्याचा वेग',
    'Visibility': 'दृश्यमानता',
    'Clouds': 'ढग',
    'Air Quality': 'हवा गुणवत्ता',
    'UV Index': 'UV निर्देशांक',
    'Sunrise': 'सूर्योदय',
    'Sunset': 'सूर्यास्त',
    'Local Time': 'स्थानिक वेळ',
    'Flood': 'पूर',
    'Heatwave': 'उष्णतेची लाट',
    'Cyclone': 'चक्रीवादळ',
    'Drought': 'दुष्काळ',
    'Landslide': 'भूस्खलन',
    'Wildfire': 'वणवा',
    'Avalanche': 'हिमस्खलन',
    'Seismic': 'भूकंप',
    'Tsunami': 'त्सुनामी',
    'Volcano': 'ज्वालामुखी',
    'LIVE DATA': 'थेट डेटा',
    'Syncing satellite telemetry...': 'उपग्रह टेलिमेट्री समक्रमित होत आहे...',
    'Satellite Risk Scan': 'उपग्रह धोका स्कॅन',
  },

  // ──────────────────────────────────── GUJARATI ─────────────────────────────────
  gu: {
    'Aegis Sentinel': 'એજિસ સેન્ટિનલ',
    'Overview': 'ઝાંખી',
    'Analytics': 'વિશ્લેષણ',
    'Forecast': 'આગાહી',
    'Threat Map': 'જોખમ નકશો',
    'Temperature': 'તાપમાન',
    'Feels Like': 'અનુભવાય છે',
    'Pressure': 'દબાણ',
    'Humidity': 'ભેજ',
    'Wind Speed': 'પવનની ગતિ',
    'Visibility': 'દૃશ્યતા',
    'Clouds': 'વાદળો',
    'Flood': 'પૂર',
    'Heatwave': 'ગરમીનું મોજું',
    'Cyclone': 'ચક્રવાત',
    'Drought': 'દુષ્કાળ',
    'Landslide': 'ભૂસ્ખલન',
    'Wildfire': 'જંગલની આગ',
    'Seismic': 'ભૂકંપ',
    'Tsunami': 'સુનામી',
    'LIVE DATA': 'લાઇવ ડેટા',
    'Syncing satellite telemetry...': 'સેટેલાઇટ ટેલિમેટ્રી સિંક થઈ રહી છે...',
    'Satellite Risk Scan': 'સેટેલાઇટ જોખમ સ્કેન',
  },

  // ──────────────────────────────────── KANNADA ──────────────────────────────────
  kn: {
    'Overview': 'ಅವಲೋಕನ',
    'Temperature': 'ತಾಪಮಾನ',
    'Humidity': 'ಆರ್ದ್ರತೆ',
    'Wind Speed': 'ಗಾಳಿಯ ವೇಗ',
    'Flood': 'ಪ್ರವಾಹ',
    'Cyclone': 'ಚಂಡಮಾರುತ',
    'Seismic': 'ಭೂಕಂಪ',
    'LIVE DATA': 'ಲೈವ್ ಡೇಟಾ',
    'Feels Like': 'ಅನುಭವಿಸುತ್ತಿದೆ',
    'Pressure': 'ಒತ್ತಡ',
    'Visibility': 'ಗೋಚರತೆ',
    'Clouds': 'ಮೋಡಗಳು',
    'Sunrise': 'ಸೂರ್ಯೋದಯ',
    'Sunset': 'ಸೂರ್ಯಾಸ್ತ',
    'Local Time': 'ಸ್ಥಳೀಯ ಸಮಯ',
    'Satellite Risk Scan': 'ಉಪಗ್ರಹ ಅಪಾಯ ಸ್ಕ್ಯಾನ್',
  },

  // ──────────────────────────────────── MALAYALAM ────────────────────────────────
  ml: {
    'Overview': 'അവലോകനം',
    'Temperature': 'താപനില',
    'Humidity': 'ഈർപ്പം',
    'Wind Speed': 'കാറ്റിന്റെ വേഗത',
    'Flood': 'വെള്ളപ്പൊക്കം',
    'Cyclone': 'ചുഴലിക്കാറ്റ്',
    'Seismic': 'ഭ���കമ്പം',
    'LIVE DATA': 'തത്സമയ ഡാറ്റ',
    'Feels Like': 'അനുഭവപ്പെടുന്നത്',
    'Pressure': 'മർദ്ദം',
    'Visibility': 'ദൃശ്യത',
    'Clouds': 'മേഘങ്ങൾ',
    'Sunrise': 'സൂര്യോദയം',
    'Sunset': 'സൂര്യാസ്തമയം',
    'Local Time': 'പ്രാദേശിക സമയം',
    'Satellite Risk Scan': 'ഉപഗ്രഹ അപകട സ്കാൻ',
  },

  // ──────────────────────────────────── ODIA ─────────────────────────────────────
  or: {
    'Temperature': 'ତାପମାତ୍ରା',
    'Humidity': 'ଆର୍ଦ୍ରତା',
    'Wind Speed': 'ପବନ ଗତି',
    'Flood': 'ବନ୍ୟା',
    'Cyclone': 'ବାତ୍ୟା',
    'Seismic': 'ଭୂକମ୍ପ',
    'Feels Like': 'ଅନୁଭବ ହେଉଛି',
    'Pressure': 'ଚାପ',
    'LIVE DATA': 'ଲାଇଭ ଡାଟା',
  },

  // ──────────────────────────────────── PUNJABI ──────────────────────────────────
  pa: {
    'Temperature': 'ਤਾਪਮਾਨ',
    'Humidity': 'ਨਮੀ',
    'Wind Speed': 'ਹਵਾ ਦੀ ਗਤੀ',
    'Flood': 'ਹੜ੍ਹ',
    'Cyclone': 'ਤੂਫਾਨ',
    'Seismic': 'ਭੂਚਾਲ',
    'Feels Like': 'ਮਹਿਸੂਸ ਹੋ ਰਿਹਾ',
    'Pressure': 'ਦਬਾਅ',
    'LIVE DATA': 'ਲਾਈਵ ਡਾਟਾ',
  },

  // ──────────────────────────────────── URDU ─────────────────────────────────────
  ur: {
    'Temperature': 'درجہ حرارت',
    'Humidity': 'نمی',
    'Wind Speed': 'ہوا کی رفتار',
    'Flood': 'سیلاب',
    'Cyclone': 'طوفان',
    'Seismic': 'زلزلہ',
    'Feels Like': 'محسوس ہوتا ہے',
    'Pressure': 'دباؤ',
    'LIVE DATA': 'لائیو ڈیٹا',
    'Overview': 'جائزہ',
    'Forecast': 'پیشن گوئی',
  },

  // ──────────────────────────────────── SPANISH ──────────────────────────────────
  es: {
    'Aegis Sentinel': 'Aegis Centinela',
    'DISASTER MISSION CONTROL': 'CONTROL DE MISIONES DE DESASTRE',
    'Overview': 'Resumen',
    'Analytics': 'Analisis',
    'Forecast': 'Pronostico',
    'Threat Map': 'Mapa de amenazas',
    'Cascade': 'Cascada',
    'Reviews': 'Evaluaciones',
    'Temperature': 'Temperatura',
    'Feels Like': 'Sensacion',
    'Pressure': 'Presion',
    'Humidity': 'Humedad',
    'Wind Speed': 'Velocidad del viento',
    'Visibility': 'Visibilidad',
    'Clouds': 'Nubes',
    'Air Quality': 'Calidad del aire',
    'UV Index': 'Indice UV',
    'Sunrise': 'Amanecer',
    'Sunset': 'Atardecer',
    'Local Time': 'Hora local',
    'Flood': 'Inundacion',
    'Heatwave': 'Ola de calor',
    'Cyclone': 'Ciclon',
    'Drought': 'Sequia',
    'Landslide': 'Deslizamiento',
    'Wildfire': 'Incendio forestal',
    'Avalanche': 'Avalancha',
    'Seismic': 'Sismico',
    'Tsunami': 'Tsunami',
    'Volcano': 'Volcan',
    'LIVE DATA': 'DATOS EN VIVO',
    'Syncing satellite telemetry...': 'Sincronizando telemetria satelital...',
    'Take Snapshot': 'Tomar captura',
    'Accurate': 'Preciso',
    'Inaccurate': 'Impreciso',
    'Satellite Risk Scan': 'Escaneo de riesgo satelital',
    'LOCK LOCATION & PROCEED': 'BLOQUEAR UBICACION Y CONTINUAR',
  },

  // ──────────────────────────────────── FRENCH ──────────────────────────────────
  fr: {
    'Overview': 'Apercu',
    'Analytics': 'Analytique',
    'Forecast': 'Previsions',
    'Threat Map': 'Carte des menaces',
    'Cascade': 'Cascade',
    'Reviews': 'Evaluations',
    'Temperature': 'Temperature',
    'Feels Like': 'Ressenti',
    'Pressure': 'Pression',
    'Humidity': 'Humidite',
    'Wind Speed': 'Vitesse du vent',
    'Visibility': 'Visibilite',
    'Clouds': 'Nuages',
    'Air Quality': 'Qualite de l\'air',
    'UV Index': 'Indice UV',
    'Sunrise': 'Lever du soleil',
    'Sunset': 'Coucher du soleil',
    'Local Time': 'Heure locale',
    'Flood': 'Inondation',
    'Heatwave': 'Canicule',
    'Cyclone': 'Cyclone',
    'Drought': 'Secheresse',
    'Landslide': 'Glissement de terrain',
    'Wildfire': 'Feu de foret',
    'Seismic': 'Seismique',
    'Tsunami': 'Tsunami',
    'Volcano': 'Volcan',
    'LIVE DATA': 'DONNEES EN DIRECT',
    'Syncing satellite telemetry...': 'Synchronisation de la telemetrie satellite...',
    'Satellite Risk Scan': 'Analyse des risques par satellite',
  },

  // ──────────────────────────────────── JAPANESE ─────────────────────────────────
  ja: {
    'Overview': '概要',
    'Analytics': '分析',
    'Forecast': '予報',
    'Threat Map': '脅威マップ',
    'Cascade': '連鎖',
    'Reviews': 'レビュー',
    'Temperature': '温度',
    'Feels Like': '体感温度',
    'Pressure': '気圧',
    'Humidity': '湿度',
    'Wind Speed': '風速',
    'Visibility': '視程',
    'Clouds': '雲量',
    'Air Quality': '大気質',
    'UV Index': 'UV指数',
    'Sunrise': '日の出',
    'Sunset': '日没',
    'Local Time': '現地時間',
    'Flood': '洪水',
    'Heatwave': '熱波',
    'Cyclone': '台風',
    'Drought': '干ばつ',
    'Landslide': '地滑り',
    'Wildfire': '山火事',
    'Seismic': '地震',
    'Tsunami': '津波',
    'Volcano': '火山',
    'LIVE DATA': 'ライブデータ',
    'Syncing satellite telemetry...': '衛星テレメトリを同期中...',
    'Satellite Risk Scan': '衛星リスクスキャン',
  },

  // ──────────────────────────────────── CHINESE ──────────────────────────────────
  zh: {
    'Overview': '概览',
    'Analytics': '分析',
    'Forecast': '预报',
    'Threat Map': '威胁地图',
    'Temperature': '温度',
    'Feels Like': '体感温度',
    'Pressure': '气压',
    'Humidity': '湿度',
    'Wind Speed': '风速',
    'Visibility': '能见度',
    'Clouds': '云量',
    'Air Quality': '空气质量',
    'UV Index': '紫外线指数',
    'Sunrise': '日出',
    'Sunset': '日落',
    'Local Time': '当地时间',
    'Flood': '洪水',
    'Heatwave': '热浪',
    'Cyclone': '台风',
    'Seismic': '地震',
    'Tsunami': '海啸',
    'Volcano': '火山',
    'LIVE DATA': '实时数据',
    'Syncing satellite telemetry...': '正在同步卫星遥测数据...',
    'Satellite Risk Scan': '卫星风险扫描',
  },

  // ──────────────────────────────────── ARABIC ──────────────────────────────────
  ar: {
    'Overview': 'نظرة عامة',
    'Temperature': 'درجة الحرارة',
    'Feels Like': 'يشعر مثل',
    'Humidity': 'الرطوبة',
    'Wind Speed': 'سرعة الرياح',
    'Pressure': 'الضغط',
    'Visibility': 'الرؤية',
    'Clouds': 'الغيوم',
    'Flood': 'فيضان',
    'Cyclone': 'إعصار',
    'Seismic': 'زلزالي',
    'LIVE DATA': 'بيانات حية',
    'Sunrise': 'شروق الشمس',
    'Sunset': 'غروب الشمس',
    'Local Time': 'التوقيت المحلي',
    'Satellite Risk Scan': 'مسح المخاطر بالأقمار الصناعية',
  },

  // ──────────────────────────────────── KOREAN ──────────────────────────────────
  ko: {
    'Overview': '개요',
    'Temperature': '온도',
    'Feels Like': '체감온도',
    'Humidity': '습도',
    'Wind Speed': '풍속',
    'Pressure': '기압',
    'Visibility': '가시거리',
    'Clouds': '구름',
    'Flood': '홍수',
    'Cyclone': '태풍',
    'Seismic': '지진',
    'Tsunami': '쓰나미',
    'LIVE DATA': '실시간 데이터',
    'Sunrise': '일출',
    'Sunset': '일몰',
    'Local Time': '현지 시간',
    'Satellite Risk Scan': '위성 위험 스캔',
  },
}

// ---------------------------------------------------------------------------
// 2. GOOGLE TRANSLATE LIVE CACHE  (persisted in localStorage)
// ---------------------------------------------------------------------------

const memCache = new Map<string, string>()

function getCacheKey(lang: string, text: string) {
  return `${lang}::${text}`
}

function readLSCache(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    const store = JSON.parse(localStorage.getItem('aegis_i18n_cache') || '{}')
    return store[key] ?? null
  } catch { return null }
}

function writeLSCache(key: string, value: string) {
  if (typeof window === 'undefined') return
  try {
    const store = JSON.parse(localStorage.getItem('aegis_i18n_cache') || '{}')
    store[key] = value
    // Keep cache bounded to 2000 entries
    const keys = Object.keys(store)
    if (keys.length > 2000) {
      for (let i = 0; i < 200; i++) delete store[keys[i]]
    }
    localStorage.setItem('aegis_i18n_cache', JSON.stringify(store))
  } catch { /* quota errors etc. */ }
}

// ---------------------------------------------------------------------------
// 3. SYNCHRONOUS t() -- instant lookup, returns English if not found
// ---------------------------------------------------------------------------

export function t(text: string, langCode: string): string {
  if (!text || langCode === 'en') return text

  // 1) Static dictionary
  const staticVal = DICT[langCode]?.[text]
  if (staticVal) return staticVal

  // 2) In-memory cache (from previous Google Translate calls)
  const ck = getCacheKey(langCode, text)
  const memVal = memCache.get(ck)
  if (memVal) return memVal

  // 3) localStorage cache
  const lsVal = readLSCache(ck)
  if (lsVal) {
    memCache.set(ck, lsVal)
    return lsVal
  }

  // 4) Fire-and-forget async fetch so NEXT render will have the translation
  fetchAndCache(text, langCode)

  // 5) Return English for now
  return text
}

// ---------------------------------------------------------------------------
// 4. ASYNC FETCH + CACHE (fire-and-forget from t(), or await from useT)
// ---------------------------------------------------------------------------

// Track in-flight requests to avoid duplicate fetches
const inFlight = new Set<string>()

// Batch queue for efficient server-side translation
let batchQueue: { text: string; langCode: string; resolve: (v: string) => void }[] = []
let batchTimer: ReturnType<typeof setTimeout> | null = null

function flushBatch() {
  if (batchQueue.length === 0) return
  const items = [...batchQueue]
  batchQueue = []
  batchTimer = null

  // Group by langCode
  const groups = new Map<string, typeof items>()
  for (const item of items) {
    const group = groups.get(item.langCode) || []
    group.push(item)
    groups.set(item.langCode, group)
  }

  for (const [langCode, groupItems] of groups) {
    const texts = groupItems.map((i) => i.text)
    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts, targetLang: langCode }),
      signal: AbortSignal.timeout(8000),
    })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (data?.translations) {
          for (const item of groupItems) {
            const translated = data.translations[item.text] || item.text
            const ck = getCacheKey(langCode, item.text)
            memCache.set(ck, translated)
            writeLSCache(ck, translated)
            item.resolve(translated)
          }
        } else {
          for (const item of groupItems) item.resolve(item.text)
        }
      })
      .catch(() => {
        for (const item of groupItems) item.resolve(item.text)
      })
  }
}

async function fetchAndCache(text: string, langCode: string): Promise<string> {
  const ck = getCacheKey(langCode, text)
  if (inFlight.has(ck)) return text

  inFlight.add(ck)
  return new Promise<string>((resolve) => {
    batchQueue.push({ text, langCode, resolve: (v) => { inFlight.delete(ck); resolve(v) } })
    if (!batchTimer) {
      batchTimer = setTimeout(flushBatch, 100) // Batch within 100ms
    }
  })
}

// ---------------------------------------------------------------------------
// 5. React hook -- triggers re-render when async translations arrive
// ---------------------------------------------------------------------------

import { useState as _useState, useEffect as _useEffect, useCallback as _useCallback } from 'react'

/**
 * useT(langCode) -- returns a translate function that:
 *   - instantly returns static dict values
 *   - returns cached Google Translate values
 *   - fires async fetch for missing translations and re-renders when they arrive
 */
export function useT(langCode: string) {
  const [, setTick] = _useState(0)

  // Batch of keys we need to translate asynchronously
  const pending = new Set<string>()

  const translate = _useCallback((text: string): string => {
    if (!text || langCode === 'en') return text

    // Static dict
    const staticVal = DICT[langCode]?.[text]
    if (staticVal) return staticVal

    // Caches
    const ck = getCacheKey(langCode, text)
    const memVal = memCache.get(ck)
    if (memVal) return memVal
    const lsVal = readLSCache(ck)
    if (lsVal) { memCache.set(ck, lsVal); return lsVal }

    // Mark for async fetch
    pending.add(text)

    return text
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [langCode])

  // After render, fire async fetches for any missing translations
  _useEffect(() => {
    if (langCode === 'en' || pending.size === 0) return
    let cancelled = false

    const texts = Array.from(pending)
    Promise.all(texts.map((txt) => fetchAndCache(txt, langCode)))
      .then(() => {
        if (!cancelled) setTick((n) => n + 1) // re-render with new translations
      })

    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [langCode, pending.size])

  return translate
}

// ---------------------------------------------------------------------------
// 6. UTILITY: language name from code
// ---------------------------------------------------------------------------

export function getLanguageName(code: string): string {
  const names: Record<string, string> = {
    en: 'English', hi: 'Hindi', bn: 'Bengali', te: 'Telugu',
    ta: 'Tamil', mr: 'Marathi', gu: 'Gujarati', kn: 'Kannada',
    ml: 'Malayalam', or: 'Odia', pa: 'Punjabi', ur: 'Urdu',
    as: 'Assamese', ne: 'Nepali', sd: 'Sindhi',
    es: 'Spanish', fr: 'French', de: 'German', zh: 'Chinese',
    ja: 'Japanese', ko: 'Korean', ru: 'Russian', ar: 'Arabic',
    pt: 'Portuguese', it: 'Italian', nl: 'Dutch', tr: 'Turkish',
    th: 'Thai', vi: 'Vietnamese', id: 'Indonesian', ms: 'Malay',
    sw: 'Swahili', fa: 'Persian',
  }
  return names[code] || code.toUpperCase()
}

// ---------------------------------------------------------------------------
// 7. ASYNC: Detect language of arbitrary text
// ---------------------------------------------------------------------------

export async function detectLanguage(text: string): Promise<string> {
  if (!text || text.length < 3) return 'en'
  // Simple heuristic: check if text contains non-ASCII characters
  const hasNonAscii = /[^\x00-\x7F]/.test(text)
  if (!hasNonAscii) return 'en'
  // For non-English text, try to detect via translation API
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: [text.slice(0, 100)], targetLang: 'en' }),
      signal: AbortSignal.timeout(5000),
    })
    if (res.ok) return 'auto'
  } catch { /* ignore */ }
  return 'en'
}
