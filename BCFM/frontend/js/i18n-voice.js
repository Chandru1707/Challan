/* =====================================================================
   Multi-Language (English, Tamil, Hindi) UI & AI Voice Speaker Assistant
   - Smart voice scoring prefers natural / neural / Google / Online AI voices.
   - Automatic cloud TTS audio fallback when a device lacks Tamil/Hindi OS voices,
     so English, Tamil (தமிழ்), and Hindi (हिन्दी) all speak clearly everywhere.
   ===================================================================== */

const LANG_CONFIG = {
  en: { label: "English", short: "EN", locale: "en-IN", altPrefix: "en", ttsCode: "en-IN" },
  ta: { label: "தமிழ்", short: "தமிழ்", locale: "ta-IN", altPrefix: "ta", ttsCode: "ta" },
  hi: { label: "हिन्दी", short: "हिन्दी", locale: "hi-IN", altPrefix: "hi", ttsCode: "hi" },
};

const UI_TEXT = {
  en: {
    brandTitle: "Bank Challan Filling Machine",
    navKiosk: "Challan Machine",
    navAccounts: "Accounts",
    navRecords: "Challan Records",
    navSystem: "System Status",
    voiceOn: "Voice ON",
    voiceOff: "Voice OFF",
    speakBtn: "Listen",
    step1Short: "Scan Passbook",
    step2Short: "Account Found",
    step3Short: "Fetch Details",
    step4Short: "Select Type",
    step5Short: "Enter Amount",
    step6Short: "Generated",
    step7Short: "Print & Submit",
    s1Title: "Place Your Passbook Near the Barcode Scanner",
    s1Desc: "Hold your passbook barcode in front of the scanner slot or enter your account number below.",
    s1Ready: "READY TO SCAN",
    s1Listening: "USB Barcode Scanner Listening · Press Enter after scan",
    s1Placeholder: "Enter Barcode (e.g. BC1234567890) or Account No",
    s1ScanBtn: "Scan",
    s2Title: "Barcode Scanner Read Successfully",
    s2Desc: "Account information captured from your passbook barcode.",
    s2Found: "Account Found",
    s2Continue: "Continue →",
    s3Title: "Fetching Account Details...",
    s3Desc: "Raspberry Pi 4 controller is retrieving your verified record from the database.",
    s3Pill: "Fetching Account Details...",
    s3Proceed: "Proceed to Transaction →",
    s4Title: "Select Transaction",
    s4Desc: "Choose whether you would like to deposit cash or withdraw cash from this account.",
    s4Deposit: "Deposit",
    s4DepositDesc: "Add cash into account",
    s4Withdraw: "Withdrawal",
    s4WithdrawDesc: "Withdraw cash from account",
    s4Back: "← Scan Another Passbook",
    availBalance: "Available Balance",
    balanceLbl: "Balance",
    s5DepTitle: "Enter Cash Denomination",
    s5DepDesc: "Enter the number of notes for each denomination to auto-calculate the total deposit.",
    s5ClearAll: "Clear All",
    s5NoteCol: "Note (₹)",
    s5CountCol: "Count",
    s5SubCol: "Subtotal (₹)",
    s5TotalLabel: "Total Deposit Amount",
    s5TotalNotes: "Total Notes",
    s5OkDeposit: "OK · Generate Challan",
    s5WTitle: "Enter Amount (₹)",
    s5ChangeType: "← Change Type",
    s5Cancel: "Cancel",
    s6Title: "Challan Generated Successfully!",
    s6Desc: "Saved to database and queued for the thermal printer.",
    s6PrintBtn: "Print Challan →",
    s7Title: "Completed Challan Ready for Submission",
    s7Desc: "Collect the printed thermal challan below and submit it at the bank counter.",
    s7SubmitTitle: "Submit Challan to Bank",
    s7SubmitDesc: "Print your receipt and hand it to the bank teller counter to complete the transaction.",
    s7SubmittedTitle: "Challan Submitted to Bank!",
    s7PrintReceipt: "🖨 Print Challan Receipt",
    s7ConfirmSubmit: "✓ Confirm Submitted to Bank",
    s7SubmittedBtn: "✓ Submitted",
    s7NewTxn: "+ Start New Transaction",
    rBankChallan: "Bank Challan",
    rDenomTitle: "Cash Denomination",
    rThankYou: "Thank you!",
  },
  ta: {
    brandTitle: "வங்கி சலான் நிரப்பும் இயந்திரம்",
    navKiosk: "இயந்திரம்",
    navAccounts: "கணக்குகள்",
    navRecords: "சலான் பதிவுகள்",
    navSystem: "கணினி நிலை",
    voiceOn: "குரல் ON",
    voiceOff: "குரல் OFF",
    speakBtn: "கேட்க",
    step1Short: "பாஸ்புக் ஸ்கேன்",
    step2Short: "கணக்கு கிடைத்தது",
    step3Short: "விவரம் பெறுதல்",
    step4Short: "பரிவர்த்தனை",
    step5Short: "தொகை உள்ளீடு",
    step6Short: "உருவானது",
    step7Short: "அச்சு & சமர்ப்பி",
    s1Title: "உங்கள் பாஸ்புக்கை பார்கோடு ஸ்கேனருக்கு அருகில் வைக்கவும்",
    s1Desc: "உங்கள் பாஸ்புக் பார்கோடை ஸ்கேனரில் காட்டவும் அல்லது கீழே உங்கள் கணக்கு எண்ணை உள்ளிடவும்.",
    s1Ready: "ஸ்கேன் செய்ய தயார்",
    s1Listening: "USB பார்கோடு ஸ்கேனர் தயாராக உள்ளது · Enter அழுத்தவும்",
    s1Placeholder: "பார்கோடு (எ.கா. BC1234567890) அல்லது கணக்கு எண்",
    s1ScanBtn: "ஸ்கேன்",
    s2Title: "பார்கோடு வெற்றிகரமாக படிக்கப்பட்டது",
    s2Desc: "உங்கள் பாஸ்புக்கிலிருந்து கணக்கு தகவல் பெறப்பட்டது.",
    s2Found: "கணக்கு கிடைத்தது",
    s2Continue: "தொடரவும் →",
    s3Title: "கணக்கு விவரங்கள் பெறப்படுகின்றன...",
    s3Desc: "தரவுத்தளத்திலிருந்து உங்கள் கணக்கு விவரங்கள் சரிபார்க்கப்படுகின்றன.",
    s3Pill: "கணக்கு விவரங்கள் பெறப்படுகின்றன...",
    s3Proceed: "பரிவர்த்தனைக்குச் செல்லவும் →",
    s4Title: "பரிவர்த்தனையைத் தேர்ந்தெடுக்கவும்",
    s4Desc: "பணம் செலுத்தவா (Deposit) அல்லது பணம் எடுக்கவா (Withdrawal) என்பதைத் தேர்ந்தெடுக்கவும்.",
    s4Deposit: "பணம் செலுத்துதல்",
    s4DepositDesc: "கணக்கில் பணம் சேர்க்க",
    s4Withdraw: "பணம் எடுத்தல்",
    s4WithdrawDesc: "கணக்கிலிருந்து பணம் எடுக்க",
    s4Back: "← வேறு பாஸ்புக் ஸ்கேன்",
    availBalance: "கிடைக்கும் இருப்பு",
    balanceLbl: "இருப்பு",
    s5DepTitle: "நோட்டு எண்ணிக்கையை உள்ளிடவும்",
    s5DepDesc: "மொத்த தொகையை தானாகக் கணக்கிட ஒவ்வொரு நோட்டின் எண்ணிக்கையை உள்ளிடவும்.",
    s5ClearAll: "அனைத்தையும் அழி",
    s5NoteCol: "நோட்டு (₹)",
    s5CountCol: "எண்ணிக்கை",
    s5SubCol: "தொகை (₹)",
    s5TotalLabel: "மொத்த செலுத்தும் தொகை",
    s5TotalNotes: "மொத்த நோட்டுகள்",
    s5OkDeposit: "சரி · சலான் உருவாக்கு",
    s5WTitle: "தொகையை உள்ளிடவும் (₹)",
    s5ChangeType: "← வகையை மாற்று",
    s5Cancel: "ரத்து செய்",
    s6Title: "சலான் வெற்றிகரமாக உருவாக்கப்பட்டது!",
    s6Desc: "தரவுத்தளத்தில் சேமிக்கப்பட்டு அச்சிட தயாராக உள்ளது.",
    s6PrintBtn: "சலான் அச்சிடு →",
    s7Title: "முடிக்கப்பட்ட சலான் சமர்ப்பிக்கத் தயார்",
    s7Desc: "கீழே அச்சிடப்பட்ட சலானை எடுத்து வங்கி கவுண்டரில் சமர்ப்பிக்கவும்.",
    s7SubmitTitle: "சலானை வங்கியில் சமர்ப்பிக்கவும்",
    s7SubmitDesc: "ரசீதை அச்சிட்டு வங்கி கவுண்டரில் வழங்கி பரிவர்த்தனையை முடிக்கவும்.",
    s7SubmittedTitle: "சலான் வங்கியில் சமர்ப்பிக்கப்பட்டது!",
    s7PrintReceipt: "🖨 சலான் அச்சிடு",
    s7ConfirmSubmit: "✓ சமர்ப்பித்ததை உறுதிப்படுத்து",
    s7SubmittedBtn: "✓ சமர்ப்பிக்கப்பட்டது",
    s7NewTxn: "+ புதிய பரிவர்த்தனை",
    rBankChallan: "வங்கி சலான்",
    rDenomTitle: "பண விவரம்",
    rThankYou: "நன்றி!",
  },
  hi: {
    brandTitle: "बैंक चालान भरने की मशीन",
    navKiosk: "चालान मशीन",
    navAccounts: "खाते",
    navRecords: "चालान रिकॉर्ड",
    navSystem: "सिस्टम स्थिति",
    voiceOn: "आवाज़ ON",
    voiceOff: "आवाज़ OFF",
    speakBtn: "सुनें",
    step1Short: "पासबुक स्कैन",
    step2Short: "खाता मिला",
    step3Short: "विवरण प्राप्त",
    step4Short: "लेनदेन चुनें",
    step5Short: "राशि दर्ज करें",
    step6Short: "चालान बना",
    step7Short: "प्रिंट व जमा",
    s1Title: "अपनी पासबुक बारकोड स्कैनर के पास रखें",
    s1Desc: "पासबुक का बारकोड स्कैनर के सामने रखें या नीचे अपनी खाता संख्या दर्ज करें।",
    s1Ready: "स्कैन करने के लिए तैयार",
    s1Listening: "USB बारकोड स्कैनर तैयार है · स्कैन के बाद Enter दबाएँ",
    s1Placeholder: "बारकोड (जैसे BC1234567890) या खाता संख्या",
    s1ScanBtn: "स्कैन",
    s2Title: "बारकोड सफलतापूर्वक पढ़ा गया",
    s2Desc: "आपकी पासबुक से खाता जानकारी प्राप्त हो गई है।",
    s2Found: "खाता मिल गया",
    s2Continue: "आगे बढ़ें →",
    s3Title: "खाता विवरण प्राप्त किया जा रहा है...",
    s3Desc: "रास्पबेरी पाई कंट्रोलर डेटाबेस से आपका सत्यापित रिकॉर्ड ला रहा है।",
    s3Pill: "खाता विवरण प्राप्त हो रहा है...",
    s3Proceed: "लेनदेन पर जाएँ →",
    s4Title: "लेनदेन चुनें",
    s4Desc: "चुनें कि आप नकद जमा करना चाहते हैं या निकालना चाहते हैं।",
    s4Deposit: "जमा (Deposit)",
    s4DepositDesc: "खाते में नकद जमा करें",
    s4Withdraw: "निकासी (Withdrawal)",
    s4WithdrawDesc: "खाते से नकद निकालें",
    s4Back: "← दूसरी पासबुक स्कैन करें",
    availBalance: "उपलब्ध शेष राशि",
    balanceLbl: "शेष",
    s5DepTitle: "नोटों की संख्या दर्ज करें",
    s5DepDesc: "कुल जमा राशि स्वतः गणना करने के लिए प्रत्येक नोट की संख्या दर्ज करें।",
    s5ClearAll: "सब साफ करें",
    s5NoteCol: "नोट (₹)",
    s5CountCol: "संख्या",
    s5SubCol: "योग (₹)",
    s5TotalLabel: "कुल जमा राशि",
    s5TotalNotes: "कुल नोट",
    s5OkDeposit: "OK · चालान बनाएँ",
    s5WTitle: "राशि दर्ज करें (₹)",
    s5ChangeType: "← प्रकार बदलें",
    s5Cancel: "रद्द करें",
    s6Title: "चालान सफलतापूर्वक बन गया!",
    s6Desc: "डेटाबेस में सुरक्षित और थर्मल प्रिंटर के लिए तैयार।",
    s6PrintBtn: "चालान प्रिंट करें →",
    s7Title: "पूर्ण चालान जमा करने के लिए तैयार",
    s7Desc: "नीचे प्रिंट किया गया थर्मल चालान लें और बैंक काउंटर पर जमा करें।",
    s7SubmitTitle: "चालान बैंक में जमा करें",
    s7SubmitDesc: "अपनी रसीद प्रिंट करें और लेनदेन पूरा करने के लिए बैंक काउंटर पर दें।",
    s7SubmittedTitle: "चालान बैंक में जमा हो गया!",
    s7PrintReceipt: "🖨 चालान प्रिंट करें",
    s7ConfirmSubmit: "✓ जमा पुष्टि करें",
    s7SubmittedBtn: "✓ जमा हो गया",
    s7NewTxn: "+ नया लेनदेन शुरू करें",
    rBankChallan: "बैंक चालान",
    rDenomTitle: "नकद विवरण",
    rThankYou: "धन्यवाद!",
  },
};

const VOICE_TEXT = {
  en: {
    langSwitched: "English language selected.",
    step1: "Step 1. Welcome to the Bank Challan Filling Machine. Please place your passbook barcode near the scanner, or enter your account number and press Scan.",
    step2: "Account found.",
    step3: "Fetching your account details. Please wait.",
    step4: "Step 4. Please select Deposit to add cash, or Withdrawal to take cash.",
    step5Deposit: "Step 5. You selected Deposit. Enter the number of notes for each denomination, such as five hundred, two hundred, or one hundred rupees. Then press OK to generate your challan.",
    step5Withdrawal: "Step 5. You selected Withdrawal. Please enter the withdrawal amount using the keypad, then press OK to generate your challan.",
    denomNote: (note) => `Enter the number of ${note} rupee notes.`,
    quickAmount: (amount) => `${amount} rupees selected. Press OK to generate your challan.`,
    step6: (amount) => `Step 6. Challan generated successfully for rupees ${amount}.`,
    step7: "Step 7. Your challan is ready. Please print it and submit it at the bank counter. Thank you.",
    printing: "Opening print preview for your challan receipt.",
    submitted: "Your challan has been submitted to the bank. Thank you for banking with us.",
    emptyScan: "Please scan a passbook barcode or enter an account number.",
    noNotes: "Please enter at least one currency note count.",
    minAmt: (amt) => `Please enter an amount of at least ${amt} rupees.`,
    maxAmt: (amt) => `Maximum single challan amount is ${amt} rupees.`,
    insufficientBal: (bal) => `Insufficient balance. Available balance is ${bal}.`,
    errorPrefix: "Attention. ",
  },
  ta: {
    langSwitched: "தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது.",
    step1: "படி ஒன்று. வங்கி சலான் நிரப்பும் இயந்திரத்திற்கு வரவேற்கிறோம். தயவுசெய்து உங்கள் பாஸ்புக் பார்கோடை ஸ்கேனரில் காட்டவும், அல்லது உங்கள் கணக்கு எண்ணை உள்ளிட்டு ஸ்கேன் அழுத்தவும்.",
    step2: "கணக்கு கிடைத்தது.",
    step3: "கணக்கு விவரங்கள் பெறப்படுகின்றன.",
    step4: "படி நான்கு. பணம் செலுத்த டெபாசிட், அல்லது பணம் எடுக்க வித்ட்ராயல் என்பதைத் தேர்ந்தெடுக்கவும்.",
    step5Deposit: "படி ஐந்து. பணம் செலுத்துதலைத் தேர்ந்தெடுத்துள்ளீர்கள். ஒவ்வொரு நோட்டின் எண்ணிக்கையையும் உள்ளிடவும். உதாரணமாக ஐநூறு, இருநூறு, நூறு ரூபாய் நோட்டுகள். பின்னர் சலான் உருவாக்க சரி என்பதை அழுத்தவும்.",
    step5Withdrawal: "படி ஐந்து. பணம் எடுத்தலைத் தேர்ந்தெடுத்துள்ளீர்கள். விசைப்பலகையைப் பயன்படுத்தி எடுக்கும் தொகையை உள்ளிட்டு, சரி என்பதை அழுத்தவும்.",
    denomNote: (note) => `${note} ரூபாய் நோட்டுகளின் எண்ணிக்கையை உள்ளிடவும்.`,
    quickAmount: (amount) => `${amount} ரூபாய் தேர்ந்தெடுக்கப்பட்டது. சலான் உருவாக்க சரி என்பதை அழுத்தவும்.`,
    step6: (amount) => `படி ஆறு. ${amount} ரூபாய்க்கு சலான் வெற்றிகரமாக உருவாக்கப்பட்டது.`,
    step7: "படி ஏழு. உங்கள் சலான் தயாராக உள்ளது. இதை அச்சிட்டு வங்கி கவுண்டரில் சமர்ப்பிக்கவும். நன்றி.",
    printing: "சலான் ரசீதை அச்சிடத் தயாராகிறது.",
    submitted: "உங்கள் சலான் வங்கியில் சமர்ப்பிக்கப்பட்டது. எங்களைத் தேர்ந்தெடுத்ததற்கு நன்றி.",
    emptyScan: "தயவுசெய்து பாஸ்புக் பார்கோடை ஸ்கேன் செய்யவும் அல்லது கணக்கு எண்ணை உள்ளிடவும்.",
    noNotes: "தயவுசெய்து குறைந்தது ஒரு நோட்டு எண்ணிக்கையையாவது உள்ளிடவும்.",
    minAmt: (amt) => `குறைந்தது ${amt} ரூபாய் தொகையை உள்ளிடவும்.`,
    maxAmt: (amt) => `அதிகபட்ச சலான் தொகை ${amt} ரூபாய் ஆகும்.`,
    insufficientBal: (bal) => `போதுமான இருப்பு இல்லை. கிடைக்கும் இருப்பு ${bal}.`,
    errorPrefix: "கவனம். ",
  },
  hi: {
    langSwitched: "हिन्दी भाषा चुनी गई है।",
    step1: "चरण एक। बैंक चालान भरने की मशीन में आपका स्वागत है। कृपया अपनी पासबुक बारकोड स्कैनर के पास रखें, या अपना खाता नंबर दर्ज करके स्कैन दबाएँ।",
    step2: "खाता मिल गया।",
    step3: "खाता विवरण प्राप्त किया जा रहा है।",
    step4: "चरण चार। पैसे जमा करने के लिए जमा, या पैसे निकालने के लिए निकासी चुनें।",
    step5Deposit: "चरण पाँच। आपने जमा चुना है। प्रत्येक नोट की संख्या दर्ज करें, जैसे पाँच सौ, दो सौ, और सौ रुपये के नोट। फिर चालान बनाने के लिए ओके दबाएँ।",
    step5Withdrawal: "चरण पाँच। आपने निकासी चुनी है। कृपया कीपैड से राशि दर्ज करें और चालान बनाने के लिए ओके दबाएँ।",
    denomNote: (note) => `${note} रुपये के नोटों की संख्या दर्ज करें।`,
    quickAmount: (amount) => `${amount} रुपये चुने गए। चालान बनाने के लिए ओके दबाएँ।`,
    step6: (amount) => `चरण छह। ${amount} रुपये का चालान सफलतापूर्वक बन गया है।`,
    step7: "चरण सात। आपका चालान तैयार है। कृपया इसे प्रिंट करके बैंक काउंटर पर जमा करें। धन्यवाद।",
    printing: "आपकी चालान रसीद प्रिंट के लिए खोली जा रही है।",
    submitted: "आपका चालान बैंक में जमा कर दिया गया है। धन्यवाद।",
    emptyScan: "कृपया पासबुक बारकोड स्कैन करें या खाता नंबर दर्ज करें।",
    noNotes: "कृपया कम से कम एक नोट की संख्या दर्ज करें।",
    minAmt: (amt) => `कृपया कम से कम ${amt} रुपये की राशि दर्ज करें।`,
    maxAmt: (amt) => `अधिकतम चालान राशि ${amt} रुपये है।`,
    insufficientBal: (bal) => `पर्याप्त शेष राशि नहीं है। उपलब्ध राशि ${bal} है।`,
    errorPrefix: "ध्यान दें। ",
  },
};

const VoiceAssistant = {
  lang: localStorage.getItem("kiosk_lang") || "en",
  enabled: localStorage.getItem("kiosk_voice_enabled") !== "false",
  voices: [],
  supported: "speechSynthesis" in window,
  currentUtterance: null,
  currentAudio: null,
  audioSeq: 0,
  lastSpokenStepKey: null,
  pendingUnlockSpeak: false,

  init() {
    if (!LANG_CONFIG[this.lang]) this.lang = "en";
    if (this.supported) {
      const load = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
    this.syncControls();
    this.applyLanguage(this.lang);

    // If browser blocks autoplay before the first tap, speak Step 1 on first interaction
    const unlock = (e) => {
      if (!this.pendingUnlockSpeak || !this.enabled) return;
      if (e.target && e.target.closest && (e.target.closest(".lang-btn") || e.target.closest("#btnVoiceToggle"))) {
        this.pendingUnlockSpeak = false;
        return;
      }
      this.pendingUnlockSpeak = false;
      if (typeof state !== "undefined") {
        const amt = state.challan ? state.challan.amount : 0;
        this.speakStep(state.step, state.transactionType, amt, { force: true });
      }
    };
    document.addEventListener("pointerdown", unlock, { once: true, capture: true });
  },

  t(key) {
    return (UI_TEXT[this.lang] && UI_TEXT[this.lang][key]) || UI_TEXT.en[key] || key;
  },

  tv(key, ...args) {
    const dict = VOICE_TEXT[this.lang] || VOICE_TEXT.en;
    const val = dict[key] !== undefined ? dict[key] : VOICE_TEXT.en[key];
    return typeof val === "function" ? val(...args) : val || "";
  },

  // Score available browser voices and prefer natural / neural / Google AI voices
  pickVoice(langCode) {
    const cfg = LANG_CONFIG[langCode] || LANG_CONFIG.en;
    if (!this.voices.length && this.supported) {
      this.voices = window.speechSynthesis.getVoices() || [];
    }
    const loc = cfg.locale.toLowerCase();
    const pref = cfg.altPrefix.toLowerCase();

    const matches = this.voices.filter((v) => {
      const vl = (v.lang || "").toLowerCase().replace("_", "-");
      return vl === loc || vl.startsWith(pref + "-") || vl === pref;
    });
    if (!matches.length) return null;

    const score = (v) => {
      const name = (v.name || "").toLowerCase();
      const vl = (v.lang || "").toLowerCase().replace("_", "-");
      let s = 0;
      if (vl === loc) s += 30;
      if (name.includes("natural") || name.includes("neural")) s += 40;
      if (name.includes("google")) s += 35;
      if (name.includes("online") || name.includes("wavenet") || name.includes("premium")) s += 25;
      if (name.includes("pallavi") || name.includes("valluvar")) s += 20; // Microsoft Tamil Neural
      if (name.includes("swara") || name.includes("madhur")) s += 20; // Microsoft Hindi Neural
      if (name.includes("neerja") || name.includes("prabhat")) s += 20; // Microsoft Indian English Neural
      if (v.localService === false) s += 10; // cloud neural voice
      return s;
    };

    return matches.sort((a, b) => score(b) - score(a))[0];
  },

  splitChunks(text, maxLen = 170) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= maxLen) return clean ? [clean] : [];
    const sentences = clean.split(/(?<=[.!?।])\s+/);
    const chunks = [];
    let buf = "";
    for (const s of sentences) {
      if ((buf + " " + s).trim().length <= maxLen) {
        buf = (buf + " " + s).trim();
      } else {
        if (buf) chunks.push(buf);
        if (s.length <= maxLen) {
          buf = s;
        } else {
          // Split overly long sentence on commas/spaces
          const words = s.split(" ");
          buf = "";
          for (const w of words) {
            if ((buf + " " + w).trim().length <= maxLen) {
              buf = (buf + " " + w).trim();
            } else {
              if (buf) chunks.push(buf);
              buf = w;
            }
          }
        }
      }
    }
    if (buf) chunks.push(buf);
    return chunks;
  },

  stop() {
    this.audioSeq += 1;
    if (this._watchdog) {
      clearTimeout(this._watchdog);
      this._watchdog = null;
    }
    if (this._endTimer) {
      clearTimeout(this._endTimer);
      this._endTimer = null;
    }
    if (this.currentUtterance) {
      try {
        this.currentUtterance.onstart = null;
        this.currentUtterance.onend = null;
        this.currentUtterance.onerror = null;
      } catch (_) {}
      this.currentUtterance = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.onplay = null;
        this.currentAudio.pause();
        this.currentAudio.removeAttribute("src");
        this.currentAudio.load();
      } catch (_) {}
      this.currentAudio = null;
    }
    if (this.supported) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    this._onDone = null;
    this.setSpeakingUI(false);
  },

  finish(seq) {
    if (seq !== this.audioSeq) return;
    if (this._watchdog) { clearTimeout(this._watchdog); this._watchdog = null; }
    this.currentAudio = null;
    this.currentUtterance = null;
    this.setSpeakingUI(false);
    const cb = this._onDone;
    this._onDone = null;
    if (typeof cb === "function") cb();
  },

  setSpeakingUI(isSpeaking) {
    document.querySelectorAll(".speak-btn, #btnVoiceToggle").forEach((el) => {
      el.classList.toggle("is-speaking", isSpeaking);
    });
  },

  speakViaSynthesis(fullText, langCode, seq, matched = null) {
    if (!this.supported || seq !== this.audioSeq) {
      this.finish(seq);
      return false;
    }
    const cfg = LANG_CONFIG[langCode] || LANG_CONFIG.en;
    try {
      // Ensure zero audio element overlap before starting synthesis
      if (this.currentAudio) {
        try {
          this.currentAudio.onended = null;
          this.currentAudio.onerror = null;
          this.currentAudio.pause();
          this.currentAudio.removeAttribute("src");
        } catch (_) {}
        this.currentAudio = null;
      }
      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(fullText);
      if (matched) utter.voice = matched;
      utter.lang = (matched && matched.lang) || cfg.locale;
      utter.rate = langCode === "en" ? 0.96 : 0.9;
      utter.pitch = 1.0;

      let started = false;
      // Watchdog: if a broken OS voice stalls silently without firing onstart/onerror, fall back to cloud TTS
      this._watchdog = setTimeout(() => {
        if (!started && seq === this.audioSeq && matched) {
          utter.onstart = null;
          utter.onend = null;
          utter.onerror = null;
          try { window.speechSynthesis.cancel(); } catch (_) {}
          this.playFallbackAudio(fullText, langCode, seq, false);
        }
      }, 1500);

      utter.onstart = () => {
        started = true;
        if (this._watchdog) { clearTimeout(this._watchdog); this._watchdog = null; }
        if (seq === this.audioSeq) this.setSpeakingUI(true);
      };
      utter.onend = () => {
        this.finish(seq);
      };
      utter.onerror = (ev) => {
        if (this._watchdog) { clearTimeout(this._watchdog); this._watchdog = null; }
        if (seq !== this.audioSeq) return;
        if (ev && (ev.error === "not-allowed" || ev.error === "interrupted")) {
          if (ev.error === "not-allowed") this.pendingUnlockSpeak = true;
          this.finish(seq);
          return;
        }
        this.playFallbackAudio(fullText, langCode, seq, false);
      };

      this.currentUtterance = utter;
      window.speechSynthesis.speak(utter);
      return true;
    } catch (_) {
      return false;
    }
  },

  // Cloud TTS audio playback (requires no-referrer meta tag so Google TTS returns HTTP 200)
  playFallbackAudio(text, langCode, seq, allowSynthFallback = true) {
    const cfg = LANG_CONFIG[langCode] || LANG_CONFIG.en;
    const maxLen = langCode === "ta" ? 140 : 165;
    const chunks = this.splitChunks(text, maxLen);
    if (!chunks.length) {
      this.finish(seq);
      return;
    }

    // Ensure speechSynthesis is completely silent before playing MP3 audio
    if (this.supported) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }

    const playNext = (idx) => {
      if (seq !== this.audioSeq || (!this.enabled && !this._forcePlay)) {
        this.finish(seq);
        return;
      }
      if (idx >= chunks.length) {
        this.finish(seq);
        return;
      }
      const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(cfg.ttsCode)}&client=tw-ob&q=${encodeURIComponent(chunks[idx])}`;
      const audio = new Audio();
      audio.referrerPolicy = "no-referrer";
      audio.preload = "auto";
      audio.src = url;
      this.currentAudio = audio;
      this.setSpeakingUI(true);
      audio.onended = () => {
        if (seq !== this.audioSeq) return;
        playNext(idx + 1);
      };
      audio.onerror = () => {
        if (seq !== this.audioSeq) return;
        this.currentAudio = null;
        if (allowSynthFallback && this.supported) {
          this.speakViaSynthesis(chunks.slice(idx).join(" "), langCode, seq, this.pickVoice(langCode));
        } else {
          this.finish(seq);
        }
      };
      audio.play().catch((err) => {
        if (seq !== this.audioSeq) return;
        this.currentAudio = null;
        if (err && err.name === "NotAllowedError") {
          // Browser blocked autoplay before user click
          this.pendingUnlockSpeak = true;
          this.finish(seq);
          return;
        }
        if (allowSynthFallback && this.supported) {
          this.speakViaSynthesis(chunks.slice(idx).join(" "), langCode, seq, this.pickVoice(langCode));
        } else {
          this.finish(seq);
        }
      });
    };

    playNext(0);
  },

  speak(text, { force = false, prefix = "", onDone = null } = {}) {
    if ((!this.enabled && !force) || !text) {
      if (typeof onDone === "function") onDone();
      return;
    }
    const fullText = prefix ? `${prefix} ${text}` : text;
    const langCode = this.lang;

    this.stop();
    this._forcePlay = force;
    this._onDone = typeof onDone === "function" ? onDone : null;
    const seq = this.audioSeq;

    // For Tamil, use cloud TTS MP3 first (works cleanly everywhere with no-referrer)
    // because many Windows/Chrome setups list silent or missing ta-IN OS voices.
    if (langCode === "ta") {
      this.playFallbackAudio(fullText, langCode, seq, true);
      return;
    }

    const matched = this.supported ? this.pickVoice(langCode) : null;
    if (matched) {
      if (this.speakViaSynthesis(fullText, langCode, seq, matched)) return;
    }

    // No native matching voice installed on device -> cloud TTS audio fallback
    this.playFallbackAudio(fullText, langCode, seq, false);
  },

  // Speak a step AND wait until audio completes (+ brief pause) before moving to next step.
  // Prevents voice cutting off or merging when auto-advancing (e.g., Step 2 -> 3 -> 4, Step 6 -> 7).
  speakStepAndWait(step, txnType = "Deposit", amount = 0, { fallbackMs = 1200, pauseMs = 400, maxMs = 9000 } = {}) {
    return new Promise((resolve) => {
      if (!this.enabled) {
        const t = setTimeout(() => resolve(true), fallbackMs);
        if (typeof state !== "undefined" && Array.isArray(state.timers)) state.timers.push(t);
        return;
      }
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(cap);
        const p = setTimeout(() => resolve(true), pauseMs);
        if (typeof state !== "undefined" && Array.isArray(state.timers)) state.timers.push(p);
      };
      const cap = setTimeout(done, maxMs);
      if (typeof state !== "undefined" && Array.isArray(state.timers)) state.timers.push(cap);
      const key = `${this.lang}:${step}:${txnType}:${amount}`;
      this.lastSpokenStepKey = key;
      const text = this.getStepInstruction(step, txnType, amount);
      this.speak(text, { onDone: done });
    });
  },

  getStepInstruction(step, txnType = "Deposit", amount = 0) {
    const v = VOICE_TEXT[this.lang] || VOICE_TEXT.en;
    if (step === 1) return v.step1;
    if (step === 2) return v.step2;
    if (step === 3) return v.step3;
    if (step === 4) return v.step4;
    if (step === 5) return txnType === "Deposit" ? v.step5Deposit : v.step5Withdrawal;
    if (step === 6) return v.step6(Math.round(Number(amount || 0)));
    if (step === 7) return v.step7;
    return "";
  },

  speakStep(step, txnType = "Deposit", amount = 0, { force = false, prefix = "", onDone = null } = {}) {
    const key = `${this.lang}:${step}:${txnType}:${amount}`;
    if (!force && this.lastSpokenStepKey === key) {
      if (typeof onDone === "function") onDone();
      return;
    }
    this.lastSpokenStepKey = key;
    const text = this.getStepInstruction(step, txnType, amount);
    this.speak(text, { force, prefix, onDone });
  },

  speakAction(key, ...args) {
    const text = this.tv(key, ...args);
    if (text) this.speak(text);
  },

  speakError(msg) {
    const v = VOICE_TEXT[this.lang] || VOICE_TEXT.en;
    this.speak(`${v.errorPrefix}${msg}`);
  },

  speakSubmitted() {
    this.speakAction("submitted");
  },

  setLanguage(lang, { speakCurrent = true } = {}) {
    if (!LANG_CONFIG[lang]) return;
    this.lang = lang;
    localStorage.setItem("kiosk_lang", lang);
    this.lastSpokenStepKey = null;
    this.pendingUnlockSpeak = false;
    this.applyLanguage(lang);
    this.syncControls();

    // Always announce the selected language + current step instruction clearly
    if (speakCurrent && typeof state !== "undefined") {
      const amt = state.challan ? state.challan.amount : 0;
      const welcome = this.tv("langSwitched");
      this.speakStep(state.step, state.transactionType, amt, {
        force: this.enabled,
        prefix: welcome,
      });
    }
  },

  toggleEnabled() {
    this.enabled = !this.enabled;
    localStorage.setItem("kiosk_voice_enabled", String(this.enabled));
    this.syncControls();
    if (!this.enabled) {
      this.stop();
    } else if (typeof state !== "undefined") {
      const amt = state.challan ? state.challan.amount : 0;
      this.speakStep(state.step, state.transactionType, amt, { force: true });
    }
  },

  syncControls() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === this.lang);
    });
    const toggle = document.getElementById("btnVoiceToggle");
    if (toggle) {
      toggle.classList.toggle("muted", !this.enabled);
      const icon = toggle.querySelector(".voice-icon");
      const label = toggle.querySelector(".voice-label");
      if (icon) icon.textContent = this.enabled ? "🔊" : "🔇";
      if (label) label.textContent = this.enabled ? this.t("voiceOn") : this.t("voiceOff");
    }
  },

  applyLanguage(lang) {
    const dict = UI_TEXT[lang] || UI_TEXT.en;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });
    // Refresh dynamic submit button label if on step 7
    if (typeof state !== "undefined" && state.challan && typeof populateReceipt === "function") {
      populateReceipt(state.challan);
    }
  },
};

window.VoiceAssistant = VoiceAssistant;
