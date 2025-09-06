import { NextRequest, NextResponse } from 'next/server';

// Comprehensive translations for Indian coastal languages
const translations: Record<string, Record<string, string>> = {
  // Hindi translations
  hi: {
    'CORSAIR': 'कॉर्सेयर',
    'Dashboard': 'डैशबोर्ड',
    'Live Map': 'लाइव मैप',
    'My Reports': 'मेरी रिपोर्ट्स',
    'All Reports': 'सभी रिपोर्ट्स',
    'Social Media': 'सोशल मीडिया',
    'Analytics': 'एनालिटिक्स',
    'Logout': 'लॉगआउट',
    'Welcome': 'स्वागत',
    'Report Incident': 'घटना की रिपोर्ट करें',
    'Coastal Flooding': 'तटीय बाढ़',
    'Storm Surge': 'तूफानी लहर',
    'High Tide': 'उच्च ज्वार',
    'Beach Erosion': 'समुद्र तट क्षरण',
    'Oil Spill': 'तेल रिसाव',
    'Marine Pollution': 'समुद्री प्रदूषण',
    'Infrastructure Damage': 'बुनियादी ढांचे की क्षति',
    'Wildlife Impact': 'वन्यजीव प्रभाव',
    'Critical': 'गंभीर',
    'High': 'उच्च',
    'Medium': 'मध्यम',
    'Low': 'कम',
    'Approve': 'स्वीकृत करें',
    'Reject': 'अस्वीकार करें',
    'Status': 'स्थिति',
    'Severity': 'गंभीरता',
    'Description': 'विवरण',
    'Location': 'स्थान',
    'Date': 'तारीख',
    'Sign In': 'साइन इन',
    'Sign Up': 'साइन अप',
    'Email': 'ईमेल',
    'Password': 'पासवर्ड',
    'Name': 'नाम',
    'Language': 'भाषा',
    'Select Language': 'भाषा चुनें',
    'Getting your location...': 'आपका स्थान प्राप्त कर रहे हैं...',
    'Real-time view of coastal hazard reports in your area': 'आपके क्षेत्र में तटीय खतरे की रिपोर्ट का वास्तविक समय दृश्य',
    'Hide Reports': 'रिपोर्ट छुपाएं',
    'Show Reports': 'रिपोर्ट दिखाएं'
  },
  // Bengali translations
  bn: {
    'CORSAIR': 'কর্সেয়ার',
    'Dashboard': 'ড্যাশবোর্ড',
    'Live Map': 'লাইভ ম্যাপ',
    'My Reports': 'আমার রিপোর্ট',
    'All Reports': 'সমস্ত রিপোর্ট',
    'Social Media': 'সোশ্যাল মিডিয়া',
    'Analytics': 'অ্যানালিটিক্স',
    'Logout': 'লগআউট',
    'Welcome': 'স্বাগতম',
    'Report Incident': 'ঘটনা রিপোর্ট করুন',
    'Coastal Flooding': 'উপকূলীয় বন্যা',
    'Storm Surge': 'ঝড়ের ঢেউ',
    'High Tide': 'উচ্চ জোয়ার',
    'Beach Erosion': 'সৈকত ক্ষয়',
    'Oil Spill': 'তেল ছড়িয়ে পড়া',
    'Marine Pollution': 'সামুদ্রিক দূষণ',
    'Infrastructure Damage': 'অবকাঠামো ক্ষতি',
    'Wildlife Impact': 'বন্যপ্রাণীর প্রভাব',
    'Critical': 'গুরুতর',
    'High': 'উচ্চ',
    'Medium': 'মধ্যম',
    'Low': 'কম',
    'Approve': 'অনুমোদন',
    'Reject': 'প্রত্যাখ্যান',
    'Status': 'অবস্থা',
    'Severity': 'তীব্রতা',
    'Description': 'বিবরণ',
    'Location': 'অবস্থান',
    'Date': 'তারিখ',
    'Sign In': 'সাইন ইন',
    'Sign Up': 'সাইন আপ',
    'Email': 'ইমেইল',
    'Password': 'পাসওয়ার্ড',
    'Name': 'নাম',
    'Language': 'ভাষা',
    'Select Language': 'ভাষা নির্বাচন করুন'
  },
  // Tamil translations
  ta: {
    'CORSAIR': 'கார்சேர்',
    'Dashboard': 'டாஷ்போர்டு',
    'Live Map': 'நேரடி வரைபடம்',
    'My Reports': 'எனது அறிக்கைகள்',
    'All Reports': 'அனைத்து அறிக்கைகள்',
    'Social Media': 'சமூக ஊடகம்',
    'Analytics': 'பகுப்பாய்வு',
    'Logout': 'வெளியேறு',
    'Welcome': 'வரவேற்கிறோம்',
    'Report Incident': 'சம்பவத்தை அறிக்கையிடுங்கள்',
    'Coastal Flooding': 'கடலோர வெள்ளம்',
    'Storm Surge': 'புயல் அலை',
    'High Tide': 'உயர் அலை',
    'Beach Erosion': 'கடற்கரை அரிப்பு',
    'Oil Spill': 'எண்ணெய் கசிவு',
    'Marine Pollution': 'கடல் மாசுபாடு',
    'Infrastructure Damage': 'உள்கட்டமைப்பு சேதம்',
    'Wildlife Impact': 'வனவிலங்கு தாக்கம்',
    'Critical': 'முக்கியமான',
    'High': 'உயர்ந்த',
    'Medium': 'நடுத்தர',
    'Low': 'குறைந்த',
    'Approve': 'அங்கீகரிக்க',
    'Reject': 'நிராகரிக்க',
    'Status': 'நிலை',
    'Severity': 'தீவிரம்',
    'Description': 'விளக்கம்',
    'Location': 'இடம்',
    'Date': 'தேதி',
    'Sign In': 'உள்நுழை',
    'Sign Up': 'பதிவு செய்',
    'Email': 'மின்னஞ்சல்',
    'Password': 'கடவுச்சொல்',
    'Name': 'பெயர்',
    'Language': 'மொழி',
    'Select Language': 'மொழியைத் தேர்ந்தெடுக்கவும்'
  },
  // Telugu translations
  te: {
    'CORSAIR': 'కార్సేర్',
    'Dashboard': 'డాష్‌బోర్డ్',
    'Live Map': 'ప్రత్యక్ష మ్యాప్',
    'My Reports': 'నా నివేదికలు',
    'All Reports': 'అన్ని నివేదికలు',
    'Social Media': 'సామాజిక మాధ్యమాలు',
    'Analytics': 'విశ్లేషణలు',
    'Logout': 'లాగౌట్',
    'Welcome': 'స్వాగతం',
    'Report Incident': 'సంఘటనను నివేదించండి',
    'Coastal Flooding': 'తీర ప్రాంత వరదలు',
    'Storm Surge': 'తుఫాను అలలు',
    'High Tide': 'అధిక అలలు',
    'Beach Erosion': 'బీచ్ కోత',
    'Oil Spill': 'చమురు చలనం',
    'Marine Pollution': 'సముద్ర కాలుష్యం',
    'Infrastructure Damage': 'మౌలిక సదుపాయాల నష్టం',
    'Wildlife Impact': 'వన్యప్రాణుల ప్రభావం',
    'Critical': 'క్లిష్టమైన',
    'High': 'అధిక',
    'Medium': 'మధ్యస్థ',
    'Low': 'తక్కువ',
    'Approve': 'ఆమోదించండి',
    'Reject': 'తిరస్కరించండి',
    'Status': 'స్థితి',
    'Severity': 'తీవ్రత',
    'Description': 'వివరణ',
    'Location': 'స్థానం',
    'Date': 'తేదీ',
    'Sign In': 'సైన్ ఇన్',
    'Sign Up': 'సైన్ అప్',
    'Email': 'ఇమెయిల్',
    'Password': 'పాస్‌వర్డ్',
    'Name': 'పేరు',
    'Language': 'భాష',
    'Select Language': 'భాషను ఎంచుకోండి'
  },
  // Malayalam translations
  ml: {
    'CORSAIR': 'കോർസെയർ',
    'Dashboard': 'ഡാഷ്ബോർഡ്',
    'Live Map': 'ലൈവ് മാപ്പ്',
    'My Reports': 'എന്റെ റിപ്പോർട്ടുകൾ',
    'All Reports': 'എല്ലാ റിപ്പോർട്ടുകളും',
    'Social Media': 'സോഷ്യൽ മീഡിയ',
    'Analytics': 'അനലിറ്റിക്സ്',
    'Logout': 'ലോഗൗട്ട്',
    'Welcome': 'സ്വാഗതം',
    'Report Incident': 'സംഭവം റിപ്പോർട്ട് ചെയ്യുക',
    'Coastal Flooding': 'തീരദേശ വെള്ളപ്പൊക്കം',
    'Storm Surge': 'കൊടുങ്കാറ്റ് തിരമാല',
    'High Tide': 'ഉയർന്ന വേലിയേറ്റം',
    'Beach Erosion': 'ബീച്ച് മണ്ണൊലിപ്പ്',
    'Oil Spill': 'എണ്ണ ചോർച്ച',
    'Marine Pollution': 'സമുദ്ര മലിനീകരണം',
    'Infrastructure Damage': 'അടിസ്ഥാന സൗകര്യ നാശം',
    'Wildlife Impact': 'വന്യജീവി ആഘാതം',
    'Critical': 'നിർണായകം',
    'High': 'ഉയർന്ന',
    'Medium': 'ഇടത്തരം',
    'Low': 'കുറഞ്ഞ',
    'Approve': 'അംഗീകരിക്കുക',
    'Reject': 'നിരസിക്കുക',
    'Status': 'നില',
    'Severity': 'തീവ്രത',
    'Description': 'വിവരണം',
    'Location': 'സ്ഥാനം',
    'Date': 'തീയതി',
    'Sign In': 'സൈൻ ഇൻ',
    'Sign Up': 'സൈൻ അപ്പ്',
    'Email': 'ഇമെയിൽ',
    'Password': 'പാസ്‌വേഡ്',
    'Name': 'പേര്',
    'Language': 'ഭാഷ',
    'Select Language': 'ഭാഷ തിരഞ്ഞെടുക്കുക'
  },
  // Kannada translations
  kn: {
    'CORSAIR': 'ಕಾರ್ಸೇರ್',
    'Dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'Live Map': 'ಲೈವ್ ಮ್ಯಾಪ್',
    'My Reports': 'ನನ್ನ ವರದಿಗಳು',
    'All Reports': 'ಎಲ್ಲಾ ವರದಿಗಳು',
    'Social Media': 'ಸಾಮಾಜಿಕ ಮಾಧ್ಯಮ',
    'Analytics': 'ವಿಶ್ಲೇಷಣೆ',
    'Logout': 'ಲಾಗೌಟ್',
    'Welcome': 'ಸ್ವಾಗತ',
    'Report Incident': 'ಘಟನೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    'Coastal Flooding': 'ಕರಾವಳಿ ಪ್ರವಾಹ',
    'Storm Surge': 'ಚಂಡಮಾರುತದ ಅಲೆ',
    'High Tide': 'ಹೆಚ್ಚಿನ ಉಬ್ಬರ',
    'Beach Erosion': 'ಬೀಚ್ ಸವೆತ',
    'Oil Spill': 'ತೈಲ ಸೋರಿಕೆ',
    'Marine Pollution': 'ಸಾಗರ ಮಾಲಿನ್ಯ',
    'Infrastructure Damage': 'ಮೂಲಸೌಕರ್ಯ ಹಾನಿ',
    'Wildlife Impact': 'ವನ್ಯಜೀವಿ ಪ್ರಭಾವ',
    'Critical': 'ನಿರ್ಣಾಯಕ',
    'High': 'ಹೆಚ್ಚಿನ',
    'Medium': 'ಮಧ್ಯಮ',
    'Low': 'ಕಡಿಮೆ',
    'Approve': 'ಅನುಮೋದಿಸಿ',
    'Reject': 'ತಿರಸ್ಕರಿಸಿ',
    'Status': 'ಸ್ಥಿತಿ',
    'Severity': 'ತೀವ್ರತೆ',
    'Description': 'ವಿವರಣೆ',
    'Location': 'ಸ್ಥಳ',
    'Date': 'ದಿನಾಂಕ',
    'Sign In': 'ಸೈನ್ ಇನ್',
    'Sign Up': 'ಸೈನ್ ಅಪ್',
    'Email': 'ಇಮೇಲ್',
    'Password': 'ಪಾಸ್‌ವರ್ಡ್',
    'Name': 'ಹೆಸರು',
    'Language': 'ಭಾಷೆ',
    'Select Language': 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ'
  },
  // Gujarati translations
  gu: {
    'CORSAIR': 'કોર્સેર',
    'Dashboard': 'ડેશબોર્ડ',
    'Live Map': 'લાઇવ મેપ',
    'My Reports': 'મારા રિપોર્ટ્સ',
    'All Reports': 'બધા રિપોર્ટ્સ',
    'Social Media': 'સોશિયલ મીડિયા',
    'Analytics': 'વિશ્લેષણ',
    'Logout': 'લોગઆઉટ',
    'Welcome': 'સ્વાગત',
    'Report Incident': 'ઘટનાની જાણ કરો',
    'Coastal Flooding': 'દરિયાકાંઠાનું પૂર',
    'Storm Surge': 'તોફાનનો મોજો',
    'High Tide': 'મોટો ભરતી',
    'Beach Erosion': 'દરિયાકિનારાનું ધોવાણ',
    'Oil Spill': 'તેલનો ફેલાવો',
    'Marine Pollution': 'દરિયાઈ પ્રદૂષણ',
    'Infrastructure Damage': 'ઇન્ફ્રાસ્ટ્રક્ચર નુકસાન',
    'Wildlife Impact': 'વન્યજીવ અસર',
    'Critical': 'ગંભીર',
    'High': 'ઊંચું',
    'Medium': 'મધ્યમ',
    'Low': 'નીચું',
    'Approve': 'મંજૂર કરો',
    'Reject': 'નકારો',
    'Status': 'સ્થિતિ',
    'Severity': 'ગંભીરતા',
    'Description': 'વર્ણન',
    'Location': 'સ્થાન',
    'Date': 'તારીખ',
    'Sign In': 'સાઇન ઇન',
    'Sign Up': 'સાઇન અપ',
    'Email': 'ઇમેઇલ',
    'Password': 'પાસવર્ડ',
    'Name': 'નામ',
    'Language': 'ભાષા',
    'Select Language': 'ભાષા પસંદ કરો'
  },
  // Marathi translations
  mr: {
    'CORSAIR': 'कॉर्सेअर',
    'Dashboard': 'डॅशबोर्ड',
    'Live Map': 'लाइव्ह मॅप',
    'My Reports': 'माझे अहवाल',
    'All Reports': 'सर्व अहवाल',
    'Social Media': 'सोशल मीडिया',
    'Analytics': 'विश्लेषण',
    'Logout': 'लॉगआउट',
    'Welcome': 'स्वागत',
    'Report Incident': 'घटनेचा अहवाल द्या',
    'Coastal Flooding': 'किनारपट्टीवरील पूर',
    'Storm Surge': 'वादळी लाटा',
    'High Tide': 'भरती',
    'Beach Erosion': 'समुद्रकिनारा धूप',
    'Oil Spill': 'तेल गळती',
    'Marine Pollution': 'सागरी प्रदूषण',
    'Infrastructure Damage': 'पायाभूत सुविधांचे नुकसान',
    'Wildlife Impact': 'वन्यजीव प्रभाव',
    'Critical': 'गंभीर',
    'High': 'उच्च',
    'Medium': 'मध्यम',
    'Low': 'कमी',
    'Approve': 'मंजूर करा',
    'Reject': 'नाकारा',
    'Status': 'स्थिती',
    'Severity': 'गंभीरता',
    'Description': 'वर्णन',
    'Location': 'स्थान',
    'Date': 'दिनांक',
    'Sign In': 'साइन इन',
    'Sign Up': 'साइन अप',
    'Email': 'ईमेल',
    'Password': 'पासवर्ड',
    'Name': 'नाव',
    'Language': 'भाषा',
    'Select Language': 'भाषा निवडा'
  }
};

export async function POST(request: NextRequest) {
  try {
    const { text, targetLanguage } = await request.json();

    if (!text || !targetLanguage) {
      return NextResponse.json(
        { error: 'Text and target language are required' },
        { status: 400 }
      );
    }

    // Return original text if English
    if (targetLanguage === 'en') {
      return NextResponse.json({ translatedText: text });
    }

    // Check if we have a manual translation
    const languageTranslations = translations[targetLanguage];
    if (languageTranslations && languageTranslations[text]) {
      return NextResponse.json({ 
        translatedText: languageTranslations[text] 
      });
    }

    // For dynamic content or unsupported languages, try Google Translate API
    try {
      const { translate } = await import('google-translate-api-x');
      const result = await translate(text, { to: targetLanguage });
      
      // Handle different response formats
      let translatedText = text;
      if (typeof result === 'object' && result !== null) {
        if ('text' in result) {
          translatedText = result.text as string;
        } else if (Array.isArray(result) && result.length > 0 && 'text' in result[0]) {
          translatedText = result[0].text as string;
        }
      }
      
      return NextResponse.json({ 
        translatedText: translatedText 
      });
    } catch (translateError) {
      console.error('Google Translate error:', translateError);
      
      // Fallback: return original text
      return NextResponse.json({ 
        translatedText: text 
      });
    }

  } catch (error) {
    console.error('Translation API error:', error);
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    );
  }
}
